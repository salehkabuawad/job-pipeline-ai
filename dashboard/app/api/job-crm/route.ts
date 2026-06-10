import { NextResponse } from "next/server";
import { updateJobCrm } from "@/lib/mutations";
import type { JobCrmFields } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  let body: { fingerprint?: string } & Partial<JobCrmFields>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const { fingerprint, ...fields } = body;
  if (!fingerprint) {
    return NextResponse.json(
      { error: "fingerprint is required" },
      { status: 400 }
    );
  }

  const result = updateJobCrm(fingerprint, fields);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, fingerprint });
}
