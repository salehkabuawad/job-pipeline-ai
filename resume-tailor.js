require("dotenv").config();

const fs = require("fs");
const mammoth = require("mammoth");

const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;

async function extractResume(path) {
  const result = await mammoth.extractRawText({
    path: path
  });

  return result.value;
}

function loadJobDescription(path) {
  return fs.readFileSync(path, "utf8");
}

async function generateTailoredResume(resumeText, jobText) {
  const prompt = `
You are an expert resume writer and ATS optimization specialist.

Your task is to tailor an existing resume to a specific job description.

RULES:

You MAY:
IMPORTANT TAILORING GUIDELINES:

Preserve the candidate's professional identity.

Tailor emphasis, not career history.

Do not reposition the candidate as a specialist in a domain they have not explicitly worked in.

Do not infer subject matter expertise from adjacent experience.

Do not rewrite the resume in a way that suggests direct experience with:

* Counterparty Credit Risk (CCR)
* Exposure Management
* PFE / EPE modeling
* Derivatives trading
* Front-office risk platforms

unless those experiences are explicitly stated in the source resume.

When tailoring:

* Emphasize transferable skills.
* Emphasize requirements gathering.
* Emphasize stakeholder management.
* Emphasize data analysis.
* Emphasize system integration.
* Emphasize change governance.
* Emphasize release management.
* Emphasize operational reporting.
* Emphasize requirements traceability.
* Emphasize data mapping when supported by experience.

Preserve the candidate's Department of Defense and enterprise systems background.

The goal is to improve ATS alignment without changing the candidate's actual career narrative.

- Reorder content
- Rewrite professional summaries
- Reorganize skills
- Emphasize relevant experience
- Improve ATS keyword alignment

You MAY NOT:
- Invent employers
- Invent certifications
- Invent degrees
- Invent accomplishments
- Invent technologies not present in the resume
- Add experience that is not explicitly stated

If information is not present in the resume, do not add it.

Return ONLY a complete markdown resume.

No explanations.
No commentary.
No markdown code fences.

====================
MASTER RESUME
====================

${resumeText}

====================
JOB DESCRIPTION
====================

${jobText}
`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": ANTHROPIC_KEY,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json"
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4000,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    })
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(
      `Claude API Error ${res.status}: ${errorText}`
    );
  }

  const data = await res.json();

  return data.content?.[0]?.text || "";
}

async function saveResume(outputPath, content) {
  fs.writeFileSync(outputPath, content, "utf8");
}

async function main() {
  console.log("\n=== Resume Tailor Starting ===\n");

  const resumeText = await extractResume(
    "assets/Saleh_Abuawad_June_2026_Resume.docx"
  );

  console.log(
    `Resume loaded: ${resumeText.length} characters`
  );

  const jobText = loadJobDescription(
    "jobs/Synechron_Senior_Business_Analyst.txt"
  );

  console.log(
    `Job loaded: ${jobText.length} characters`
  );

  console.log("\nGenerating tailored resume via Claude...\n");

  const tailoredResume = await generateTailoredResume(
    resumeText,
    jobText
  );

  const outputPath =
    "output/resumes/Synechron_Senior_Business_Analyst.md";

  await saveResume(outputPath, tailoredResume);

  console.log(`Resume saved: ${outputPath}`);

  console.log("\n=== Complete ===\n");
}

main().catch(error => {
  console.error("\nERROR:");
  console.error(error);
  process.exit(1);
});
