const fs = require("fs");
const path = require("path");

function safeName(name) {
  return (name || "unknown")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-")
    .replace(/-+/g, "-");
}

function buildQueue(jobs, outputDir) {
  return [...jobs]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((job) => {
      const applicationFolder = path.join(
        outputDir,
        "applications",
        safeName(job.company)
      );

      return {
        score: job.score,
        title: job.title,
        company: job.company,
        link: job.link || "#",
        applicationFolder,
        resumePath: path.join(
          applicationFolder,
          "tailored-resume.md"
        ),
        coverLetterPath: path.join(
          applicationFolder,
          "cover-letter.txt"
        )
      };
    });
}

function renderMarkdown(queue) {
  let md = "# Today's Applications\n\n";

  for (const item of queue) {
    md += `## ${item.score}% - ${item.title} @ ${item.company}\n\n`;
    md += `Apply:\n${item.link}\n\n`;
    md += `Resume:\n${item.resumePath}\n\n`;
    md += `Cover Letter:\n${item.coverLetterPath}\n\n`;
    md += `---\n\n`;
  }

  return md;
}

function generateApplicationQueue(jobs, outputDir) {
  const queue = buildQueue(jobs, outputDir);

  const mdFile = path.join(outputDir, "today.md");
  const jsonFile = path.join(outputDir, "today.json");

  fs.writeFileSync(mdFile, renderMarkdown(queue));
  fs.writeFileSync(
    jsonFile,
    JSON.stringify(queue, null, 2)
  );

  console.log(
    "Saved application queue to " + mdFile
  );
  console.log(
    "Saved application queue to " + jsonFile
  );

  return queue;
}

module.exports = {
  generateApplicationQueue
};
