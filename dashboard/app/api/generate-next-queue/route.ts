import { NextResponse } from "next/server";
import { buildNextQueue } from "@/lib/queue-builder";

export const dynamic = "force-dynamic";

export async function POST() {
  const result = buildNextQueue(10);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({
    ok: true,
    written: result.written,
    queue: result.queue
  });
}
