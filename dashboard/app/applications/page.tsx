import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { AutoRefresh } from "@/components/auto-refresh";
import { StatusBadge } from "@/components/status-badge";
import { readJobRecords } from "@/lib/data";
import type { JobStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const GROUPS: { status: JobStatus; label: string }[] = [
  { status: "applied", label: "Applied" },
  { status: "interview", label: "Interview" },
  { status: "offer", label: "Offer" },
  { status: "rejected", label: "Rejected" }
];

export default function ApplicationsPage() {
  const jobs = readJobRecords();

  return (
    <div>
      <AutoRefresh />
      <PageHeader
        title="Applications"
        description="Jobs grouped by application stage."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {GROUPS.map(({ status, label }) => {
          const items = jobs.filter((j) => j.status === status);
          return (
            <Card key={status}>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2 text-base">
                  <StatusBadge status={status} />
                </CardTitle>
                <span className="text-2xl font-semibold tabular-nums">
                  {items.length}
                </span>
              </CardHeader>
              <CardContent className="space-y-2">
                {items.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    No {label.toLowerCase()} jobs yet.
                  </p>
                ) : (
                  items.map((j) => (
                    <div
                      key={j.fingerprint}
                      className="flex items-center justify-between gap-3 rounded-md border border-border/60 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {j.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {j.company}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                        {j.score}%
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
