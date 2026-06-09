const fs = require("fs");

function generateTodayReport(jobs, outputFile) {
  const sorted = [...jobs].sort(
    (a, b) => b.score - a.score
  );

  let report = "# Today's Applications\n\n";

  report += "## Apply Now (90+)\n\n";

  sorted
    .filter(j => j.score >= 90)
    .forEach(job => {
      report += `- ${job.company} | ${job.title}\n`;
      report += `  ${job.link}\n\n`;
    });

  report += "\n## Strong Matches (80-89)\n\n";

  sorted
    .filter(
      j => j.score >= 80 && j.score < 90
    )
    .forEach(job => {
      report += `- ${job.company} | ${job.title}\n`;
      report += `  ${job.link}\n\n`;
    });

  report += "\n## Review Later (70-79)\n\n";

  sorted
    .filter(
      j => j.score >= 70 && j.score < 80
    )
    .forEach(job => {
      report += `- ${job.company} | ${job.title}\n`;
      report += `  ${job.link}\n\n`;
    });

  fs.writeFileSync(outputFile, report);
}

module.exports = {
  generateTodayReport
};
