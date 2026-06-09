const fs = require("fs");

function loadFile(path) {
  return fs.readFileSync(path, "utf8");
}

function normalize(value) {
  return value
    .toLowerCase()
    .replace(/[*#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractCertifications(text) {
  const certs = [];

  if (/google certified ai professional/i.test(text)) {
    certs.push("Google Certified AI Professional");
  }

  if (/secret security clearance/i.test(text)) {
    certs.push("Active Secret Security Clearance");
  }

  return certs;
}

function extractDegrees(text) {
  const degrees = [];

  if (
    /master of science in information science/i.test(text) ||
    /\bMSIS\b/i.test(text)
  ) {
    degrees.push("MSIS");
  }

  return degrees;
}

function extractEmployers(text) {
  const employers = [];

  if (/lexes associates/i.test(text)) {
    employers.push("Lexes Associates");
  }

  if (/new york state/i.test(text)) {
    employers.push("New York State ITS");
  }

  return employers;
}

function compareEntities(original, generated) {
  return generated.filter(
    entity =>
      !original.some(
        originalEntity =>
          normalize(originalEntity) === normalize(entity)
      )
  );
}

function calculateRisk(report) {
  const totalIssues =
    report.addedCertifications.length +
    report.addedDegrees.length +
    report.addedEmployers.length;

  if (totalIssues === 0) {
    return "LOW";
  }

  if (totalIssues <= 2) {
    return "MEDIUM";
  }

  return "HIGH";
}

function main() {
  const originalResume = loadFile("resume-output.txt");

  const generatedResume = loadFile(
    "output/resumes/Synechron_Senior_Business_Analyst.md"
  );

  const originalCerts =
    extractCertifications(originalResume);

  const generatedCerts =
    extractCertifications(generatedResume);

  const originalDegrees =
    extractDegrees(originalResume);

  const generatedDegrees =
    extractDegrees(generatedResume);

  const originalEmployers =
    extractEmployers(originalResume);

  const generatedEmployers =
    extractEmployers(generatedResume);

  const report = {
    addedCertifications: compareEntities(
      originalCerts,
      generatedCerts
    ),

    addedDegrees: compareEntities(
      originalDegrees,
      generatedDegrees
    ),

    addedEmployers: compareEntities(
      originalEmployers,
      generatedEmployers
    )
  };

  report.riskLevel = calculateRisk(report);

const reportPath =
  "output/reports/validation-report.json";

fs.writeFileSync(
  reportPath,
  JSON.stringify(report, null, 2),
  "utf8"
);

console.log(
  "\nValidation report saved:"
);

console.log(reportPath);

console.log(
  "\n" +
  JSON.stringify(report, null, 2)
);
}

main();
