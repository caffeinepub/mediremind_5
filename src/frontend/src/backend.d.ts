import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface DoseLog {
    id: DoseId;
    status: DoseStatus;
    medicationName: string;
    scheduledTime: string;
    date: string;
    medicationId: MedicationId;
    takenAt?: Time;
}
export interface DailyScheduleEntry {
    status?: DoseStatus;
    medication: Medication;
    scheduledTime: string;
    logId?: DoseId;
}
export type Time = bigint;
export type MedicationId = bigint;
export type DoseId = bigint;
export interface UserProfile {
    name: string;
}
export interface Medication {
    id: MedicationId;
    dosage: string;
    name: string;
    color: string;
    isActive: boolean;
    notes?: string;
    scheduledTimes: Array<string>;
    frequency: Frequency;
}
export enum DoseStatus {
    taken = "taken",
    skipped = "skipped",
    missed = "missed"
}
export enum Frequency {
    daily = "daily",
    asNeeded = "asNeeded",
    weekly = "weekly"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addMedication(medication: Medication): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteMedication(id: MedicationId): Promise<void>;
    getAllMedications(): Promise<Array<Medication>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDoseHistory(daysBack: bigint): Promise<Array<DoseLog>>;
    getMedication(id: MedicationId): Promise<Medication>;
    getTodaysSchedule(date: string): Promise<Array<Array<DailyScheduleEntry>>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    logDose(medicationId: MedicationId, scheduledTime: string, date: string, status: DoseStatus): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateMedication(id: MedicationId, medication: Medication): Promise<void>;
}
