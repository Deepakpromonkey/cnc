import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { liveStamp } from "@/lib/live";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

/** Live-page poll: a tiny stamp that changes whenever anyone saves something. Signed-in only. */
export async function GET() {
  if (!(await currentUser())) return NextResponse.json({ ok: false }, { status: 401, headers: noStore });
  return NextResponse.json({ v: liveStamp() }, { headers: noStore });
}
