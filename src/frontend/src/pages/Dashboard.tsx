import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CloudSun,
  Moon,
  Pill,
  Sun,
  Sunset,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { DoseStatus } from "../backend.d";
import type { DailyScheduleEntry } from "../backend.d";
import { useGetTodaySchedule, useLogDose } from "../hooks/useQueries";
import { formatTime, getTimePeriod, getTodayDateString } from "../types";

const PERIOD_ORDER = ["Morning", "Afternoon", "Evening", "Night"];

const PERIOD_ICONS: Record<string, React.ReactNode> = {
  Morning: <Sun className="h-5 w-5" />,
  Afternoon: <CloudSun className="h-5 w-5" />,
  Evening: <Sunset className="h-5 w-5" />,
  Night: <Moon className="h-5 w-5" />,
};

function StatusBadge({ status }: { status?: DoseStatus }) {
  if (!status) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border status-upcoming">
        <Clock className="h-4 w-4" />
        Upcoming
      </span>
    );
  }
  if (status === DoseStatus.taken) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border status-taken">
        <CheckCircle2 className="h-4 w-4" />
        Taken
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border status-missed">
      <AlertCircle className="h-4 w-4" />
      {status === DoseStatus.skipped ? "Skipped" : "Missed"}
    </span>
  );
}

function DoseCard({
  entry,
  index,
  onMarkTaken,
  isPending,
}: {
  entry: DailyScheduleEntry;
  index: number;
  onMarkTaken: (entry: DailyScheduleEntry) => void;
  isPending: boolean;
}) {
  const isTaken = entry.status === DoseStatus.taken;
  const isSkipped = entry.status === DoseStatus.skipped;
  const isActionable = !isTaken && !isSkipped;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <Card
        data-ocid={`dose.item.${index + 1}`}
        className={cn(
          "shadow-card transition-all border-2",
          isTaken
            ? "opacity-75 border-transparent"
            : "border-transparent hover:shadow-card-hover",
        )}
      >
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-start gap-4">
            {/* Color pill indicator */}
            <div
              className="flex-shrink-0 w-4 self-stretch rounded-full"
              style={{ backgroundColor: entry.medication.color }}
            />

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-xl font-bold text-foreground">
                    {entry.medication.name}
                  </h3>
                  <p className="text-muted-foreground text-base">
                    {entry.medication.dosage} &bull;{" "}
                    {formatTime(entry.scheduledTime)}
                  </p>
                  {entry.medication.notes && (
                    <p className="text-sm text-muted-foreground mt-1 italic">
                      {entry.medication.notes}
                    </p>
                  )}
                </div>
                <StatusBadge status={entry.status} />
              </div>

              {isActionable && (
                <div className="mt-4 flex gap-3">
                  <Button
                    data-ocid={`dose.primary_button.${index + 1}`}
                    onClick={() => onMarkTaken(entry)}
                    disabled={isPending}
                    className="tap-target text-base font-semibold gap-2"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    Mark as Taken
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Dashboard() {
  const { data: schedule, isLoading } = useGetTodaySchedule();
  const logDose = useLogDose();
  const today = getTodayDateString();

  const now = new Date();
  const greeting =
    now.getHours() < 12
      ? "Good Morning"
      : now.getHours() < 17
        ? "Good Afternoon"
        : now.getHours() < 21
          ? "Good Evening"
          : "Good Night";

  const dateLabel = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  // Group by time period
  const grouped: Record<string, DailyScheduleEntry[]> = {};
  for (const entry of schedule ?? []) {
    const period = getTimePeriod(entry.scheduledTime);
    if (!grouped[period]) grouped[period] = [];
    grouped[period].push(entry);
  }

  // Summary counts
  const taken = (schedule ?? []).filter(
    (e) => e.status === DoseStatus.taken,
  ).length;
  const missed = (schedule ?? []).filter(
    (e) => e.status === DoseStatus.missed || e.status === DoseStatus.skipped,
  ).length;
  const upcoming = (schedule ?? []).filter((e) => !e.status).length;
  const total = (schedule ?? []).length;

  async function handleMarkTaken(entry: DailyScheduleEntry) {
    try {
      await logDose.mutateAsync({
        medicationId: entry.medication.id,
        scheduledTime: entry.scheduledTime,
        date: today,
        status: DoseStatus.taken,
      });
      toast.success(`${entry.medication.name} marked as taken! ✓`);
    } catch {
      toast.error("Could not update. Please try again.");
    }
  }

  let globalIndex = 0;

  return (
    <div className="pb-24 md:pb-8">
      {/* Hero Header */}
      <div
        className="relative overflow-hidden rounded-2xl mb-8"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.50 0.12 175 / 0.12) 0%, oklch(0.78 0.12 80 / 0.10) 100%)",
          border: "1px solid oklch(0.50 0.12 175 / 0.15)",
        }}
      >
        <img
          src="/assets/generated/medi-hero-bg.dim_1200x400.png"
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative p-6 sm:p-8">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-primary font-semibold text-lg mb-1">
              {dateLabel}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
              {greeting}! 👋
            </h2>
          </motion.div>

          {/* Summary Bar */}
          {!isLoading && total > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="flex flex-wrap gap-4"
            >
              <div className="flex items-center gap-2 bg-success-bg border border-success/30 rounded-xl px-4 py-2">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <span className="font-semibold text-success text-lg">
                  {taken} Taken
                </span>
              </div>
              <div className="flex items-center gap-2 bg-warning-bg border border-warning/30 rounded-xl px-4 py-2">
                <Clock className="h-5 w-5 text-warning" />
                <span className="font-semibold text-warning text-lg">
                  {upcoming} Upcoming
                </span>
              </div>
              {missed > 0 && (
                <div className="flex items-center gap-2 bg-missed-bg border border-missed/30 rounded-xl px-4 py-2">
                  <AlertCircle className="h-5 w-5 text-missed" />
                  <span className="font-semibold text-missed text-lg">
                    {missed} Missed
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div data-ocid="dose.loading_state" className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {/* Empty */}
      {!isLoading && total === 0 && (
        <div
          data-ocid="dose.empty_state"
          className="text-center py-16 flex flex-col items-center gap-4"
        >
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
            <Pill className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="font-display text-2xl font-bold">
            No medications scheduled today
          </h3>
          <p className="text-muted-foreground text-lg max-w-sm">
            Go to &ldquo;My Medications&rdquo; to add your medications and
            schedule reminders.
          </p>
        </div>
      )}

      {/* Grouped Doses */}
      {!isLoading &&
        PERIOD_ORDER.filter((p) => grouped[p]).map((period) => (
          <section key={period} className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-primary">{PERIOD_ICONS[period]}</span>
              <h3 className="font-display text-2xl font-bold text-foreground">
                {period}
              </h3>
              <Badge variant="secondary" className="text-base px-3 py-1">
                {grouped[period].length} dose
                {grouped[period].length !== 1 ? "s" : ""}
              </Badge>
            </div>
            <div className="space-y-3">
              {grouped[period].map((entry) => {
                const idx = globalIndex++;
                return (
                  <DoseCard
                    key={`${entry.medication.id}-${entry.scheduledTime}`}
                    entry={entry}
                    index={idx}
                    onMarkTaken={handleMarkTaken}
                    isPending={logDose.isPending}
                  />
                );
              })}
            </div>
          </section>
        ))}
    </div>
  );
}
