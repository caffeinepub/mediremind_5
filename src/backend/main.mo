import Array "mo:core/Array";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import Iter "mo:core/Iter";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type MedicationId = Nat;
  type DoseId = Nat;

  module Medication {
    public func compare(time1 : Medication, time2 : Medication) : Order.Order {
      Nat.compare(time1.id, time2.id);
    };
  };

  module DoseLog {
    public func compare(time1 : DoseLog, time2 : DoseLog) : Order.Order {
      Nat.compare(time1.id, time2.id);
    };
  };

  type Frequency = {
    #daily;
    #weekly;
    #asNeeded;
  };

  type DoseStatus = {
    #taken;
    #missed;
    #skipped;
  };

  type Medication = {
    id : MedicationId;
    name : Text;
    dosage : Text;
    frequency : Frequency;
    scheduledTimes : [Text];
    color : Text;
    notes : ?Text;
    isActive : Bool;
  };

  type DoseLog = {
    id : DoseId;
    medicationId : MedicationId;
    medicationName : Text;
    scheduledTime : Text;
    date : Text;
    status : DoseStatus;
    takenAt : ?Time.Time;
  };

  type DailyScheduleEntry = {
    medication : Medication;
    scheduledTime : Text;
    status : ?DoseStatus;
    logId : ?DoseId;
  };

  public type UserProfile = {
    name : Text;
  };

  let medications = Map.empty<Principal, Map.Map<MedicationId, Medication>>();
  let doseLogs = Map.empty<Principal, Map.Map<DoseId, DoseLog>>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextMedicationId : MedicationId = 1;
  var nextDoseId : DoseId = 1;

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func addMedication(medication : Medication) : async () {
    checkUserAccess(caller);

    let userMeds = switch (medications.get(caller)) {
      case (null) { Map.empty<MedicationId, Medication>() };
      case (?m) { m };
    };

    let newMed = { medication with id = nextMedicationId };
    userMeds.add(nextMedicationId, newMed);

    medications.add(caller, userMeds);
    nextMedicationId += 1;
  };

  public shared ({ caller }) func updateMedication(id : MedicationId, medication : Medication) : async () {
    checkUserAccess(caller);

    let userMeds = switch (medications.get(caller)) {
      case (null) { Runtime.trap("Medication not found. User does not exist.") };
      case (?m) { m };
    };

    if (not userMeds.containsKey(id)) {
      Runtime.trap("Medication not found");
    };

    let updatedMed = { medication with id };
    userMeds.add(id, updatedMed);
    medications.add(caller, userMeds);
  };

  public shared ({ caller }) func deleteMedication(id : MedicationId) : async () {
    checkUserAccess(caller);

    let userMeds = switch (medications.get(caller)) {
      case (null) { Runtime.trap("Medication not found. User does not exist.") };
      case (?m) { m };
    };

    if (not userMeds.containsKey(id)) {
      Runtime.trap("Medication not found");
    };

    userMeds.remove(id);
    medications.add(caller, userMeds);
  };

  public query ({ caller }) func getAllMedications() : async [Medication] {
    checkUserAccess(caller);

    switch (medications.get(caller)) {
      case (null) { [] };
      case (?m) { m.values().toArray().sort() };
    };
  };

  public query ({ caller }) func getMedication(id : MedicationId) : async Medication {
    checkUserAccess(caller);

    switch (medications.get(caller)) {
      case (null) { Runtime.trap("Medication not found") };
      case (?m) {
        switch (m.get(id)) {
          case (null) { Runtime.trap("Medication not found") };
          case (?med) { med };
        };
      };
    };
  };

  public shared ({ caller }) func logDose(medicationId : MedicationId, scheduledTime : Text, date : Text, status : DoseStatus) : async () {
    checkUserAccess(caller);

    let meds = switch (medications.get(caller)) {
      case (null) { Runtime.trap("Medication not found. User does not exist.") };
      case (?m) { m };
    };

    let med = switch (meds.get(medicationId)) {
      case (null) { Runtime.trap("Medication not found") };
      case (?m) { m };
    };

    let newLog : DoseLog = {
      id = nextDoseId;
      medicationId;
      medicationName = med.name;
      scheduledTime;
      date;
      status;
      takenAt = if (status == #taken) { ?Time.now() } else { null };
    };

    let userLogs = switch (doseLogs.get(caller)) {
      case (null) { Map.empty<DoseId, DoseLog>() };
      case (?l) { l };
    };

    userLogs.add(nextDoseId, newLog);
    doseLogs.add(caller, userLogs);
    nextDoseId += 1;
  };

  public query ({ caller }) func getTodaysSchedule(date : Text) : async [[DailyScheduleEntry]] {
    checkUserAccess(caller);

    let meds = switch (medications.get(caller)) {
      case (null) { return [] };
      case (?m) { m };
    };

    meds.values().toArray().filter(func(med) { med.isActive }).map<Medication, [DailyScheduleEntry]>(
      func(med) {
        med.scheduledTimes.map(
          func(time) {
            {
              medication = med;
              scheduledTime = time;
              status = getDoseStatusForTime(caller, med.id, time, date);
              logId = getDoseLogIdForTime(caller, med.id, time, date);
            };
          }
        );
      }
    );
  };

  public query ({ caller }) func getDoseHistory(daysBack : Nat) : async [DoseLog] {
    checkUserAccess(caller);

    let userLogs = switch (doseLogs.get(caller)) {
      case (null) { return [] };
      case (?l) { l };
    };

    userLogs.values().toArray().sort();
  };

  func getDoseStatusForTime(user : Principal, medId : MedicationId, time : Text, date : Text) : ?DoseStatus {
    switch (doseLogs.get(user)) {
      case (null) { null };
      case (?l) {
        let match = l.values().find(
          func(log) {
            log.medicationId == medId and log.scheduledTime == time and log.date == date
          }
        );
        switch (match) {
          case (null) { null };
          case (?log) { ?log.status };
        };
      };
    };
  };

  func getDoseLogIdForTime(user : Principal, medId : MedicationId, time : Text, date : Text) : ?DoseId {
    switch (doseLogs.get(user)) {
      case (null) { null };
      case (?l) {
        let match = l.values().find(
          func(log) {
            log.medicationId == medId and log.scheduledTime == time and log.date == date
          }
        );
        switch (match) {
          case (null) { null };
          case (?log) { ?log.id };
        };
      };
    };
  };

  func checkUserAccess(user : Principal) {
    if (not (AccessControl.hasPermission(accessControlState, user, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
  };
};
