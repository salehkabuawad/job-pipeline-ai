import {
  Briefcase,
  Send,
  CalendarCheck,
  Trophy,
  XCircle,
  DatabaseZap,
  Database,
  Copy,
  Gauge,
  Clock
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
import { CrmWidgets } from "@/components/crm-widgets";
import { ApplicationHealthCard } from "@/components/application-health-card";
import {
  readJobRecords,
  readMetrics,
  statusCounts,
  scoreBuckets
} from "@/lib/data";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const jobs = readJobRecords();
  const metrics = readMetrics();
  const { total, byStatus } = statusCounts(jobs);

  const statusData = Object.entries(byStatus)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  const jobsScored =
    (metrics.cacheHits ?? 0) + (metrics.cacheMisses ?? 0) ||
    metrics.jobsAfterFiltering ||
    0;

  const runtime = metrics.runDate
    ? new Date(metrics.runDate).toLocaleString()
    : "—";

  return (
    <div>
      <AutoRefresh />
      <PageHeader
        title="Dashboard"
        description="Overview of your pipeline jobs and latest run."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Total Jobs" value={total} icon={Briefcase} />
        <StatCard
          label="Applied"
          value={byStatus.applied ?? 0}
          icon={Send}
          accent="text-green-400"
        />
        <StatCard
          label="Interviews"
          value={byStatus.interview ?? 0}
          icon={CalendarCheck}
          accent="text-blue-400"
        />
        <StatCard
          label="Offers"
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

      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <StatCard
          label="Cache Hits"
          value={metrics.cacheHits ?? 0}
          icon={DatabaseZap}
        />
        <StatCard
          label="Cache Misses"
          value={metrics.cacheMisses ?? 0}
          icon={Database}
        />
        <StatCard
          label="Duplicates Skipped"
          value={metrics.duplicatesSkipped ?? 0}
          icon={Copy}
        />
        <StatCard label="Jobs Scored" value={jobsScored} icon={Gauge} />
        <StatCard label="Last Run" value={runtime} icon={Clock} />
      </div>

      <div className="mt-4">
        <ApplicationHealthCard />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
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

      <CrmWidgets />
    </div>
  );
}
