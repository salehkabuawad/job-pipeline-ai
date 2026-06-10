import fs from "fs";
import path from "path";
import {
  JOBS_DB_FILE,
  TODAY_FILE,
  METRICS_FILE,
  RESULTS_FILE,
  resolveOutputPath
} from "./paths";
import { readActivityLog } from "./activity-log";
import { safeName } from "./queue-builder";
import type {
  JobsDb,
  JobRecord,
  QueueItem,
  EnrichedQueueItem,
  ApplyWorkspaceItem,
  PipelineMetrics,
  JobStatus
} from "./types";
import type { ActivityEvent } from "./activity-log";

function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

function normalizeText(s: string): string {
  return (s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchKey(title: string, company: string): string {
  return normalizeText(title) + "|" + normalizeText(company);
}

export function readJobsDb(): JobsDb {
  return readJson<JobsDb>(JOBS_DB_FILE, {});
}

export function readJobRecords(): JobRecord[] {
  const db = readJobsDb();
  return Object.values(db).sort((a, b) => b.score - a.score);
}

export function readMetrics(): PipelineMetrics {
  return readJson<PipelineMetrics>(METRICS_FILE, {});
}

export function readResults(): unknown[] {
  return readJson<unknown[]>(RESULTS_FILE, []);
}

function exists(relativePath: string | null | undefined): boolean {
  if (!relativePath) return false;
  const abs = resolveOutputPath(relativePath);
  return abs ? fs.existsSync(abs) : false;
}

function readFileText(
  relativePath: string | null | undefined,
  maxChars = 2500
): string {
  if (!relativePath) return "";
  const abs = resolveOutputPath(relativePath);
  if (!abs || !fs.existsSync(abs)) return "";
  const text = fs.readFileSync(abs, "utf8").trim();
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars) + "\n\n…";
}

function buildJobSummary(
  item: QueueItem,
  record: JobRecord | null
): string {
  const summaryPath = item.applicationFolder
    ? path.posix.join(item.applicationFolder, "summary.md")
    : null;
  const fromFile = readFileText(summaryPath, 2000);
  if (fromFile) return fromFile;

  const meta = record?.metadata as
    | {
        location?: string;
        type?: string;
        salary?: string | number | null;
        topMatches?: string[];
        gaps?: string[];
      }
    | undefined;

  if (!meta) return "No job summary available for this application.";

  const lines: string[] = [];
  if (meta.location) lines.push(`Location: ${meta.location}`);
  if (meta.type) lines.push(`Type: ${meta.type}`);
  if (meta.salary) lines.push(`Salary: ${meta.salary}`);
  if (meta.topMatches?.length) {
    lines.push("", "Top Matches", ...meta.topMatches.map((m) => `• ${m}`));
  }
  if (meta.gaps?.length) {
    lines.push("", "Gaps", ...meta.gaps.map((g) => `• ${g}`));
  }
  return lines.join("\n") || "No job summary available for this application.";
}

export function readQueue(): EnrichedQueueItem[] {
  const items = readJson<QueueItem[]>(TODAY_FILE, []);
  const db = readJobsDb();

  const byKey = new Map<string, JobRecord>();
  const byCompany = new Map<string, JobRecord[]>();
  for (const rec of Object.values(db)) {
    byKey.set(matchKey(rec.title, rec.company), rec);
    const ck = normalizeText(rec.company);
    byCompany.set(ck, [...(byCompany.get(ck) || []), rec]);
  }

  return items.map((item, idx) => {
    // Prefer an exact title+company match; today.json carries no fingerprint,
    // so fall back to a company match only when it is unambiguous (one record).
    let rec = byKey.get(matchKey(item.title, item.company)) || null;
    if (!rec) {
      const candidates = byCompany.get(normalizeText(item.company)) || [];
      if (candidates.length === 1) rec = candidates[0];
    }
    const recruiterPath = item.applicationFolder
      ? path.posix.join(item.applicationFolder, "recruiter-info.md")
      : null;

    return {
      ...item,
      queuePosition: idx + 1,
      fingerprint: rec?.fingerprint ?? null,
      status: (rec?.status as JobStatus) ?? null,
      resumeExists: exists(item.resumePath),
      coverLetterExists: exists(item.coverLetterPath),
      recruiterPath,
      recruiterExists: exists(recruiterPath)
    };
  });
}

export interface StatusCounts {
  total: number;
  byStatus: Record<string, number>;
}

export function statusCounts(records: JobRecord[]): StatusCounts {
  const byStatus: Record<string, number> = {};
  for (const r of records) {
    byStatus[r.status] = (byStatus[r.status] || 0) + 1;
  }
  return { total: records.length, byStatus };
}

const DONE_STATUSES = new Set(["applied", "rejected", "offer"]);

export function countRemainingJobs(records: JobRecord[]): number {
  const currentKeys = new Set(
    readQueue().map((q) => matchKey(q.title, q.company))
  );
  return records.filter((r) => {
    if (DONE_STATUSES.has(r.status)) return false;
    if (!r.include && r.score < 75) return false;
    return !currentKeys.has(matchKey(r.title, r.company));
  }).length;
}

function resolveRecord(
  item: QueueItem,
  byKey: Map<string, JobRecord>,
  byCompany: Map<string, JobRecord[]>
): JobRecord | null {
  let rec = byKey.get(matchKey(item.title, item.company)) || null;
  if (!rec) {
    const candidates = byCompany.get(normalizeText(item.company)) || [];
    if (candidates.length === 1) rec = candidates[0];
  }
  return rec;
}

export function readApplyWorkspace(): {
  queue: ApplyWorkspaceItem[];
  total: number;
  appliedCount: number;
  allComplete: boolean;
  remainingJobs: number;
} {
  const db = readJobsDb();
  const byKey = new Map<string, JobRecord>();
  const byCompany = new Map<string, JobRecord[]>();
  for (const rec of Object.values(db)) {
    byKey.set(matchKey(rec.title, rec.company), rec);
    const ck = normalizeText(rec.company);
    byCompany.set(ck, [...(byCompany.get(ck) || []), rec]);
  }

  const enriched = readQueue().map((item) => {
    const rec = resolveRecord(item, byKey, byCompany);
    const summaryPath = item.applicationFolder
      ? path.posix.join(item.applicationFolder, "summary.md")
      : null;

    return {
      ...item,
      summaryPath,
      jobSummary: buildJobSummary(item, rec),
      resumePreview: readFileText(item.resumePath, 2200),
      coverLetterPreview: readFileText(item.coverLetterPath, 2200),
      recruiterPreview: readFileText(item.recruiterPath, 2200)
    };
  });

  const appliedCount = enriched.filter((i) => i.status === "applied").length;
  const allComplete =
    enriched.length > 0 && appliedCount === enriched.length;

  return {
    queue: enriched,
    total: enriched.length,
    appliedCount,
    allComplete,
    remainingJobs: countRemainingJobs(readJobRecords())
  };
}

export function getJob(fingerprint: string): JobRecord | null {
  const db = readJobsDb();
  return db[fingerprint] ?? null;
}

export function getJobArtifacts(job: JobRecord) {
  const folder = path.posix.join(
    "output",
    "applications",
    safeName(job.company)
  );
  return {
    applicationFolder: folder,
    resumePath: path.posix.join(folder, "tailored-resume.md"),
    coverLetterPath: path.posix.join(folder, "cover-letter.txt"),
    recruiterPath: path.posix.join(folder, "recruiter-info.md"),
    summaryPath: path.posix.join(folder, "summary.md"),
    resumeExists: exists(path.posix.join(folder, "tailored-resume.md")),
    coverLetterExists: exists(path.posix.join(folder, "cover-letter.txt")),
    recruiterExists: exists(path.posix.join(folder, "recruiter-info.md")),
    resumePreview: readFileText(
      path.posix.join(folder, "tailored-resume.md"),
      3000
    ),
    coverLetterPreview: readFileText(
      path.posix.join(folder, "cover-letter.txt"),
      3000
    ),
    recruiterPreview: readFileText(
      path.posix.join(folder, "recruiter-info.md"),
      3000
    )
  };
}

export function getRecentActivity(limit = 8): ActivityEvent[] {
  return readActivityLog(limit);
}

export function getFollowUpsDue(): JobRecord[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return readJobRecords().filter((j) => {
    if (!j.followUpDate) return false;
    const d = new Date(j.followUpDate);
    if (Number.isNaN(d.getTime())) return false;
    return d <= today;
  });
}

export function getApplicationsThisWeek(): number {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return readActivityLog().filter(
    (e) =>
      e.type === "status-change" &&
      e.metadata?.to === "applied" &&
      new Date(e.timestamp).getTime() >= weekAgo
  ).length;
}

const INTERVIEW_STATUSES = new Set<JobStatus>([
  "phone-screen",
  "interview",
  "final-round"
]);

export function getInterviewsScheduled(): JobRecord[] {
  return readJobRecords().filter((j) =>
    INTERVIEW_STATUSES.has(j.status)
  );
}

export function scoreBuckets(records: JobRecord[]) {
  const buckets = [
    { label: "0-59", min: 0, max: 59, count: 0 },
    { label: "60-69", min: 60, max: 69, count: 0 },
    { label: "70-79", min: 70, max: 79, count: 0 },
    { label: "80-89", min: 80, max: 89, count: 0 },
    { label: "90-100", min: 90, max: 100, count: 0 }
  ];
  for (const r of records) {
    const b = buckets.find((x) => r.score >= x.min && r.score <= x.max);
    if (b) b.count++;
  }
  return buckets.map(({ label, count }) => ({ label, count }));
}
