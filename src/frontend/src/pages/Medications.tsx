import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, Pencil, Pill, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Frequency } from "../backend.d";
import type { Medication } from "../backend.d";
import MedicationForm from "../components/MedicationForm";
import {
  useAddMedication,
  useDeleteMedication,
  useGetMedications,
  useUpdateMedication,
} from "../hooks/useQueries";
import { formatTime } from "../types";

const FREQ_LABELS: Record<string, string> = {
  [Frequency.daily]: "Every Day",
  [Frequency.weekly]: "Once a Week",
  [Frequency.asNeeded]: "As Needed",
};

export default function Medications() {
  const { data: medications, isLoading } = useGetMedications();
  const addMed = useAddMedication();
  const updateMed = useUpdateMedication();
  const deleteMed = useDeleteMedication();

  const [addOpen, setAddOpen] = useState(false);
  const [editMed, setEditMed] = useState<Medication | null>(null);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  async function handleAdd(data: Omit<Medication, "id" | "isActive">) {
    try {
      await addMed.mutateAsync({
        ...data,
        id: BigInt(Date.now()),
        isActive: true,
      });
      toast.success(`${data.name} added successfully!`);
      setAddOpen(false);
    } catch {
      toast.error("Could not add medication. Please try again.");
    }
  }

  async function handleUpdate(data: Omit<Medication, "id" | "isActive">) {
    if (!editMed) return;
    try {
      await updateMed.mutateAsync({
        id: editMed.id,
        medication: { ...data, id: editMed.id, isActive: editMed.isActive },
      });
      toast.success(`${data.name} updated!`);
      setEditMed(null);
    } catch {
      toast.error("Could not update medication. Please try again.");
    }
  }

  async function handleDelete() {
    if (deleteId === null) return;
    const med = medications?.find((m) => m.id === deleteId);
    try {
      await deleteMed.mutateAsync(deleteId);
      toast.success(`${med?.name ?? "Medication"} removed.`);
      setDeleteId(null);
    } catch {
      toast.error("Could not delete. Please try again.");
    }
  }

  return (
    <div className="pb-24 md:pb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
            My Medications
          </h2>
          <p className="text-muted-foreground text-lg mt-1">
            {(medications ?? []).length} medication
            {(medications ?? []).length !== 1 ? "s" : ""} on file
          </p>
        </div>

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button
              data-ocid="medications.open_modal_button"
              size="lg"
              className="tap-target text-lg gap-2 shadow-card"
            >
              <Plus className="h-6 w-6" />
              <span className="hidden sm:inline">Add Medication</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </DialogTrigger>
          <DialogContent
            data-ocid="medications.dialog"
            className="max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">
                Add New Medication
              </DialogTitle>
            </DialogHeader>
            <MedicationForm
              onSubmit={handleAdd}
              onCancel={() => setAddOpen(false)}
              isPending={addMed.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Loading */}
      {isLoading && (
        <div data-ocid="medications.loading_state" className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {/* Empty */}
      {!isLoading && (medications ?? []).length === 0 && (
        <div
          data-ocid="medications.empty_state"
          className="text-center py-16 flex flex-col items-center gap-4"
        >
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
            <Pill className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="font-display text-2xl font-bold">
            No medications yet
          </h3>
          <p className="text-muted-foreground text-lg max-w-sm">
            Add your first medication by tapping the &ldquo;Add
            Medication&rdquo; button above.
          </p>
        </div>
      )}

      {/* Medication List */}
      <div className="space-y-4">
        <AnimatePresence>
          {(medications ?? []).map((med, i) => (
            <motion.div
              key={String(med.id)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
            >
              <Card
                data-ocid={`medications.item.${i + 1}`}
                className="shadow-card border-2 border-transparent hover:shadow-card-hover transition-all"
              >
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    {/* Color pill */}
                    <div
                      className="flex-shrink-0 mt-1"
                      style={{ color: med.color }}
                    >
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: `${med.color}20` }}
                      >
                        <Pill
                          className="h-6 w-6"
                          style={{ color: med.color }}
                        />
                      </div>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-xl font-bold text-foreground">
                            {med.name}
                          </h3>
                          <p className="text-muted-foreground text-base">
                            {med.dosage} &bull;{" "}
                            {FREQ_LABELS[med.frequency] ?? med.frequency}
                          </p>
                        </div>
                        <Badge
                          variant={med.isActive ? "default" : "secondary"}
                          className="text-sm px-3 py-1"
                        >
                          {med.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>

                      {/* Times */}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {med.scheduledTimes.map((t) => (
                          <span
                            key={t}
                            className="inline-flex items-center gap-1 text-sm font-medium px-3 py-1 rounded-full bg-muted text-foreground"
                          >
                            <ChevronRight className="h-3 w-3" />
                            {formatTime(t)}
                          </span>
                        ))}
                      </div>

                      {med.notes && (
                        <p className="text-sm text-muted-foreground mt-2 italic">
                          {med.notes}
                        </p>
                      )}

                      {/* Actions */}
                      <div className="flex gap-3 mt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          data-ocid={`medications.edit_button.${i + 1}`}
                          onClick={() => setEditMed(med)}
                          className="tap-target text-base gap-2"
                        >
                          <Pencil className="h-4 w-4" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          data-ocid={`medications.delete_button.${i + 1}`}
                          onClick={() => setDeleteId(med.id)}
                          className="tap-target text-base gap-2 text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/5"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Edit Dialog */}
      {editMed && (
        <Dialog open={!!editMed} onOpenChange={(o) => !o && setEditMed(null)}>
          <DialogContent
            data-ocid="medications.edit.dialog"
            className="max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">
                Edit Medication
              </DialogTitle>
            </DialogHeader>
            <MedicationForm
              initial={editMed}
              onSubmit={handleUpdate}
              onCancel={() => setEditMed(null)}
              isPending={updateMed.isPending}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation */}
      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="medications.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl">
              Remove Medication?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-lg">
              This will remove{" "}
              <strong>
                {medications?.find((m) => m.id === deleteId)?.name}
              </strong>{" "}
              from your list. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="medications.delete.cancel_button"
              className="tap-target text-lg"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="medications.delete.confirm_button"
              onClick={handleDelete}
              className="tap-target text-lg bg-destructive hover:bg-destructive/90"
            >
              Yes, Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
