const crypto = require("crypto");

function normalize(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function createFingerprint(job) {
  const title = normalize(job.title);
  const company = normalize(
    job.companyName || job.company
  );
  const location = normalize(job.location);

  const key =
    title +
    "|" +
    company +
    "|" +
    location;

  return crypto
    .createHash("sha256")
    .update(key)
    .digest("hex");
}

module.exports = {
  createFingerprint
};
