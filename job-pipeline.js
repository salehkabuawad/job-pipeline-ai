require("dotenv").config();
const fs = require("fs");
const path = require("path");
const {
  validateClaudeResponse
} = require("./validators/job-score-validator");

const {
  generateRecruiterInfo
} = require(
  "./lib/recruiter-finder"
);

const {
  generateApplicationQueue
} = require(
  "./lib/application-queue"
);

const {
  generateApplicationPacket
} = require(
  "./lib/application-generator"
);

const {
  generateTailoredResume
} = require(
  "./lib/resume-generator"
);

const {
  generateCoverLetter
} = require(
  "./lib/cover-letter-generator"
);

const {
  generateResumeDocx
} = require(
  "./lib/docx-generator"
);

const {
  loadDatabase,
  getJob,
  saveJob,
  updateJobStatus
} = require(
  "./lib/job-database"
);

const {
  loadCache,
  saveCache
} = require("./lib/job-cache");

const {
  createFingerprint
} = require("./lib/job-fingerprint");

const {
  getAllJobs,
} = require("./sources");

const {
  loadSeen,
  saveSeen,
  loadResults,
  saveResults,
  saveJson
} = require("./lib/storage");

const APIFY_TOKEN = process.env.APIFY_TOKEN;
const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;
const OUTPUT_DIR = process.env.OUTPUT_DIR || "./output";
const APPLICATIONS_DIR = path.join(OUTPUT_DIR, "applications");
const SEEN_FILE = path.join(OUTPUT_DIR, "seen-jobs.json");
const RESULTS_FILE = path.join(OUTPUT_DIR, "pipeline-results.json");
const METRICS_FILE = path.join(OUTPUT_DIR, "pipeline-metrics.json");

const CACHE_FILE = path.join(
  OUTPUT_DIR,
  "job-cache.json"
);

const RESUME_SUMMARY = `
Saleh Abuawad — Senior Systems Analyst / Senior Business Systems Analyst
10+ years experience. Active Secret Security Clearance. MSIS (Albany). Google AI Certified.

CURRENT: Lead Systems Analyst, Lexes Associates (Jan 2020–May 2026)
- DoD aviation software programs, $10M annual contracts
- Defined/prioritized quarterly releases via YouTrack case reviews
- Feasibility assessments, LOE analysis, Balsamiq requirement prototyping
- SQL-driven dashboards, 400+ UAT scenarios/year
- STIG/ATO compliance (biennial Authority to Operate certifications)
- SME for Fleet Scheduling System (10+ modules)
- AI tools: Claude Code, Cursor, MCP, custom agent workflows
- Stack: .NET Core, Node.js, React, Angular, Oracle

PREVIOUS: Senior BSA, NYS ITS (Oct 2017–Jan 2020)
- Enterprise financial platforms, billions in annual transactions
- Led PeopleSoft Procure-to-Pay onboarding ($500M+ vendor portfolio)
- BRD, FRD, functional specs, process flows (Visio, swimlane workflows)
- 220+ automated regression test scripts
- ServiceNow-PeopleSoft integration
- Built stakeholder consensus for Avaya to VCC migration
- Mentored junior analysts; maintained SharePoint testing library
- SQL data analysis, Agile SDLC, cross-functional team leadership

SKILLS: SQL, PowerShell, HTML/JS, Oracle, PeopleSoft, ServiceNow, Visio, Balsamiq, YouTrack
LANGUAGES: English, Spanish, Arabic
`;

const LINKEDIN_SEARCHES = [
  "https://www.linkedin.com/jobs/search/?keywords=Senior+Systems+Analyst&location=United+States&f_TPR=r604800",
  "https://www.linkedin.com/jobs/search/?keywords=Senior+Business+Systems+Analyst&location=United+States&f_TPR=r604800",
];

const EXCLUDE = [
  "intern",
  "internship",
  "junior",
  "entry level",
  "help desk",
  "desktop support",
  "technician",
  "tech analyst i",
  "technical analyst i"
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function safeName(name) {
  return (name || "unknown")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-")
    .replace(/-+/g, "-");
}

async function scrapeLinkedIn() {
  console.log("Starting Apify LinkedIn scrape...");
  const res = await fetch(
    "https://api.apify.com/v2/acts/curious_coder~linkedin-jobs-scraper/runs?token=" + APIFY_TOKEN,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ urls: LINKEDIN_SEARCHES, count: 20, scrapeCompany: true }),
    }
  );
  const data = await res.json();
  if (!data.data) throw new Error("Apify run failed: " + JSON.stringify(data));
  const datasetId = data.data.defaultDatasetId;
  console.log("Apify run started, dataset: " + datasetId);
  console.log("Waiting 2 minutes for scrape to complete...");
  await sleep(120000);
  const items = await fetch(
    "https://api.apify.com/v2/datasets/" + datasetId + "/items?token=" + APIFY_TOKEN + "&limit=50"
  ).then((r) => r.json());
  console.log("Scraped " + items.length + " LinkedIn listings");
  return items;
}

function deduplicateAndFilter(jobs, seenFingerprints) {
  const out = [];
  const newFingerprints = [];

  let duplicatesSkipped = 0;

  for (const job of jobs) {
    const fingerprint =
      createFingerprint(job);

    if (
      seenFingerprints.includes(
        fingerprint
      ) ||
      newFingerprints.includes(
        fingerprint
      )
    ) {
      duplicatesSkipped++;

      console.log(
        "Duplicate skipped:",
        job.title,
        "@",
        job.companyName
      );

      continue;
    }

    const title =
      (job.title || "")
        .toLowerCase();

    if (
      EXCLUDE.some((w) =>
        title.includes(w)
      )
    ) {
      continue;
    }

    out.push({
      ...job,
      _id: fingerprint
    });

    newFingerprints.push(
      fingerprint
    );
  }

  console.log(
    duplicatesSkipped +
    " duplicates skipped"
  );

  console.log(
    out.length +
    " new unique jobs after filtering"
  );

  return {
    jobs: out,
    newIds: newFingerprints,
    duplicatesSkipped
  };
}

const REQUEST_TIMEOUT_MS =
  Number(process.env.REQUEST_TIMEOUT_MS) || 60000;

const BACKOFF_MS = [5000, 15000, 30000, 60000];

class ClaudeError extends Error {
  constructor(message, type, retryAfterMs) {
    super(message);
    this.name = "ClaudeError";
    this.type = type;
    this.retryAfterMs = retryAfterMs;
  }
}

function repairAndParse(text) {
  try {
    return JSON.parse(text);
  } catch {}

  const cleaned = (text || "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {}

  const first = cleaned.indexOf("{");
  const last = cleaned.lastIndexOf("}");

  if (first !== -1 && last > first) {
    try {
      return JSON.parse(
        cleaned.slice(first, last + 1)
      );
    } catch {}
  }

  throw new ClaudeError(
    "Could not parse Claude response",
    "malformed_json"
  );
}

async function scoreAndTailor(job) {
  const prompt = `You are a resume tailoring assistant for Saleh Abuawad.


RESUME:
${RESUME_SUMMARY}

JOB POSTING:
Title: ${job.title || ""}
Company: ${job.companyName || ""}
Location: ${job.location || ""}
Description: ${(job.descriptionText || "").slice(0, 3000)}

SCORING RUBRIC:

90-100:
Exceptional match.
Direct Senior Systems Analyst / Senior Business Systems Analyst role.
Strong alignment with resume experience.
Preferred industries include government, defense, enterprise systems, ERP, financial systems, ServiceNow, PeopleSoft, data analysis, process improvement.

80-89:
Strong match.
Most requirements align.
Minor skill gaps acceptable.

70-79:
Decent match.
Transferable skills exist.
Several gaps present.

60-69:
Weak match.
Significant skill or domain gaps.

Below 60:
Poor fit.
Should generally be excluded.

Additional rules:
- Do not inflate scores.
- Average jobs should score 65-80.
- Only top opportunities should exceed 90.
- Be conservative.

Respond ONLY with a valid JSON object. No markdown, no backticks.

{
  "score": <integer 0-100>,
  "include": <true if score >= 75>,
  "title": "<job title>",
  "company": "<company name>",
  "location": "<location>",
  "type": "<Full-time|Contract|Part-time>",
  "salary": "<salary or null>",
  "topMatches": ["<4 resume bullet matches>"],
  "gaps": ["<requirements Sal lacks>"],
  "contactName": "<recruiter name or null>",
  "contactEmail": "<email from JD or null>",
  "emailSubject": "<personalized subject line>",
  "emailBody": "<personalized 4-paragraph outreach email as Sal, ~250 words>"
}`;

  let res;
  try {
    res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2000,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (err) {
    if (
      err.name === "TimeoutError" ||
      err.name === "AbortError"
    ) {
      throw new ClaudeError(
        "Request timed out after " +
          REQUEST_TIMEOUT_MS +
          "ms",
        "timeout"
      );
    }

    throw new ClaudeError(
      "Network failure: " + err.message,
      "network"
    );
  }

  if (res.status === 429) {
    const retryAfter = res.headers.get("retry-after");

    throw new ClaudeError(
      "Rate limited (429)",
      "rate_limit",
      retryAfter ? Number(retryAfter) * 1000 : undefined
    );
  }

  if (!res.ok) {
    throw new ClaudeError(
      "HTTP error (" + res.status + ")",
      "server"
    );
  }

  let data;
  try {
    data = await res.json();
  } catch (err) {
    throw new ClaudeError(
      "Failed to read response body: " + err.message,
      "network"
    );
  }

  const text = data.content?.[0]?.text || "";

  const parsed = repairAndParse(text);

  const validation = validateClaudeResponse(parsed);

  if (!validation.valid) {
    throw new Error(
      "Claude response validation failed: " +
      validation.errors.join(", ")
    );
  }

  return parsed;
}

async function scoreAndTailorWithRetry(
  job,
  metrics,
  maxAttempts = BACKOFF_MS.length + 1
) {
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log("  Claude attempt " + attempt + "/" + maxAttempts);

      return await scoreAndTailor(job);

    } catch (err) {
      lastError = err;

      const type = err.type || "unknown";

      console.log(
        "  Claude attempt " +
        attempt +
        " failed [" + type + "]: " +
        err.message
      );

      if (type === "rate_limit") metrics.rateLimitHits++;
      else if (type === "timeout") metrics.timeouts++;
      else if (type === "network") metrics.networkFailures++;
      else if (type === "malformed_json") metrics.parseFailures++;

      if (attempt < maxAttempts) {
        metrics.claudeRetries++;

        const scheduled =
          BACKOFF_MS[attempt - 1] ||
          BACKOFF_MS[BACKOFF_MS.length - 1];

        const wait =
          type === "rate_limit" && err.retryAfterMs
            ? Math.max(err.retryAfterMs, scheduled)
            : scheduled;

        console.log(
          "  Waiting " +
          Math.round(wait / 1000) +
          "s before retry..."
        );

        await sleep(wait);
      }
    }
  }

  throw lastError;
}

async function main() {
  console.log("\n=== Sal Job Pipeline Starting ===\n");
const seenIds = loadSeen(SEEN_FILE);
const existingResults = loadResults(RESULTS_FILE);

const cache =
  loadCache(CACHE_FILE);

loadDatabase();

const rawJobs =
  await getAllJobs();

  const { jobs: newJobs, newIds, duplicatesSkipped } = deduplicateAndFilter(rawJobs, seenIds);

  if (newJobs.length === 0) {
    console.log("No new jobs found this run.");
    return;
  }

  console.log("\nScoring " + newJobs.length + " jobs via Claude...");
  const dashboardJobs = [];

const metrics = {
  runDate: new Date().toISOString(),
  jobsScraped: rawJobs.length,
  jobsAfterFiltering: newJobs.length,
  duplicatesSkipped: 0,
  jobsIncluded: 0,
  jobsSkipped: 0,
  averageScore: 0,

  claudeRetries: 0,
  validationFailures: 0,
  claudeFailures: 0,

  rateLimitHits: 0,
  timeouts: 0,
  networkFailures: 0,
  parseFailures: 0,

  cacheHits: 0,
  cacheMisses: 0
};

metrics.duplicatesSkipped = duplicatesSkipped;

  for (let i = 0; i < newJobs.length; i++) {
    const job = newJobs[i];
    console.log("[" + (i+1) + "/" + newJobs.length + "] " + (job.title || "Unknown") + " @ " + (job.companyName || "Unknown"));
    try {
const fingerprint =
  createFingerprint(job);

let scored;

const existingRecord = getJob(fingerprint);

if (existingRecord && existingRecord.metadata) {
  metrics.cacheHits++;

  console.log("  Cache hit:");
  console.log(
    "  " +
    existingRecord.title +
    " @ " +
    existingRecord.company
  );

  scored = existingRecord.metadata;

  saveJob({ fingerprint });
} else {
  scored =
    await scoreAndTailorWithRetry(
      job,
      metrics
    );

  metrics.cacheMisses++;

  saveJob({
    fingerprint,
    title: scored.title || job.title,
    company:
      scored.company || job.companyName,
    score: scored.score,
    include: scored.include,
    status: "new",
    metadata: scored
  });

  console.log("  New job analyzed:");
  console.log(
    "  " +
    (scored.title || job.title) +
    " @ " +
    (scored.company || job.companyName)
  );
}
    if (!scored.include) {
      metrics.jobsSkipped++;
      console.log("  Score " + scored.score + "% - skipping");
      continue;
    }
      console.log("  Score " + scored.score + "% - included");
      metrics.jobsIncluded++;

      const dashboardJob = {
        id: "job-" + Date.now() + "-" + Math.random().toString(36).substr(2,6),
        status: "pending",
        score: scored.score,
        title: scored.title,
        company: scored.company,
        location: scored.location,
        type: scored.type,
        salary: scored.salary,
        posted: (job.postedAt || new Date().toISOString()).split("T")[0],
        source: "linkedin",
        link: job.link || "#",
        contact: { name: scored.contactName || "Recruiting Team", email: scored.contactEmail || null },
        topMatches: scored.topMatches || [],
        gaps: scored.gaps || [],
        emailSubject: scored.emailSubject,
        emailBody: scored.emailBody,
        scrapedAt: new Date().toISOString(),
        notes: ""
      };

      dashboardJobs.push(dashboardJob);

      const companyDir = path.join(
        APPLICATIONS_DIR,
        safeName(dashboardJob.company)
      );

      fs.mkdirSync(companyDir, {
        recursive: true
      });

      const summaryMd = path.join(companyDir, "summary.md");
      const recruiterMd = path.join(companyDir, "recruiter-info.md");
      const coverLetterTxt = path.join(companyDir, "cover-letter.txt");
      const resumeMd = path.join(companyDir, "tailored-resume.md");
      const resumeDocx = path.join(companyDir, "tailored-resume.docx");

      const packetComplete = [
        summaryMd,
        recruiterMd,
        coverLetterTxt,
        resumeMd,
        resumeDocx
      ].every(f => fs.existsSync(f));

      if (packetComplete) {
        console.log(
          "Application packet already exists:"
        );
        console.log(dashboardJob.company);
      } else {
        if (!fs.existsSync(summaryMd)) {
          generateApplicationPacket(
            dashboardJob,
            APPLICATIONS_DIR
          );
        }

        if (!fs.existsSync(recruiterMd)) {
          await generateRecruiterInfo(
            dashboardJob,
            companyDir
          );

          saveJob({
            fingerprint,
            recruiterGenerated: true
          });
        }

        if (!fs.existsSync(coverLetterTxt)) {
          await generateCoverLetter(
            dashboardJob,
            companyDir,
            ANTHROPIC_KEY,
            RESUME_SUMMARY
          );

          saveJob({
            fingerprint,
            coverLetterGenerated: true
          });
        }

        if (!fs.existsSync(resumeMd)) {
          await generateTailoredResume(
            dashboardJob,
            companyDir,
            ANTHROPIC_KEY,
            RESUME_SUMMARY
          );

          saveJob({
            fingerprint,
            resumeGenerated: true
          });
        }

        if (!fs.existsSync(resumeDocx)) {
          await generateResumeDocx(resumeMd);
        }

        console.log(
          "Generated application packet:"
        );
        console.log(dashboardJob.company);
      }

      updateJobStatus(
        fingerprint,
        "packet-generated"
      );

} catch (err) {
  metrics.claudeFailures++;

  if (
    err.message.includes("validation")
  ) {
    metrics.validationFailures++;
  }

  console.log(
    "  Claude validation/scoring error: " +
    err.message
  );
}
    if (i < newJobs.length - 1) await sleep(2000);
  }
    if (dashboardJobs.length > 0) {
      metrics.averageScore =
        dashboardJobs.reduce((sum, job) => sum + job.score, 0) /
        dashboardJobs.length;
    }
const allResults = [...existingResults, ...dashboardJobs]
  .sort((a, b) => b.score - a.score)
  .slice(0, 200);

saveResults(RESULTS_FILE, allResults);

saveJson(METRICS_FILE, metrics);

saveCache(
  CACHE_FILE,
  cache
);

console.log("Saved metrics to " + METRICS_FILE);
saveSeen(SEEN_FILE, [...seenIds, ...newIds]);

generateApplicationQueue(allResults, OUTPUT_DIR);

  console.log("\n=== Complete ===");
  console.log("New matches: " + dashboardJobs.length);
  console.log("Total in pipeline: " + allResults.length);

  dashboardJobs.slice(0,5).forEach(j => {
    console.log("\n  " + j.score + "%  " + j.title + " @ " + j.company);
    console.log("  " + j.link);
  });
}

main().catch((err) => {
  console.error("Pipeline failed:", err.message);
  process.exit(1);
});
