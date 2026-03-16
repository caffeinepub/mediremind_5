import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DoseStatus, Frequency } from "../backend.d";
import type { DailyScheduleEntry, DoseLog, Medication } from "../backend.d";
import { getTodayDateString } from "../types";
import { useActor } from "./useActor";

// ─── Sample seed data ────────────────────────────────────────────────────────
export const SAMPLE_MEDICATIONS: Medication[] = [
  {
    id: 1n,
    name: "Lisinopril",
    dosage: "10 mg",
    color: "#4A90D9",
    isActive: true,
    scheduledTimes: ["08:00"],
    frequency: Frequency.daily,
    notes: "Blood pressure medication. Take on an empty stomach.",
  },
  {
    id: 2n,
    name: "Vitamin D3",
    dosage: "1000 IU",
    color: "#E8A838",
    isActive: true,
    scheduledTimes: ["08:00", "18:00"],
    frequency: Frequency.daily,
    notes: "Bone health supplement. Take with food.",
  },
  {
    id: 3n,
    name: "Metoprolol",
    dosage: "25 mg",
    color: "#D94A6A",
    isActive: true,
    scheduledTimes: ["08:00", "20:00"],
    frequency: Frequency.daily,
    notes: "Heart medication. Do not skip doses.",
  },
  {
    id: 4n,
    name: "Low-Dose Aspirin",
    dosage: "81 mg",
    color: "#8B7EC8",
    isActive: true,
    scheduledTimes: ["12:00"],
    frequency: Frequency.daily,
    notes: "Daily preventive aspirin. Take with water.",
  },
];

function buildSampleSchedule(): DailyScheduleEntry[] {
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const entries: DailyScheduleEntry[] = [];
  for (const med of SAMPLE_MEDICATIONS) {
    for (const time of med.scheduledTimes) {
      let status: DoseStatus | undefined;
      if (time < currentTime) {
        // Mark a couple as taken, one as missed for demo realism
        if (med.id === 1n && time === "08:00") status = DoseStatus.taken;
        else if (med.id === 2n && time === "08:00") status = DoseStatus.taken;
        else status = DoseStatus.missed;
      }
      entries.push({ medication: med, scheduledTime: time, status });
    }
  }
  return entries;
}

function buildSampleHistory(days: number): DoseLog[] {
  const logs: DoseLog[] = [];
  let logId = 1n;
  for (let d = 0; d < days; d++) {
    const date = new Date();
    date.setDate(date.getDate() - d);
    const dateStr = date.toISOString().split("T")[0];
    for (const med of SAMPLE_MEDICATIONS) {
      for (const time of med.scheduledTimes) {
        const rand = Math.random();
        const status: DoseStatus =
          d === 0
            ? time < "09:00"
              ? DoseStatus.taken
              : DoseStatus.missed
            : rand > 0.2
              ? DoseStatus.taken
              : DoseStatus.missed;
        logs.push({
          id: logId++,
          status,
          medicationName: med.name,
          scheduledTime: time,
          date: dateStr,
          medicationId: med.id,
          takenAt: status === DoseStatus.taken ? BigInt(Date.now()) : undefined,
        });
      }
    }
  }
  return logs;
}

// ─── Hooks ────────────────────────────────────────────────────────────────────
export function useGetMedications() {
  const { actor, isFetching } = useActor();
  return useQuery<Medication[]>({
    queryKey: ["medications"],
    queryFn: async () => {
      if (!actor) return SAMPLE_MEDICATIONS;
      try {
        const result = await actor.getAllMedications();
        return result.length > 0 ? result : SAMPLE_MEDICATIONS;
      } catch {
        return SAMPLE_MEDICATIONS;
      }
    },
    enabled: !isFetching,
    placeholderData: SAMPLE_MEDICATIONS,
  });
}

export function useGetTodaySchedule() {
  const { actor, isFetching } = useActor();
  const today = getTodayDateString();
  return useQuery<DailyScheduleEntry[]>({
    queryKey: ["todaySchedule", today],
    queryFn: async () => {
      if (!actor) return buildSampleSchedule();
      try {
        const result = await actor.getTodaysSchedule(today);
        const flat = result.flat();
        return flat.length > 0 ? flat : buildSampleSchedule();
      } catch {
        return buildSampleSchedule();
      }
    },
    enabled: !isFetching,
    placeholderData: buildSampleSchedule(),
    refetchInterval: 60_000,
  });
}

export function useGetDoseHistory(days: number) {
  const { actor, isFetching } = useActor();
  return useQuery<DoseLog[]>({
    queryKey: ["doseHistory", days],
    queryFn: async () => {
      if (!actor) return buildSampleHistory(days);
      try {
        const result = await actor.getDoseHistory(BigInt(days));
        return result.length > 0 ? result : buildSampleHistory(days);
      } catch {
        return buildSampleHistory(days);
      }
    },
    enabled: !isFetching,
    placeholderData: buildSampleHistory(days),
  });
}

export function useAddMedication() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (medication: Medication) => {
      if (!actor) throw new Error("No actor");
      await actor.addMedication(medication);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["medications"] });
      qc.invalidateQueries({ queryKey: ["todaySchedule"] });
    },
  });
}

export function useUpdateMedication() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      medication,
    }: { id: bigint; medication: Medication }) => {
      if (!actor) throw new Error("No actor");
      await actor.updateMedication(id, medication);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["medications"] });
      qc.invalidateQueries({ queryKey: ["todaySchedule"] });
    },
  });
}

export function useDeleteMedication() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      await actor.deleteMedication(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["medications"] });
      qc.invalidateQueries({ queryKey: ["todaySchedule"] });
    },
  });
}

export function useLogDose() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      medicationId: bigint;
      scheduledTime: string;
      date: string;
      status: DoseStatus;
    }) => {
      if (!actor) throw new Error("No actor");
      await actor.logDose(
        params.medicationId,
        params.scheduledTime,
        params.date,
        params.status,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["todaySchedule"] });
      qc.invalidateQueries({ queryKey: ["doseHistory"] });
    },
  });
}
