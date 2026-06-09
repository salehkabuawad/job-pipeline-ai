const fs = require("fs");

function loadFile(path) {
  return fs.readFileSync(path, "utf8");
}

function extractCertifications(text) {
  const matches = [];

  const certPatterns = [
    /certified/gi,
    /certification/gi,
    /clearance/gi
  ];

  const lines = text.split("\n");

  for (const line of lines) {
    for (const pattern of certPatterns) {
      if (pattern.test(line)) {
        matches.push(line.trim());
        break;
      }
    }
  }

  return [...new Set(matches)];
}

function extractEducation(text) {
  const matches = [];

  const degreePatterns = [
    /master/i,
    /bachelor/i,
    /phd/i,
    /doctorate/i,
    /associate/i
  ];

  const lines = text.split("\n");

  for (const line of lines) {
    for (const pattern of degreePatterns) {
      if (pattern.test(line)) {
        matches.push(line.trim());
        break;
      }
    }
  }

  return [...new Set(matches)];
}

function compareLists(original, generated) {
  return generated.filter(
    item => !original.some(
      originalItem =>
        originalItem.toLowerCase() === item.toLowerCase()
    )
  );
}

function main() {
  const originalResume = loadFile("resume-output.txt");
  const generatedResume = loadFile(
    "output/resumes/Synechron_Senior_Business_Analyst.md"
  );

  const originalCerts = extractCertifications(originalResume);
  const generatedCerts = extractCertifications(generatedResume);

  const originalDegrees = extractEducation(originalResume);
  const generatedDegrees = extractEducation(generatedResume);

  const report = {
    addedCertifications: compareLists(
      originalCerts,
      generatedCerts
    ),
    addedDegrees: compareLists(
      originalDegrees,
      generatedDegrees
    )
  };

  console.log(
    JSON.stringify(report, null, 2)
  );
}

main();
