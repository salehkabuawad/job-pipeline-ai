const fs = require("fs");
const path = require("path");

const OUTPUT_DIR = process.env.OUTPUT_DIR || "./output";
const DB_FILE = path.join(OUTPUT_DIR, "jobs-db.json");

const ALLOWED_STATUSES = [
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

let db = {};

function loadDatabase() {
  try {
    db = JSON.parse(
      fs.readFileSync(DB_FILE, "utf8")
    );
  } catch {
    db = {};
  }

  return db;
}

function saveDatabase() {
  fs.mkdirSync(
    path.dirname(DB_FILE),
    { recursive: true }
  );

  fs.writeFileSync(
    DB_FILE,
    JSON.stringify(db, null, 2)
  );
}

function getJob(fingerprint) {
  return db[fingerprint];
}

function saveJob(job) {
  const now = new Date().toISOString();
  const existing = db[job.fingerprint] || {};

  const record = {
    fingerprint: job.fingerprint,
    title: job.title ?? existing.title ?? "",
    company: job.company ?? existing.company ?? "",
    score: job.score ?? existing.score ?? 0,
    include: job.include ?? existing.include ?? false,
    status:
      job.status ?? existing.status ?? "new",
    resumeGenerated:
      job.resumeGenerated ??
      existing.resumeGenerated ??
      false,
    coverLetterGenerated:
      job.coverLetterGenerated ??
      existing.coverLetterGenerated ??
      false,
    recruiterGenerated:
      job.recruiterGenerated ??
      existing.recruiterGenerated ??
      false,
    applied:
      job.applied ?? existing.applied ?? false,
    firstSeen: existing.firstSeen ?? now,
    lastSeen: now,
    metadata: job.metadata ?? existing.metadata,
    followUpDate:
      job.followUpDate ?? existing.followUpDate,
    lastContactDate:
      job.lastContactDate ?? existing.lastContactDate,
    recruiterName:
      job.recruiterName ?? existing.recruiterName,
    recruiterEmail:
      job.recruiterEmail ?? existing.recruiterEmail,
    notes: job.notes ?? existing.notes,
    offerAmount:
      job.offerAmount ?? existing.offerAmount,
    bonus: job.bonus ?? existing.bonus,
    remote: job.remote ?? existing.remote,
    PTO: job.PTO ?? existing.PTO,
    benefits: job.benefits ?? existing.benefits,
    offerDate: job.offerDate ?? existing.offerDate,
    decisionDate:
      job.decisionDate ?? existing.decisionDate
  };

  db[job.fingerprint] = record;

  saveDatabase();

  return record;
}

function updateJobStatus(fingerprint, status) {
  if (!ALLOWED_STATUSES.includes(status)) {
    throw new Error(
      "Invalid job status: " + status
    );
  }

  return saveJob({ fingerprint, status });
}

module.exports = {
  loadDatabase,
  saveDatabase,
  getJob,
  saveJob,
  updateJobStatus,
  ALLOWED_STATUSES
};
