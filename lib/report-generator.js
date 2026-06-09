const fs = require("fs");

function generateTopJobsReport(jobs, outputFile) {
  const topJobs = jobs
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);

  let report = "# Top Jobs\n\n";

  topJobs.forEach(job => {
    report += `## ${job.score}% - ${job.title} @ ${job.company}\n\n`;

    report += `Link: ${job.link}\n\n`;

    report += "Top Matches:\n";
    (job.topMatches || []).forEach(match => {
      report += `- ${match}\n`;
    });

    report += "\nGaps:\n";
    (job.gaps || []).forEach(gap => {
      report += `- ${gap}\n`;
    });

    report += "\n---\n\n";
  });

  fs.writeFileSync(outputFile, report);
}

module.exports = {
  generateTopJobsReport
};
