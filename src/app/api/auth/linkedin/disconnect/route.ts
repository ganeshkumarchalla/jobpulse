import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { deleteLinkedInSessionFromSupabase } from "@/lib/supabase-sessions";

export async function POST() {
  const cookieStore = await cookies();
  const raw = cookieStore.get("jobpulse_li_session")?.value;

  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { personUrn?: string };
      if (parsed.personUrn) {
        await deleteLinkedInSessionFromSupabase(parsed.personUrn);
      }
    } catch {
      // ignore parse error
    }
  }

  cookieStore.delete("jobpulse_li_session");
  return NextResponse.json({ ok: true });
}
