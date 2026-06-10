const fs = require("fs");

function loadCache(file) {
  try {
    return JSON.parse(
      fs.readFileSync(file, "utf8")
    );
  } catch {
    return {};
  }
}

function saveCache(file, cache) {
  fs.writeFileSync(
    file,
    JSON.stringify(cache, null, 2)
  );
}

module.exports = {
  loadCache,
  saveCache
};

