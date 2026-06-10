import fs from "fs";
import { JOBS_DB_FILE } from "./paths";
import { appendActivity } from "./activity-log";
import {
  JOB_STATUSES,
  type JobStatus,
  type JobCrmFields,
  type JobsDb
} from "./types";

function readDb(): JobsDb | null {
  try {
    return JSON.parse(fs.readFileSync(JOBS_DB_FILE, "utf8"));
  } catch {
    return null;
  }
}

function writeDb(db: JobsDb) {
  const tmp = JOBS_DB_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, JOBS_DB_FILE);
}

export function updateJobStatus(
  fingerprint: string,
  status: JobStatus
): { ok: boolean; error?: string } {
  if (!JOB_STATUSES.includes(status)) {
    return { ok: false, error: "Invalid status: " + status };
  }

  const db = readDb();
  if (!db) {
    return { ok: false, error: "Could not read jobs database" };
  }

  const record = db[fingerprint];
  if (!record) {
    return { ok: false, error: "Job not found: " + fingerprint };
  }

  const previous = record.status;
  record.status = status;
  record.applied = status === "applied" ? true : record.applied;
  record.lastSeen = new Date().toISOString();

  writeDb(db);

  appendActivity({
    fingerprint,
    type: "status-change",
    title: record.title,
    company: record.company,
    message: `Status changed to ${status.replace(/-/g, " ")}`,
    metadata: { from: previous, to: status }
  });

  return { ok: true };
}

const CRM_KEYS: (keyof JobCrmFields)[] = [
  "followUpDate",
  "lastContactDate",
  "recruiterName",
  "recruiterEmail",
  "notes",
  "offerAmount",
  "bonus",
  "remote",
  "PTO",
  "benefits",
  "offerDate",
  "decisionDate"
];

export function updateJobCrm(
  fingerprint: string,
  fields: Partial<JobCrmFields>
): { ok: boolean; error?: string } {
  const db = readDb();
  if (!db) {
    return { ok: false, error: "Could not read jobs database" };
  }

  const record = db[fingerprint];
  if (!record) {
    return { ok: false, error: "Job not found: " + fingerprint };
  }

  const updated: string[] = [];
  for (const key of CRM_KEYS) {
    if (fields[key] !== undefined) {
      updated.push(key);
    }
  }
  Object.assign(
    record,
    Object.fromEntries(
      CRM_KEYS.filter((k) => fields[k] !== undefined).map((k) => [
        k,
        fields[k]
      ])
    )
  );

  if (!updated.length) {
    return { ok: false, error: "No CRM fields provided" };
  }

  record.lastSeen = new Date().toISOString();
  writeDb(db);

  appendActivity({
    fingerprint,
    type: "crm-update",
    title: record.title,
    company: record.company,
    message: `CRM updated: ${updated.join(", ")}`,
    metadata: { fields: updated }
  });

  return { ok: true };
}
