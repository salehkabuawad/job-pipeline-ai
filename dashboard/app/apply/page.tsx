import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { AutoRefresh } from "@/components/auto-refresh";
import { ApplyWorkspace } from "@/components/apply-workspace";

export const dynamic = "force-dynamic";

function ApplyFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center gap-2 text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin" />
      Loading…
    </div>
  );
}

export default function ApplyPage() {
  return (
    <div>
      <AutoRefresh />
      <PageHeader
        title="Apply"
        description="Focused application workflow — one job at a time."
      />
      <Suspense fallback={<ApplyFallback />}>
        <ApplyWorkspace />
      </Suspense>
    </div>
  );
}
