import { NextResponse } from "next/server";
import { readActivityLog } from "@/lib/activity-log";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const limit = Number(searchParams.get("limit")) || undefined;
  const fingerprint = searchParams.get("fingerprint");

  let events = readActivityLog(limit);
  if (fingerprint) {
    events = events.filter((e) => e.fingerprint === fingerprint);
  }

  return NextResponse.json({ events });
}
