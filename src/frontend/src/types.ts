export type { Medication, DailyScheduleEntry, DoseLog } from "./backend.d";
export { DoseStatus, Frequency } from "./backend.d";

export type TabId = "dashboard" | "medications" | "history";

export interface MedicationFormData {
  name: string;
  dosage: string;
  frequency: string;
  scheduledTimes: string[];
  color: string;
  notes: string;
}

export const PRESET_COLORS = [
  { label: "Sky Blue", value: "#4A90D9" },
  { label: "Sage Green", value: "#5BA05B" },
  { label: "Rose", value: "#D94A6A" },
  { label: "Amber", value: "#E8A838" },
  { label: "Lavender", value: "#8B7EC8" },
  { label: "Coral", value: "#E8704A" },
  { label: "Teal", value: "#3AA8A0" },
  { label: "Slate", value: "#6B8DAE" },
];

export const TIME_SLOTS = [
  "06:00",
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
  "23:00",
];

export function formatTime(time: string): string {
  const [hourStr, minute] = time.split(":");
  const hour = Number.parseInt(hourStr, 10);
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return `${displayHour}:${minute} ${period}`;
}

export function getTimePeriod(time: string): string {
  const hour = Number.parseInt(time.split(":")[0], 10);
  if (hour >= 5 && hour < 12) return "Morning";
  if (hour >= 12 && hour < 17) return "Afternoon";
  if (hour >= 17 && hour < 21) return "Evening";
  return "Night";
}

export function getTodayDateString(): string {
  return new Date().toISOString().split("T")[0];
}
