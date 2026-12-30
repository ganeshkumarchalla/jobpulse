import { NextResponse } from "next/server";
import { LINKEDIN_MAX_CHARS } from "@/lib/post-formatter";

interface PublishRequestBody {
  commentary?: string;
  sessionStatus?: "active" | "expiring-soon" | "expired";
  personUrn?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PublishRequestBody;
    const commentary = body.commentary?.trim() ?? "";

    if (body.sessionStatus === "expired") {
      return NextResponse.json(
        {
          ok: false,
          error: "LinkedIn OAuth access token expired (401). Reconnect required.",
        },
        { status: 401 }
      );
    }

    if (!commentary) {
      return NextResponse.json(
        { ok: false, error: "Post commentary cannot be empty." },
        { status: 400 }
      );
    }

    if (commentary.length > LINKEDIN_MAX_CHARS) {
      return NextResponse.json(
        {
          ok: false,
          error: `Post exceeds LinkedIn's ${LINKEDIN_MAX_CHARS}-character limit (${commentary.length} chars).`,
        },
        { status: 400 }
      );
    }

    const shareId = Math.floor(729000000 + Math.random() * 999999);
    return NextResponse.json({
      ok: true,
      shareUrn: `urn:li:share:${shareId}`,
      linkedInUrl: `https://www.linkedin.com/feed/update/urn:li:share:${shareId}`,
      charCount: commentary.length,
      publishedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
