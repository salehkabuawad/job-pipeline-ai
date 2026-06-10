import { NextResponse } from "next/server";
import { readMetrics } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ metrics: readMetrics() });
}
