const mammoth = require("mammoth");

async function extractResume(path) {
    try {
        const result = await mammoth.extractRawText({
            path: path
        });

        return result.value;
    } catch (error) {
        console.error("Error reading resume:", error);
        process.exit(1);
    }
}

async function main() {
    const resumeText = await extractResume(
        "assets/Saleh_Abuawad_June_2026_Resume.docx"
    );

    console.log("\n===== RESUME TEXT =====\n");
    console.log(resumeText);
}

main();
