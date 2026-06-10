import path from "path";

// The dashboard lives at <pipeline-repo>/dashboard, and reads the pipeline
// output from <pipeline-repo>/output. Allow override via env for flexibility.
export const REPO_ROOT = process.env.PIPELINE_REPO_ROOT
  ? path.resolve(process.env.PIPELINE_REPO_ROOT)
  : path.resolve(process.cwd(), "..");

export const OUTPUT_DIR = process.env.PIPELINE_OUTPUT_DIR
  ? path.resolve(process.env.PIPELINE_OUTPUT_DIR)
  : path.join(REPO_ROOT, "output");

export const JOBS_DB_FILE = path.join(OUTPUT_DIR, "jobs-db.json");
export const TODAY_FILE = path.join(OUTPUT_DIR, "today.json");
export const METRICS_FILE = path.join(OUTPUT_DIR, "pipeline-metrics.json");
export const RESULTS_FILE = path.join(OUTPUT_DIR, "pipeline-results.json");
export const APPLICATIONS_DIR = path.join(OUTPUT_DIR, "applications");
export const ACTIVITY_LOG_FILE = path.join(OUTPUT_DIR, "activity-log.json");

// Resolve a pipeline-relative path (e.g. "output/applications/foo/x.md")
// to an absolute path, guarding against traversal outside the output dir.
export function resolveOutputPath(relativePath: string): string | null {
  const trimmed = (relativePath || "").replace(/^[./]+/, "");
  // Paths in today.json are stored relative to the repo root (output/...).
  const candidate = path.resolve(REPO_ROOT, trimmed);
  if (
    candidate === OUTPUT_DIR ||
    candidate.startsWith(OUTPUT_DIR + path.sep)
  ) {
    return candidate;
  }
  return null;
}
