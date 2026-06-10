import {
  Briefcase,
  CircleDot,
  ListOrdered,
  Package,
  Send,
  CalendarCheck,
  Trophy,
  XCircle
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent
} from "@/components/ui/card";
import { StatCard } from "@/components/stat-card";
import { PageHeader } from "@/components/page-header";
import { AutoRefresh } from "@/components/auto-refresh";
import { StatusDistribution } from "@/components/charts/status-distribution";
import { ScoreDistribution } from "@/components/charts/score-distribution";
import { readJobRecords, statusCounts, scoreBuckets } from "@/lib/data";

export const dynamic = "force-dynamic";

export default function CrmPage() {
  const jobs = readJobRecords();
  const { total, byStatus } = statusCounts(jobs);

  const statusData = Object.entries(byStatus)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  return (
    <div>
      <AutoRefresh />
      <PageHeader
        title="CRM"
        description="Application pipeline overview across all job stages."
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-8">
        <StatCard label="Total Jobs" value={total} icon={Briefcase} />
        <StatCard label="New" value={byStatus.new ?? 0} icon={CircleDot} />
        <StatCard
          label="Queued"
          value={byStatus.queued ?? 0}
          icon={ListOrdered}
          accent="text-yellow-400"
        />
        <StatCard
          label="Packet Generated"
          value={byStatus["packet-generated"] ?? 0}
          icon={Package}
          accent="text-cyan-400"
        />
        <StatCard
          label="Applied"
          value={byStatus.applied ?? 0}
          icon={Send}
          accent="text-green-400"
        />
        <StatCard
          label="Interview"
          value={byStatus.interview ?? 0}
          icon={CalendarCheck}
          accent="text-blue-400"
        />
        <StatCard
          label="Offer"
          value={byStatus.offer ?? 0}
          icon={Trophy}
          accent="text-purple-400"
        />
        <StatCard
          label="Rejected"
          value={byStatus.rejected ?? 0}
          icon={XCircle}
          accent="text-red-400"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pipeline Status</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusDistribution data={statusData} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Score Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ScoreDistribution data={scoreBuckets(jobs)} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
