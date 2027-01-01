import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { LINKEDIN_MAX_CHARS } from "@/lib/post-formatter";
import {
  assertSameOrigin,
  decryptToken,
  getLinkedInSessionFromSupabase,
  recordPublishLogInSupabase,
  verifySessionCookie,
} from "@/lib/supabase-sessions";

interface PublishRequestBody {
  commentary?: string;
  jobsCount?: number;
}

export async function POST(request: Request) {
  try {
    if (!assertSameOrigin(request)) {
      return NextResponse.json(
        { ok: false, error: "Forbidden origin." },
        { status: 403 }
      );
    }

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

    const cookieStore = await cookies();
    const rawCookie = cookieStore.get("jobpulse_li_session")?.value;
    if (!rawCookie) {
      return NextResponse.json(
        { ok: false, error: "Sign in with LinkedIn first." },
        { status: 401 }
      );
    }

    const parsed = verifySessionCookie<{
      personUrn?: string;
      accessToken?: string;
      encryptedAccessToken?: string;
      expiresAt?: string;
    }>(rawCookie);
    if (!parsed) {
      return NextResponse.json(
        { ok: false, error: "Invalid or expired session." },
        { status: 401 }
      );
    }

    let accessToken = parsed.encryptedAccessToken
      ? decryptToken(parsed.encryptedAccessToken) || ""
      : parsed.accessToken || "";
    const personUrn = parsed.personUrn || "";
    let expiresAt = parsed.expiresAt || "";

    if (!accessToken && personUrn) {
      const dbRow = await getLinkedInSessionFromSupabase(personUrn);
      accessToken = dbRow?.accessToken || "";
      expiresAt = dbRow?.expires_at || "";
    }

    const expiresMs = expiresAt ? new Date(expiresAt).getTime() : NaN;
    if (!accessToken || !personUrn || (!Number.isNaN(expiresMs) && Date.now() > expiresMs)) {
      return NextResponse.json(
        { ok: false, error: "LinkedIn session expired. Please reconnect." },
        { status: 401 }
      );
    }

    const liRes = await fetch("https://api.linkedin.com/v2/ugcPosts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify({
        author: personUrn,
        lifecycleState: "PUBLISHED",
        specificContent: {
          "com.linkedin.ugc.ShareContent": {
            shareCommentary: { text: commentary },
            shareMediaCategory: "NONE",
          },
        },
        visibility: {
          "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
        },
      }),
    });

    if (!liRes.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: `LinkedIn publish failed (HTTP ${liRes.status}). Please reconnect your session if expired.`,
        },
        { status: liRes.status }
      );
    }

    const postId =
      liRes.headers.get("x-restli-id") || `urn:li:share:${Date.now()}`;
    const linkedInUrl = `https://www.linkedin.com/feed/update/${postId}`;

    await recordPublishLogInSupabase({
      id: `log_${Date.now()}`,
      personUrn,
      status: "Published",
      jobsCount: body.jobsCount || 5,
      commentary,
      linkedInUrl,
    });

    return NextResponse.json({
      ok: true,
      mode: "real-linkedin",
      shareUrn: postId,
      linkedInUrl,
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
