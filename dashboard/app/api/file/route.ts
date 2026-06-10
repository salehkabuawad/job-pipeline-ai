import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { resolveOutputPath } from "@/lib/paths";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  ".md": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rel = searchParams.get("path");
  if (!rel) {
    return NextResponse.json(
      { error: "path query param required" },
      { status: 400 }
    );
  }

  const abs = resolveOutputPath(rel);
  if (!abs) {
    return NextResponse.json(
      { error: "Path is outside the output directory" },
      { status: 403 }
    );
  }
  if (!fs.existsSync(abs)) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const ext = path.extname(abs).toLowerCase();
  const contentType = TYPES[ext] || "application/octet-stream";
  const data = fs.readFileSync(abs);
  const isDownload = ext === ".docx";

  return new NextResponse(data, {
    headers: {
      "content-type": contentType,
      "content-disposition":
        (isDownload ? "attachment" : "inline") +
        '; filename="' +
        path.basename(abs) +
        '"'
    }
  });
}
