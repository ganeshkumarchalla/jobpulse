import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { LINKEDIN_MAX_CHARS } from "@/lib/post-formatter";

interface PublishRequestBody {
  commentary?: string;
  sessionStatus?: "active" | "expiring-soon" | "expired";
  personUrn?: string;
}

interface StoredLinkedInCookie {
  accessToken: string;
  personUrn: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PublishRequestBody;
    const commentary = body.commentary?.trim() ?? "";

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

    // Check for a real LinkedIn OAuth cookie first
    const cookieStore = await cookies();
    const rawCookie = cookieStore.get("jobpulse_li_session")?.value;

    if (rawCookie) {
      const stored = JSON.parse(rawCookie) as StoredLinkedInCookie;
      const liRes = await fetch("https://api.linkedin.com/v2/ugcPosts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stored.accessToken}`,
          "Content-Type": "application/json",
          "X-Restli-Protocol-Version": "2.0.0",
        },
        body: JSON.stringify({
          author: stored.personUrn,
          lifecycleState: "PUBLISHED",
          specificContent: {
            "com.linkedin.ugc.ShareContent": {
              shareCommentary: {
                text: commentary,
              },
              shareMediaCategory: "NONE",
            },
          },
          visibility: {
            "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
          },
        }),
      });

      if (!liRes.ok) {
        const errText = await liRes.text();
        return NextResponse.json(
          {
            ok: false,
            error: `LinkedIn API error (${liRes.status}): ${errText.slice(0, 180)}`,
          },
          { status: liRes.status }
        );
      }

      const postId = liRes.headers.get("x-restli-id") || `urn:li:share:${Date.now()}`;
      return NextResponse.json({
        ok: true,
        mode: "real-linkedin",
        shareUrn: postId,
        linkedInUrl: `https://www.linkedin.com/feed/update/${postId}`,
        charCount: commentary.length,
        publishedAt: new Date().toISOString(),
      });
    }

    // Fallback: Demo mode simulation
    if (body.sessionStatus === "expired") {
      return NextResponse.json(
        {
          ok: false,
          error: "LinkedIn OAuth access token expired (401). Reconnect required.",
        },
        { status: 401 }
      );
    }

    const shareId = Math.floor(729000000 + Math.random() * 999999);
    return NextResponse.json({
      ok: true,
      mode: "demo",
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
