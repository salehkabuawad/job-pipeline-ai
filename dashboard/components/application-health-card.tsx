import Link from "next/link";
import { Activity } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { buildAnalytics } from "@/lib/analytics";

export function ApplicationHealthCard() {
  const { totals } = buildAnalytics();

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base">Application Health</CardTitle>
        <Activity className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-xs text-muted-foreground">Applications</p>
            <p className="text-xl font-semibold tabular-nums">
              {totals.totalApplications}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Interviews</p>
            <p className="text-xl font-semibold tabular-nums">
              {totals.interviews}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Offers</p>
            <p className="text-xl font-semibold tabular-nums">
              {totals.offers}
            </p>
          </div>
        </div>
        <Link
          href="/analytics"
          className="block text-center text-sm text-muted-foreground hover:text-foreground"
        >
          View analytics →
        </Link>
      </CardContent>
    </Card>
  );
}
