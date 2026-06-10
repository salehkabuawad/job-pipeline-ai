const USAJOBS_API_KEY = process.env.USAJOBS_API_KEY;
const USER_AGENT = process.env.USAJOBS_USER_AGENT;

async function getUSAJobs() {
  if (!USAJOBS_API_KEY || !USER_AGENT) {
    console.log("USAJobs credentials not configured");
    return [];
  }

  console.log("Searching USAJobs...");

  const url =
    "https://data.usajobs.gov/api/search" +
    "?Keyword=Systems%20Analyst" +
    "&PositionScheduleTypeCode=1" +
    "&ResultsPerPage=25";

  const res = await fetch(url, {
    headers: {
      "Host": "data.usajobs.gov",
      "User-Agent": USER_AGENT,
      "Authorization-Key": USAJOBS_API_KEY
    }
  });

  const data = await res.json();

  const items =
    data.SearchResult?.SearchResultItems || [];

  return items.map(item => {
    const job =
      item.MatchedObjectDescriptor;

    return {
      id: job.PositionID,
      title: job.PositionTitle,
      companyName: job.OrganizationName,
      location:
        job.PositionLocationDisplay,
      descriptionText:
        job.UserArea?.Details?.JobSummary ||
        "",
      link: job.PositionURI,
      source: "usajobs"
    };
  });
}

module.exports = {
  getUSAJobs
};
