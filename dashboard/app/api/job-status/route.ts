import { NextResponse } from "next/server";
import { updateJobStatus } from "@/lib/mutations";
import type { JobStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  let body: { fingerprint?: string; status?: JobStatus };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const { fingerprint, status } = body;
  if (!fingerprint || !status) {
    return NextResponse.json(
      { error: "fingerprint and status are required" },
      { status: 400 }
    );
  }

  const result = updateJobStatus(fingerprint, status);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, fingerprint, status });
}
