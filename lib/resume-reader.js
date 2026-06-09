const fs = require("fs");
const mammoth = require("mammoth");

async function extractResume(path) {
  const result = await mammoth.extractRawText({
    path
  });

  return result.value;
}

function loadTextFile(path) {
  return fs.readFileSync(path, "utf8");
}

module.exports = {
  extractResume,
  loadTextFile
};
