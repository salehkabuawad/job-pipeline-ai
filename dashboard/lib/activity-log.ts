import fs from "fs";
import { ACTIVITY_LOG_FILE } from "./paths";

export interface ActivityEvent {
  id: string;
  timestamp: string;
  fingerprint: string;
  type: "status-change" | "crm-update" | "note";
  title: string;
  company: string;
  message: string;
  metadata?: Record<string, unknown>;
}

function readLog(): ActivityEvent[] {
  try {
    const data = JSON.parse(fs.readFileSync(ACTIVITY_LOG_FILE, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function appendActivity(
  event: Omit<ActivityEvent, "id" | "timestamp">
): ActivityEvent {
  const record: ActivityEvent = {
    ...event,
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    timestamp: new Date().toISOString()
  };

  const log = readLog();
  log.push(record);

  fs.mkdirSync(ACTIVITY_LOG_FILE.replace(/[/\\][^/\\]+$/, ""), {
    recursive: true
  });
  const tmp = ACTIVITY_LOG_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(log, null, 2));
  fs.renameSync(tmp, ACTIVITY_LOG_FILE);

  return record;
}

export function readActivityLog(limit?: number): ActivityEvent[] {
  const log = readLog();
  const sorted = [...log].sort(
    (a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  return limit ? sorted.slice(0, limit) : sorted;
}

export function readActivityForJob(fingerprint: string): ActivityEvent[] {
  return readActivityLog().filter((e) => e.fingerprint === fingerprint);
}
