const {
  getLinkedInJobs,
} = require("./linkedin");

const {
  getIndeedJobs,
} = require("./indeed");

const {
  getUSAJobs,
} = require("./usajobs");

async function getAllJobs() {
  const results =
    await Promise.allSettled([
      getLinkedInJobs(),
      getIndeedJobs(),
      getUSAJobs(),
    ]);

  return results
    .filter(
      (r) => r.status === "fulfilled"
    )
    .flatMap((r) => r.value);
}

module.exports = {
  getAllJobs,
};
