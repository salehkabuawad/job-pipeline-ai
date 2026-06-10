import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { StatCard } from "@/components/stat-card";
import { ActivityTimeline } from "@/components/activity-timeline";
import { StatusBadge } from "@/components/status-badge";
import {
  Activity,
  Bell,
  Send,
  CalendarCheck
} from "lucide-react";
import {
  getRecentActivity,
  getFollowUpsDue,
  getApplicationsThisWeek,
  getInterviewsScheduled
} from "@/lib/data";

export function CrmWidgets() {
  const recent = getRecentActivity(6);
  const followUps = getFollowUpsDue();
  const appliedWeek = getApplicationsThisWeek();
  const interviews = getInterviewsScheduled();

  return (
    <div className="mt-6 space-y-4">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard
          label="Applications This Week"
          value={appliedWeek}
          icon={Send}
          accent="text-green-400"
        />
        <StatCard
          label="Follow-Ups Due"
          value={followUps.length}
          icon={Bell}
          accent="text-yellow-400"
        />
        <StatCard
          label="Interviews Scheduled"
          value={interviews.length}
          icon={CalendarCheck}
          accent="text-blue-400"
        />
        <StatCard
          label="Recent Activity"
          value={recent.length}
          icon={Activity}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityTimeline events={recent} />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Follow-Ups Due</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {followUps.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No follow-ups due.
                </p>
              ) : (
                followUps.slice(0, 5).map((j) => (
                  <Link
                    key={j.fingerprint}
                    href={"/jobs/" + j.fingerprint}
                    className="flex items-center justify-between gap-3 rounded-md border border-border/60 px-3 py-2 text-sm hover:bg-muted/40"
                  >
                    <span className="truncate font-medium">{j.title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {j.followUpDate}
                    </span>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Interviews Scheduled</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {interviews.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No interviews scheduled.
                </p>
              ) : (
                interviews.slice(0, 5).map((j) => (
                  <Link
                    key={j.fingerprint}
                    href={"/jobs/" + j.fingerprint}
                    className="flex items-center justify-between gap-3 rounded-md border border-border/60 px-3 py-2 text-sm hover:bg-muted/40"
                  >
                    <span className="truncate font-medium">{j.title}</span>
                    <StatusBadge status={j.status} />
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
