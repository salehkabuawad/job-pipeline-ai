import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { AutoRefresh } from "@/components/auto-refresh";
import { StatusBadge } from "@/components/status-badge";
import { QueueActions } from "@/components/queue-actions";
import { readQueue } from "@/lib/data";

export const dynamic = "force-dynamic";

export default function QueuePage() {
  const queue = readQueue();

  return (
    <div>
      <AutoRefresh />
      <PageHeader
        title="Today's Queue"
        description="Top application targets from the latest pipeline run."
      />

      {queue.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No queue found. Run the pipeline to generate{" "}
            <code className="text-foreground">output/today.json</code>.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {queue.map((item) => (
            <Card key={item.queuePosition + item.link}>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-secondary text-sm font-semibold tabular-nums">
                    {item.queuePosition}
                  </span>
                  <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-sm font-semibold tabular-nums text-indigo-300">
                    {item.score}%
                  </span>
                  <CardTitle className="text-base">
                    {item.title}
                  </CardTitle>
                  <span className="text-sm text-muted-foreground">
                    @ {item.company}
                  </span>
                  <div className="ml-auto">
                    <StatusBadge status={item.status} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <QueueActions item={item} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
