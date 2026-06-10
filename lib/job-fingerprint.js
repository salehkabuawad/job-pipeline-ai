const crypto = require("crypto");

function createFingerprint(job) {
  return crypto
    .createHash("sha256")
    .update(
      [
        job.title || "",
        job.companyName || job.company || "",
        job.location || ""
      ]
        .join("|")
        .toLowerCase()
        .trim()
    )
    .digest("hex");
}

module.exports = {
  createFingerprint
};
