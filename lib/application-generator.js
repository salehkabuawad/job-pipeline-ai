const fs = require("fs");
const path = require("path");

function safeName(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-")
    .replace(/-+/g, "-");
}

function generateApplicationPacket(job, outputDir) {
  const companyDir = path.join(
    outputDir,
    safeName(job.company)
  );

  fs.mkdirSync(companyDir, {
    recursive: true
  });

  fs.writeFileSync(
    path.join(companyDir, "email.txt"),
    (job.emailSubject || "") +
      "\n\n" +
      (job.emailBody || "")
  );

  fs.writeFileSync(
    path.join(companyDir, "summary.md"),
`
# ${job.title}

Company: ${job.company}

Score: ${job.score}

## Top Matches

${(job.topMatches || [])
  .map(x => "- " + x)
  .join("\n")}

## Gaps

${(job.gaps || [])
  .map(x => "- " + x)
  .join("\n")}
`
  );
}

module.exports = {
  generateApplicationPacket
};
