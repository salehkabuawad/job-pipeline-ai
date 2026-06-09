const fs = require("fs");
const path = require("path");

async function generateTailoredResume(
  job,
  outputDir,
  anthropicKey,
  resumeSummary
) {
  const prompt = `
You are an expert resume writer.

Candidate Resume:
${resumeSummary}

Job Title:
${job.title}

Company:
${job.company}

Top Matches:
${(job.topMatches || []).join("\n")}

Generate a tailored resume in markdown.

Requirements:
- Keep all experience truthful
- Emphasize relevant experience
- Optimize for ATS
- Do not invent jobs
- Use markdown
`;

  const res = await fetch(
    "https://api.anthropic.com/v1/messages",
    {
      method: "POST",
      headers: {
        "x-api-key": anthropicKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2500,
        messages: [
          {
            role: "user",
            content: prompt
          }
        ]
      })
    }
  );

  const data = await res.json();

  const resume =
    data.content?.[0]?.text ||
    "Resume generation failed";

  fs.writeFileSync(
    path.join(outputDir, "tailored-resume.md"),
    resume
  );
}

module.exports = {
  generateTailoredResume
};
