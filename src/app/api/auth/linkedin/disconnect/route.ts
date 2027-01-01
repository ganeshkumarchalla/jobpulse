import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  assertSameOrigin,
  deleteLinkedInSessionFromSupabase,
  verifySessionCookie,
} from "@/lib/supabase-sessions";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: "Forbidden origin." },
      { status: 403 }
    );
  }

  const cookieStore = await cookies();
  const raw = cookieStore.get("jobpulse_li_session")?.value;

  const parsed = verifySessionCookie<{ personUrn?: string }>(raw);
  if (parsed?.personUrn) {
    await deleteLinkedInSessionFromSupabase(parsed.personUrn);
  }

  cookieStore.delete("jobpulse_li_session");
  return NextResponse.json({ ok: true });
}
