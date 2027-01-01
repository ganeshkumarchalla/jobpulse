import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  assertSameOrigin,
  updateAutopilotInSupabase,
  verifySessionCookie,
} from "@/lib/supabase-sessions";

const VALID_HHMM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function POST(request: Request) {
  try {
    if (!assertSameOrigin(request)) {
      return NextResponse.json(
        { ok: false, error: "Forbidden origin." },
        { status: 403 }
      );
    }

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
      typeof body.postTime === "string" && VALID_HHMM_RE.test(body.postTime)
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
