import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { JobStatus } from "@/lib/types";

const STATUS_STYLES: Record<string, string> = {
  applied: "border-green-500/30 bg-green-500/15 text-green-400",
  interview: "border-blue-500/30 bg-blue-500/15 text-blue-400",
  offer: "border-purple-500/30 bg-purple-500/15 text-purple-400",
  rejected: "border-red-500/30 bg-red-500/15 text-red-400",
  queued: "border-yellow-500/30 bg-yellow-500/15 text-yellow-400",
  "packet-generated": "border-cyan-500/30 bg-cyan-500/15 text-cyan-400",
  applying: "border-orange-500/30 bg-orange-500/15 text-orange-400",
  "phone-screen": "border-sky-500/30 bg-sky-500/15 text-sky-400",
  "final-round": "border-indigo-500/30 bg-indigo-500/15 text-indigo-400",
  new: "border-zinc-500/30 bg-zinc-500/15 text-zinc-400"
};

export function StatusBadge({
  status,
  className
}: {
  status: JobStatus | string | null;
  className?: string;
}) {
  const key = status || "new";
  return (
    <Badge
      className={cn(
        STATUS_STYLES[key] || STATUS_STYLES.new,
        "capitalize",
        className
      )}
    >
      {String(key).replace(/-/g, " ")}
    </Badge>
  );
}
