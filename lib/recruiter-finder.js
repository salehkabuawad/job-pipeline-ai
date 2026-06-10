const fs = require("fs");
const path = require("path");

async function generateRecruiterInfo(
  job,
  companyDir
) {
  const content = `
# Recruiter Research

Company: ${job.company}

Suggested Searches:

site:linkedin.com/in recruiter ${job.company}

site:linkedin.com/in talent acquisition ${job.company}

site:linkedin.com/in hiring manager ${job.company}

LinkedIn Company:
https://www.linkedin.com/search/results/companies/?keywords=${encodeURIComponent(
    job.company
  )}
`;

  fs.writeFileSync(
    path.join(
      companyDir,
      "recruiter-research.md"
    ),
    content
  );
}

module.exports = {
  generateRecruiterInfo
};
