const fs = require("fs");

function loadJson(file, defaultValue = []) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return defaultValue;
  }
}

function saveJson(file, data) {
  fs.writeFileSync(
    file,
    JSON.stringify(data, null, 2)
  );
}

function loadSeen(file) {
  return loadJson(file, []);
}

function saveSeen(file, ids) {
  saveJson(file, ids.slice(-1000));
}

function loadResults(file) {
  return loadJson(file, []);
}

function saveResults(file, jobs) {
  saveJson(file, jobs);
  console.log(
    "Saved " +
    jobs.length +
    " jobs to " +
    file
  );
}

module.exports = {
  loadSeen,
  saveSeen,
  loadResults,
  saveResults,
  saveJson
};
