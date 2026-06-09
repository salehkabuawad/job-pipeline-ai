const fs = require("fs");
const path = require("path");

async function generateCoverLetter(
  job,
  outputDir,
  anthropicKey,
  resumeSummary
) {
  const prompt = `
You are an expert cover letter writer.

Candidate Resume:
${resumeSummary}

Job Title:
${job.title}

Company:
${job.company}

Top Matches:
${(job.topMatches || []).join("\n")}

Generate a professional cover letter.

Requirements:
- 300-400 words
- Professional tone
- Highlight relevant experience
- Reference the company and position
- Do not invent experience
- Plain text only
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
        max_tokens: 2000,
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

  const coverLetter =
    data.content?.[0]?.text ||
    "Cover letter generation failed";

  fs.writeFileSync(
    path.join(outputDir, "cover-letter.txt"),
    coverLetter
  );
}

module.exports = {
  generateCoverLetter
};
