import { NextResponse } from "next/server";
import { readQueue } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ queue: readQueue() });
}
