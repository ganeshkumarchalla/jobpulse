import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  updateAutopilotInSupabase,
  verifySessionCookie,
} from "@/lib/supabase-sessions";

const ALLOWED_POST_TIMES = new Set(["08:00", "10:30", "13:15", "18:30"]);

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get("jobpulse_li_session")?.value;
    const parsed = verifySessionCookie<{ personUrn?: string }>(raw);
    if (!parsed?.personUrn) {
      return NextResponse.json(
        { ok: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      autopilotEnabled?: boolean;
      postTime?: string;
    };

    const postTime =
      body.postTime && ALLOWED_POST_TIMES.has(body.postTime)
        ? body.postTime
        : "08:00";

    const updated = await updateAutopilotInSupabase({
      personUrn: parsed.personUrn,
      autopilotEnabled: Boolean(body.autopilotEnabled),
      postTime,
    });

    return NextResponse.json({ ok: true, persistedInSupabase: updated });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request" },
      { status: 400 }
    );
  }
}
