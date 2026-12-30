import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { updateAutopilotInSupabase } from "@/lib/supabase-sessions";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get("jobpulse_li_session")?.value;
    if (!raw) {
      return NextResponse.json({ ok: false, error: "Not authenticated" }, { status: 401 });
    }
    const parsed = JSON.parse(raw) as { personUrn?: string };
    if (!parsed.personUrn) {
      return NextResponse.json({ ok: false, error: "Missing personUrn" }, { status: 400 });
    }

    const body = (await request.json()) as {
      autopilotEnabled?: boolean;
      postTime?: string;
    };

    const updated = await updateAutopilotInSupabase({
      personUrn: parsed.personUrn,
      autopilotEnabled: Boolean(body.autopilotEnabled),
      postTime: body.postTime || "08:00",
    });

    return NextResponse.json({ ok: true, persistedInSupabase: updated });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
}
