import {
  Briefcase,
  Send,
  CalendarCheck,
  Trophy,
  XCircle,
  TrendingUp,
  Percent,
  Users,
  Bell,
  MessageSquare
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
import { FunnelChart } from "@/components/charts/funnel-chart";
import { ScoreDistribution } from "@/components/charts/score-distribution";
import { buildAnalytics } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export default function AnalyticsPage() {
  const { totals, funnel, velocity, scoreAnalysis, recruiterMetrics } =
    buildAnalytics();

  const scoreChartData = [
    { label: "Applied", count: scoreAnalysis.applied },
    { label: "Interview", count: scoreAnalysis.interview },
    { label: "Offer", count: scoreAnalysis.offer },
    { label: "Rejected", count: scoreAnalysis.rejected }
  ];

  return (
    <div>
      <AutoRefresh />
      <PageHeader
        title="Analytics"
        description="Measure whether the pipeline is helping land interviews."
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-8">
        <StatCard label="Total Jobs" value={totals.totalJobs} icon={Briefcase} />
        <StatCard
          label="Total Applications"
          value={totals.totalApplications}
          icon={Send}
          accent="text-green-400"
        />
        <StatCard
          label="Interviews"
          value={totals.interviews}
          icon={CalendarCheck}
          accent="text-blue-400"
        />
        <StatCard
          label="Offers"
          value={totals.offers}
          icon={Trophy}
          accent="text-purple-400"
        />
        <StatCard
          label="Rejections"
          value={totals.rejections}
          icon={XCircle}
          accent="text-red-400"
        />
        <StatCard
          label="Response Rate"
          value={totals.responseRate}
          icon={Percent}
        />
        <StatCard
          label="Interview Rate"
          value={totals.interviewRate}
          icon={TrendingUp}
          accent="text-blue-400"
        />
        <StatCard
          label="Offer Rate"
          value={totals.offerRate}
          icon={Trophy}
          accent="text-purple-400"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Application Funnel</CardTitle>
          </CardHeader>
          <CardContent>
            <FunnelChart data={funnel} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Application Velocity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-md border border-border/60 p-4">
                <p className="text-xs text-muted-foreground">Today</p>
                <p className="text-2xl font-semibold tabular-nums">
                  {velocity.applicationsToday}
                </p>
              </div>
              <div className="rounded-md border border-border/60 p-4">
                <p className="text-xs text-muted-foreground">This Week</p>
                <p className="text-2xl font-semibold tabular-nums">
                  {velocity.applicationsThisWeek}
                </p>
              </div>
              <div className="rounded-md border border-border/60 p-4">
                <p className="text-xs text-muted-foreground">This Month</p>
                <p className="text-2xl font-semibold tabular-nums">
                  {velocity.applicationsThisMonth}
                </p>
              </div>
              <div className="rounded-md border border-border/60 p-4">
                <p className="text-xs text-muted-foreground">Avg / Day</p>
                <p className="text-2xl font-semibold tabular-nums">
                  {velocity.averageApplicationsPerDay}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Score Effectiveness</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ScoreDistribution data={scoreChartData} />
            <p className="text-sm text-muted-foreground">
              {scoreAnalysis.insight}
            </p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex justify-between border-b border-border/50 py-2">
                <span className="text-muted-foreground">Avg — Applied</span>
                <span className="tabular-nums">{scoreAnalysis.applied}</span>
              </div>
              <div className="flex justify-between border-b border-border/50 py-2">
                <span className="text-muted-foreground">Avg — Interview</span>
                <span className="tabular-nums">{scoreAnalysis.interview}</span>
              </div>
              <div className="flex justify-between border-b border-border/50 py-2">
                <span className="text-muted-foreground">Avg — Offer</span>
                <span className="tabular-nums">{scoreAnalysis.offer}</span>
              </div>
              <div className="flex justify-between border-b border-border/50 py-2">
                <span className="text-muted-foreground">Avg — Rejected</span>
                <span className="tabular-nums">{scoreAnalysis.rejected}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recruiter Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatCard
                label="Recruiters Contacted"
                value={recruiterMetrics.recruitersContacted}
                icon={Users}
              />
              <StatCard
                label="Follow-Ups Due"
                value={recruiterMetrics.followUpsDue}
                icon={Bell}
                accent="text-yellow-400"
              />
              <StatCard
                label="Responses Received"
                value={recruiterMetrics.responsesReceived}
                icon={MessageSquare}
                accent="text-green-400"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
