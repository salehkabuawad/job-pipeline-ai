import fs from "fs";
import path from "path";
import { OUTPUT_DIR, TODAY_FILE } from "./paths";
import {
  matchKey,
  readJobRecords,
  readQueue,
  readResults
} from "./data";
import type { QueueItem } from "./types";

export function safeName(name: string): string {
  return (name || "unknown")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-")
    .replace(/-+/g, "-");
}

function posixJoin(...parts: string[]) {
  return path.posix.join(...parts);
}

export function buildQueueItem(
  job: { score: number; title: string; company: string; link?: string }
): QueueItem {
  const folder = posixJoin(
    "output",
    "applications",
    safeName(job.company)
  );
  return {
    score: job.score,
    title: job.title,
    company: job.company,
    link: job.link || "#",
    applicationFolder: folder,
    resumePath: posixJoin(folder, "tailored-resume.md"),
    coverLetterPath: posixJoin(folder, "cover-letter.txt")
  };
}

function linkIndex(): Map<string, string> {
  const results = readResults() as {
    title?: string;
    company?: string;
    link?: string;
  }[];
  const map = new Map<string, string>();
  for (const r of results) {
    if (!r.title || !r.company || !r.link) continue;
    map.set(matchKey(r.title, r.company), r.link);
  }
  return map;
}

function renderMarkdown(queue: QueueItem[]): string {
  let md = "# Today's Applications\n\n";
  for (const item of queue) {
    md += `## ${item.score}% - ${item.title} @ ${item.company}\n\n`;
    md += `Apply:\n${item.link}\n\n`;
    md += `Resume:\n${item.resumePath}\n\n`;
    md += `Cover Letter:\n${item.coverLetterPath}\n\n`;
    md += `---\n\n`;
  }
  return md;
}

const DONE_STATUSES = new Set(["applied", "rejected", "offer"]);

export function buildNextQueue(count = 10): {
  ok: boolean;
  error?: string;
  queue?: QueueItem[];
  written?: number;
} {
  const records = readJobRecords();
  const currentKeys = new Set(
    readQueue().map((q) => matchKey(q.title, q.company))
  );
  const links = linkIndex();

  const candidates = records.filter((r) => {
    if (DONE_STATUSES.has(r.status)) return false;
    if (!r.include && r.score < 75) return false;
    return !currentKeys.has(matchKey(r.title, r.company));
  });

  if (candidates.length === 0) {
    return { ok: false, error: "No more eligible jobs for the next queue" };
  }

  const queue = candidates.slice(0, count).map((r) =>
    buildQueueItem({
      score: r.score,
      title: r.title,
      company: r.company,
      link: links.get(matchKey(r.title, r.company))
    })
  );

  const mdFile = path.join(OUTPUT_DIR, "today.md");
  const jsonFile = TODAY_FILE;

  fs.writeFileSync(jsonFile, JSON.stringify(queue, null, 2));
  fs.writeFileSync(mdFile, renderMarkdown(queue));

  return { ok: true, queue, written: queue.length };
}
