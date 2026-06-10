import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, Mail, Users, ArrowLeft } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { TextPreview } from "@/components/text-preview";
import { ActivityTimeline } from "@/components/activity-timeline";
import { getJob, getJobArtifacts } from "@/lib/data";
import { readActivityForJob } from "@/lib/activity-log";

export const dynamic = "force-dynamic";

function fileUrl(p: string) {
  return "/api/file?path=" + encodeURIComponent(p);
}

function fmtDate(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export default function JobDetailPage({
  params
}: {
  params: { id: string };
}) {
  const job = getJob(params.id);
  if (!job) notFound();

  const artifacts = getJobArtifacts(job);
  const activity = readActivityForJob(job.fingerprint);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/jobs"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Jobs
        </Link>
      </div>

      <PageHeader
        title={job.title}
        description={job.company}
      />

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base">Job Overview</CardTitle>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-indigo-500/15 px-2.5 py-1 text-sm font-semibold tabular-nums text-indigo-300">
                {job.score}%
              </span>
              <StatusBadge status={job.status} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
            <div>
              <p className="text-xs text-muted-foreground">Follow-Up</p>
              <p>{fmtDate(job.followUpDate)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Last Contact</p>
              <p>{fmtDate(job.lastContactDate)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Recruiter</p>
              <p>{job.recruiterName || "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Recruiter Email</p>
              <p className="truncate">{job.recruiterEmail || "—"}</p>
            </div>
          </div>

          {job.notes ? (
            <div className="rounded-md border border-border/60 p-3 text-sm">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Notes
              </p>
              <p className="mt-1 whitespace-pre-wrap">{job.notes}</p>
            </div>
          ) : null}

          {(job.offerAmount || job.offerDate) ? (
            <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground">Offer Amount</p>
                <p>{job.offerAmount ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Bonus</p>
                <p>{job.bonus || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Remote</p>
                <p>{job.remote != null ? String(job.remote) : "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Offer Date</p>
                <p>{fmtDate(job.offerDate)}</p>
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2 border-t border-border/50 pt-4">
            <a
              href={fileUrl(artifacts.resumePath)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "secondary", size: "sm" })
              )}
            >
              <FileText /> Open Resume
            </a>
            <a
              href={fileUrl(artifacts.coverLetterPath)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                !artifacts.coverLetterExists &&
                  "pointer-events-none opacity-50"
              )}
            >
              <Mail /> Open Cover Letter
            </a>
            <a
              href={fileUrl(artifacts.recruiterPath)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                !artifacts.recruiterExists && "pointer-events-none opacity-50"
              )}
            >
              <Users /> Open Recruiter Notes
            </a>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <TextPreview
          title="Resume"
          content={artifacts.resumePreview}
          emptyLabel="Resume not generated yet."
        />
        <TextPreview
          title="Cover Letter"
          content={artifacts.coverLetterPreview}
          emptyLabel="Cover letter not generated yet."
        />
        <TextPreview
          title="Recruiter Notes"
          content={artifacts.recruiterPreview}
          emptyLabel="Recruiter notes not generated yet."
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activity Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <ActivityTimeline events={activity} />
        </CardContent>
      </Card>
    </div>
  );
}
