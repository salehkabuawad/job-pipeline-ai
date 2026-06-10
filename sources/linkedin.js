const APIFY_TOKEN = process.env.APIFY_TOKEN;

const LINKEDIN_SEARCHES = [
  "https://www.linkedin.com/jobs/search/?keywords=Senior+Systems+Analyst&location=United+States&f_TPR=r604800",
  "https://www.linkedin.com/jobs/search/?keywords=Senior+Business+Systems+Analyst&location=United+States&f_TPR=r604800",
  "https://www.linkedin.com/jobs/search/?keywords=Business+Analyst&location=United+States&f_TPR=r604800",
  "https://www.linkedin.com/jobs/search/?keywords=Systems+Analyst&location=United+States&f_TPR=r604800",
  "https://www.linkedin.com/jobs/search/?keywords=ServiceNow+Business+Analyst&location=United+States&f_TPR=r604800",
  "https://www.linkedin.com/jobs/search/?keywords=PeopleSoft+Business+Analyst&location=United+States&f_TPR=r604800"
];

const sleep = (ms) =>
  new Promise((r) => setTimeout(r, ms));

async function getLinkedInJobs() {
  console.log("Starting LinkedIn scrape...");

  const res = await fetch(
    "https://api.apify.com/v2/acts/curious_coder~linkedin-jobs-scraper/runs?token=" +
      APIFY_TOKEN,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        urls: LINKEDIN_SEARCHES,
        count: 50,
        scrapeCompany: true,
      }),
    }
  );

  const data = await res.json();

  if (!data.data) {
    throw new Error(
      "Apify LinkedIn failed: " +
        JSON.stringify(data)
    );
  }

  const datasetId =
    data.data.defaultDatasetId;

  await sleep(120000);

  const items = await fetch(
    "https://api.apify.com/v2/datasets/" +
      datasetId +
      "/items?token=" +
      APIFY_TOKEN +
      "&limit=50"
  ).then((r) => r.json());

  return items.map((job) => ({
    ...job,
    source: "linkedin",
  }));
}

module.exports = {
  getLinkedInJobs,
};
