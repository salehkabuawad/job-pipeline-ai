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

async function scoreAndTailor(job) {
  const prompt = `You are a resume tailoring assistant for Saleh Abuawad.


RESUME:
${RESUME_SUMMARY}

JOB POSTING:
Title: ${job.title || ""}
Company: ${job.companyName || ""}
Location: ${job.location || ""}
Description: ${(job.descriptionText || "").slice(0, 3000)}

Respond ONLY with a valid JSON object. No markdown, no backticks.

{
  "score": <integer 0-100>,
  "include": <true if score >= 70>,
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

  const res = await fetch("https://api.anthropic.com/v1/messages", {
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
  });
  const data = await res.json();
  const text = data.content?.[0]?.text || "";
  try {
  const parsed = JSON.parse(text);

  const validation = validateClaudeResponse(parsed);

  if (!validation.valid) {
    throw new Error(
      "Claude response validation failed: " +
      validation.errors.join(", ")
    );
  }

  return parsed;
}
  catch {
    const match = text.match(/\{[\s\S]*\}/);
  if (match) {
  const parsed = JSON.parse(match[0]);

  const validation = validateClaudeResponse(parsed);

  if (!validation.valid) {
    throw new Error(
      "Claude response validation failed: " +
      validation.errors.join(", ")
    );
  }

  return parsed;
}
    throw new Error("Could not parse Claude response");
  }
}

async function scoreAndTailorWithRetry(
  job,
  metrics,
  maxAttempts = 3
) {
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log("  Claude attempt " + attempt + "/" + maxAttempts);

      return await scoreAndTailor(job);

    } catch (err) {
      lastError = err;

      console.log(
        "  Claude attempt " +
        attempt +
        " failed: " +
        err.message
      );

      if (attempt < maxAttempts) {
       metrics.claudeRetries++;   
       await sleep(2000);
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
  claudeFailures: 0
};

metrics.duplicatesSkipped = duplicatesSkipped;

  for (let i = 0; i < newJobs.length; i++) {
    const job = newJobs[i];
    console.log("[" + (i+1) + "/" + newJobs.length + "] " + (job.title || "Unknown") + " @ " + (job.companyName || "Unknown"));
    try {
const fingerprint =
  createFingerprint(job);

let scored;

if (cache[fingerprint]) {
  console.log(
    "  Using cached score"
  );

  scored =
    cache[fingerprint];
} else {
  scored =
    await scoreAndTailorWithRetry(
      job,
      metrics
    );

  cache[fingerprint] =
    scored;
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
        OUTPUT_DIR,
        safeName(dashboardJob.company)
      );

      fs.mkdirSync(companyDir, {
        recursive: true
      });

      await generateRecruiterInfo(
        dashboardJob,
        companyDir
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
