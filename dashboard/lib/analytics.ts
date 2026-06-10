import { readJobRecords, getFollowUpsDue } from "./data";
import { readActivityLog } from "./activity-log";
import type { JobRecord, JobStatus } from "./types";

const APPLIED_STATUSES: JobStatus[] = [
  "applied",
  "phone-screen",
  "interview",
  "final-round",
  "offer"
];

const INTERVIEW_STATUSES: JobStatus[] = [
  "phone-screen",
  "interview",
  "final-round"
];

const PACKET_STATUSES: JobStatus[] = [
  "packet-generated",
  "applying",
  ...APPLIED_STATUSES,
  "rejected"
];

function isApplied(job: JobRecord): boolean {
  return job.applied || APPLIED_STATUSES.includes(job.status);
}

function pct(numerator: number, denominator: number): string {
  if (!denominator) return "0%";
  return ((numerator / denominator) * 100).toFixed(1) + "%";
}

function avgScore(jobs: JobRecord[]): number {
  if (!jobs.length) return 0;
  const sum = jobs.reduce((s, j) => s + j.score, 0);
  return Math.round((sum / jobs.length) * 10) / 10;
}

function countApplicationsSince(since: Date): number {
  return readActivityLog().filter((e) => {
    if (e.type !== "status-change" || e.metadata?.to !== "applied") {
      return false;
    }
    return new Date(e.timestamp).getTime() >= since.getTime();
  }).length;
}

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function buildAnalytics() {
  const jobs = readJobRecords();
  const total = jobs.length;
  const applications = jobs.filter(isApplied).length;
  const interviews = jobs.filter((j) =>
    INTERVIEW_STATUSES.includes(j.status)
  ).length;
  const offers = jobs.filter((j) => j.status === "offer").length;
  const rejections = jobs.filter((j) => j.status === "rejected").length;

  const responses = interviews + offers;
  const totals = {
    totalJobs: total,
    totalApplications: applications,
    interviews,
    offers,
    rejections,
    responseRate: pct(responses, applications),
    interviewRate: pct(interviews, applications),
    offerRate: pct(offers, applications)
  };

  const funnel = [
    { label: "Jobs Found", count: total },
    {
      label: "Packet Generated",
      count: jobs.filter(
        (j) =>
          j.resumeGenerated ||
          PACKET_STATUSES.includes(j.status)
      ).length
    },
    {
      label: "Applied",
      count: jobs.filter(isApplied).length
    },
    {
      label: "Phone Screen",
      count: jobs.filter((j) =>
        ["phone-screen", "interview", "final-round", "offer"].includes(
          j.status
        )
      ).length
    },
    {
      label: "Interview",
      count: jobs.filter((j) =>
        ["interview", "final-round", "offer"].includes(j.status)
      ).length
    },
    {
      label: "Final Round",
      count: jobs.filter((j) =>
        ["final-round", "offer"].includes(j.status)
      ).length
    },
    { label: "Offer", count: offers }
  ];

  const today = startOfToday();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const applicationsToday = countApplicationsSince(today);
  const applicationsThisWeek = countApplicationsSince(weekAgo);
  const applicationsThisMonth = countApplicationsSince(monthAgo);
  const velocity = {
    applicationsToday,
    applicationsThisWeek,
    applicationsThisMonth,
    averageApplicationsPerDay:
      Math.round((applicationsThisMonth / 30) * 10) / 10
  };

  const scoreAnalysis = {
    applied: avgScore(jobs.filter((j) => j.status === "applied" || j.applied)),
    interview: avgScore(
      jobs.filter((j) => INTERVIEW_STATUSES.includes(j.status))
    ),
    offer: avgScore(jobs.filter((j) => j.status === "offer")),
    rejected: avgScore(jobs.filter((j) => j.status === "rejected")),
    insight:
      offers > 0 && avgScore(jobs.filter((j) => j.status === "offer")) >
        avgScore(jobs.filter((j) => j.status === "rejected"))
        ? "Higher-scoring jobs are converting to offers more often."
        : applications > 0
          ? "Score outcomes are mixed — review jobs below 80 that reached interview stage."
          : "Not enough application data yet to evaluate score effectiveness."
  };

  const recruiterMetrics = {
    recruitersContacted: jobs.filter(
      (j) => j.recruiterName || j.lastContactDate
    ).length,
    followUpsDue: getFollowUpsDue().length,
    responsesReceived: responses
  };

  return { totals, funnel, velocity, scoreAnalysis, recruiterMetrics };
}
