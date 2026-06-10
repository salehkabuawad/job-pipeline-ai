export type JobStatus =
  | "new"
  | "queued"
  | "packet-generated"
  | "applying"
  | "applied"
  | "phone-screen"
  | "interview"
  | "final-round"
  | "offer"
  | "rejected";

export const JOB_STATUSES: JobStatus[] = [
  "new",
  "queued",
  "packet-generated",
  "applying",
  "applied",
  "phone-screen",
  "interview",
  "final-round",
  "offer",
  "rejected"
];

export interface JobCrmFields {
  followUpDate?: string;
  lastContactDate?: string;
  recruiterName?: string;
  recruiterEmail?: string;
  notes?: string;
  offerAmount?: number | string;
  bonus?: string;
  remote?: boolean | string;
  PTO?: string;
  benefits?: string;
  offerDate?: string;
  decisionDate?: string;
}

export interface JobRecord extends JobCrmFields {
  fingerprint: string;
  title: string;
  company: string;
  score: number;
  include: boolean;
  status: JobStatus;
  resumeGenerated: boolean;
  coverLetterGenerated: boolean;
  recruiterGenerated: boolean;
  applied: boolean;
  firstSeen: string;
  lastSeen: string;
  metadata?: Record<string, unknown>;
}

export type JobsDb = Record<string, JobRecord>;

export interface QueueItem {
  score: number;
  title: string;
  company: string;
  link: string;
  applicationFolder: string;
  resumePath: string;
  coverLetterPath: string;
}

export interface EnrichedQueueItem extends QueueItem {
  queuePosition: number;
  fingerprint: string | null;
  status: JobStatus | null;
  resumeExists: boolean;
  coverLetterExists: boolean;
  recruiterPath: string | null;
  recruiterExists: boolean;
}

export interface ApplyWorkspaceItem extends EnrichedQueueItem {
  jobSummary: string;
  resumePreview: string;
  coverLetterPreview: string;
  recruiterPreview: string;
  summaryPath: string | null;
}

export interface PipelineMetrics {
  runDate?: string;
  jobsScraped?: number;
  jobsAfterFiltering?: number;
  duplicatesSkipped?: number;
  jobsIncluded?: number;
  jobsSkipped?: number;
  averageScore?: number;
  claudeRetries?: number;
  validationFailures?: number;
  claudeFailures?: number;
  rateLimitHits?: number;
  timeouts?: number;
  networkFailures?: number;
  parseFailures?: number;
  cacheHits?: number;
  cacheMisses?: number;
}
