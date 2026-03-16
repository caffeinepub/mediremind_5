import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Check, Clock } from "lucide-react";
import { useState } from "react";
import { Frequency } from "../backend.d";
import type { Medication } from "../backend.d";
import { PRESET_COLORS, TIME_SLOTS, formatTime } from "../types";

interface Props {
  initial?: Partial<Medication>;
  onSubmit: (data: Omit<Medication, "id" | "isActive">) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export default function MedicationForm({
  initial,
  onSubmit,
  onCancel,
  isPending,
}: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [dosage, setDosage] = useState(initial?.dosage ?? "");
  const [frequency, setFrequency] = useState<string>(
    initial?.frequency ?? Frequency.daily,
  );
  const [selectedTimes, setSelectedTimes] = useState<string[]>(
    initial?.scheduledTimes ?? ["08:00"],
  );
  const [color, setColor] = useState(initial?.color ?? PRESET_COLORS[0].value);
  const [notes, setNotes] = useState(initial?.notes ?? "");

  function toggleTime(time: string) {
    setSelectedTimes((prev) =>
      prev.includes(time)
        ? prev.filter((t) => t !== time)
        : [...prev, time].sort(),
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !dosage.trim() || selectedTimes.length === 0) return;
    onSubmit({
      name: name.trim(),
      dosage: dosage.trim(),
      frequency: frequency as Frequency,
      scheduledTimes: selectedTimes,
      color,
      notes: notes.trim(),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="med-name" className="text-lg font-semibold">
          Medication Name <span className="text-destructive">*</span>
        </Label>
        <Input
          id="med-name"
          data-ocid="medication.input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Lisinopril"
          className="h-12 text-lg"
          required
        />
      </div>

      {/* Dosage */}
      <div className="space-y-2">
        <Label htmlFor="med-dosage" className="text-lg font-semibold">
          Dosage <span className="text-destructive">*</span>
        </Label>
        <Input
          id="med-dosage"
          data-ocid="medication.dosage.input"
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          placeholder="e.g. 10 mg"
          className="h-12 text-lg"
          required
        />
      </div>

      {/* Frequency */}
      <div className="space-y-2">
        <Label className="text-lg font-semibold">Frequency</Label>
        <Select value={frequency} onValueChange={setFrequency}>
          <SelectTrigger
            data-ocid="medication.frequency.select"
            className="h-12 text-lg"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={Frequency.daily} className="text-lg py-3">
              Every Day
            </SelectItem>
            <SelectItem value={Frequency.weekly} className="text-lg py-3">
              Once a Week
            </SelectItem>
            <SelectItem value={Frequency.asNeeded} className="text-lg py-3">
              As Needed
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Scheduled Times */}
      <div className="space-y-3">
        <Label className="text-lg font-semibold flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Scheduled Times <span className="text-destructive">*</span>
        </Label>
        <p className="text-muted-foreground text-base">
          Select when to take this medication:
        </p>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto">
          {TIME_SLOTS.map((time) => (
            <button
              key={time}
              type="button"
              onClick={() => toggleTime(time)}
              className={cn(
                "tap-target rounded-lg border-2 text-base font-medium transition-all",
                selectedTimes.includes(time)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:border-primary/50",
              )}
            >
              {formatTime(time)}
            </button>
          ))}
        </div>
        {selectedTimes.length === 0 && (
          <p className="text-destructive text-sm">
            Please select at least one time.
          </p>
        )}
      </div>

      {/* Color Picker */}
      <div className="space-y-3">
        <Label className="text-lg font-semibold">Pill Color</Label>
        <div className="flex flex-wrap gap-3">
          {PRESET_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setColor(c.value)}
              title={c.label}
              className={cn(
                "w-10 h-10 rounded-full border-4 transition-all tap-target flex items-center justify-center",
                color === c.value
                  ? "border-foreground scale-110"
                  : "border-transparent hover:scale-105",
              )}
              style={{ backgroundColor: c.value }}
            >
              {color === c.value && (
                <Check className="h-4 w-4 text-white drop-shadow" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <Label htmlFor="med-notes" className="text-lg font-semibold">
          Notes{" "}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </Label>
        <Textarea
          id="med-notes"
          data-ocid="medication.notes.textarea"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Special instructions, food interactions, etc."
          className="text-lg min-h-[80px]"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          data-ocid="medication.cancel_button"
          className="flex-1 h-12 text-lg"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          data-ocid="medication.save_button"
          disabled={
            isPending ||
            !name.trim() ||
            !dosage.trim() ||
            selectedTimes.length === 0
          }
          className="flex-1 h-12 text-lg"
        >
          {isPending ? "Saving..." : "Save Medication"}
        </Button>
      </div>
    </form>
  );
}
