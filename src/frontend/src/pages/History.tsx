import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { AlertCircle, Calendar, CheckCircle2, SkipForward } from "lucide-react";
import { motion } from "motion/react";
import { DoseStatus } from "../backend.d";
import type { DoseLog } from "../backend.d";
import { useGetDoseHistory } from "../hooks/useQueries";
import { formatTime } from "../types";

function StatusIcon({ status }: { status: DoseStatus }) {
  if (status === DoseStatus.taken)
    return <CheckCircle2 className="h-5 w-5 text-success flex-shrink-0" />;
  if (status === DoseStatus.skipped)
    return <SkipForward className="h-5 w-5 text-warning flex-shrink-0" />;
  return <AlertCircle className="h-5 w-5 text-missed flex-shrink-0" />;
}

function DayCard({
  date,
  logs,
  index,
}: {
  date: string;
  logs: DoseLog[];
  index: number;
}) {
  const taken = logs.filter((l) => l.status === DoseStatus.taken).length;
  const total = logs.length;
  const compliance = total > 0 ? Math.round((taken / total) * 100) : 0;

  const dateObj = new Date(`${date}T12:00:00`);
  const isToday = dateObj.toDateString() === new Date().toDateString();

  const dateLabel = isToday
    ? "Today"
    : dateObj.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      });

  const complianceColor =
    compliance >= 80
      ? "text-success"
      : compliance >= 50
        ? "text-warning"
        : "text-missed";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
    >
      <Card
        data-ocid={`history.item.${index + 1}`}
        className={cn(
          "shadow-card border-2",
          isToday ? "border-primary/30" : "border-transparent",
        )}
      >
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="font-display text-xl sm:text-2xl">
              {dateLabel}
              {isToday && (
                <Badge className="ml-3 text-sm" variant="default">
                  Today
                </Badge>
              )}
            </CardTitle>
            <div
              className={cn("text-2xl font-bold font-display", complianceColor)}
            >
              {compliance}%
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-sm text-muted-foreground mb-1">
              <span>
                {taken} of {total} doses taken
              </span>
            </div>
            <Progress value={compliance} className="h-3" />
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            {logs
              .slice()
              .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime))
              .map((log) => (
                <div
                  key={String(log.id)}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl",
                    log.status === DoseStatus.taken
                      ? "bg-success-bg"
                      : log.status === DoseStatus.skipped
                        ? "bg-warning-bg"
                        : "bg-missed-bg",
                  )}
                >
                  <StatusIcon status={log.status} />
                  <div className="flex-1 min-w-0">
                    <span className="font-semibold text-base block">
                      {log.medicationName}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {formatTime(log.scheduledTime)}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "text-sm font-semibold capitalize",
                      log.status === DoseStatus.taken
                        ? "text-success"
                        : log.status === DoseStatus.skipped
                          ? "text-warning"
                          : "text-missed",
                    )}
                  >
                    {log.status}
                  </span>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function History() {
  const { data: history, isLoading } = useGetDoseHistory(7);

  // Group by date
  const byDate: Record<string, DoseLog[]> = {};
  for (const log of history ?? []) {
    if (!byDate[log.date]) byDate[log.date] = [];
    byDate[log.date].push(log);
  }
  const sortedDates = Object.keys(byDate).sort((a, b) => b.localeCompare(a));

  // Overall 7-day stats
  const allLogs = history ?? [];
  const totalDoses = allLogs.length;
  const takenDoses = allLogs.filter(
    (l) => l.status === DoseStatus.taken,
  ).length;
  const overallCompliance =
    totalDoses > 0 ? Math.round((takenDoses / totalDoses) * 100) : 0;

  return (
    <div className="pb-24 md:pb-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
          Medication History
        </h2>
        <p className="text-muted-foreground text-lg mt-1">Last 7 days</p>
      </div>

      {/* 7-day summary card */}
      {!isLoading && totalDoses > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card className="shadow-card border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/10">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center">
                  <Calendar className="h-8 w-8 text-primary-foreground" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-xl font-bold">
                    7-Day Compliance
                  </h3>
                  <p className="text-muted-foreground">
                    {takenDoses} of {totalDoses} doses taken
                  </p>
                </div>
                <div
                  className={cn(
                    "text-4xl font-bold font-display",
                    overallCompliance >= 80
                      ? "text-success"
                      : overallCompliance >= 50
                        ? "text-warning"
                        : "text-missed",
                  )}
                >
                  {overallCompliance}%
                </div>
              </div>
              <Progress value={overallCompliance} className="mt-4 h-4" />
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Loading */}
      {isLoading && (
        <div data-ocid="history.loading_state" className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {/* Empty */}
      {!isLoading && sortedDates.length === 0 && (
        <div
          data-ocid="history.empty_state"
          className="text-center py-16 flex flex-col items-center gap-4"
        >
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
            <Calendar className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="font-display text-2xl font-bold">No history yet</h3>
          <p className="text-muted-foreground text-lg max-w-sm">
            Your medication history will appear here once you start tracking
            doses.
          </p>
        </div>
      )}

      {/* Day cards */}
      <div className="space-y-5">
        {sortedDates.map((date, i) => (
          <DayCard key={date} date={date} logs={byDate[date]} index={i} />
        ))}
      </div>
    </div>
  );
}
