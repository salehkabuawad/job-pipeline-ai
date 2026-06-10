import type { ActivityEvent } from "@/lib/activity-log";

function fmtTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

export function ActivityTimeline({ events }: { events: ActivityEvent[] }) {
  if (!events.length) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        No activity recorded yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {events.map((e) => (
        <div
          key={e.id}
          className="flex gap-3 rounded-md border border-border/60 px-3 py-2"
        >
          <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-muted-foreground" />
          <div className="min-w-0 flex-1">
            <p className="text-sm">{e.message}</p>
            <p className="text-xs text-muted-foreground">
              {fmtTime(e.timestamp)}
              {e.type ? ` · ${e.type.replace(/-/g, " ")}` : ""}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
