const fs = require("fs");
const path = require("path");

const {
  Document,
  Packer,
  Paragraph
} = require("docx");

async function generateResumeDocx(
  markdownFile
) {
  const text = fs.readFileSync(
    markdownFile,
    "utf8"
  );

  const doc = new Document({
    sections: [
      {
        children: text
          .split("\n")
          .map(
            line =>
              new Paragraph({
                text: line
              })
          )
      }
    ]
  });

  const buffer =
    await Packer.toBuffer(doc);

  const outputFile =
    markdownFile.replace(
      ".md",
      ".docx"
    );

  fs.writeFileSync(
    outputFile,
    buffer
  );

  return outputFile;
}

module.exports = {
  generateResumeDocx
};
