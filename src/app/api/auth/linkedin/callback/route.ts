import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  encryptToken,
  signSessionCookie,
  upsertLinkedInSession,
} from "@/lib/supabase-sessions";

interface LinkedInTokenResponse {
  access_token: string;
  expires_in: number;
}

interface LinkedInUserInfo {
  sub: string;
  name?: string;
  picture?: string;
  email?: string;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = process.env.NEXT_PUBLIC_APP_URL || url.origin;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      `${origin}/settings?oauth_error=${encodeURIComponent(error)}`
    );
  }

  const cookieStore = await cookies();
  const storedState = cookieStore.get("jobpulse_oauth_state")?.value;
  cookieStore.delete("jobpulse_oauth_state");

  if (!code || !state || !storedState || state !== storedState) {
    return NextResponse.redirect(`${origin}/settings?oauth_error=invalid_state`);
  }

  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
  const redirectUri = `${origin}/api/auth/linkedin/callback`;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      `${origin}/settings?oauth_error=missing_credentials`
    );
  }

  try {
    const tokenRes = await fetch(
      "https://www.linkedin.com/oauth/v2/accessToken",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: redirectUri,
          client_id: clientId,
          client_secret: clientSecret,
        }),
      }
    );

    if (!tokenRes.ok) {
      return NextResponse.redirect(
        `${origin}/settings?oauth_error=token_exchange_failed`
      );
    }

    const tokenData = (await tokenRes.json()) as LinkedInTokenResponse;

    const profileRes = await fetch("https://api.linkedin.com/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!profileRes.ok) {
      return NextResponse.redirect(
        `${origin}/settings?oauth_error=profile_fetch_failed`
      );
    }

    const profile = (await profileRes.json()) as LinkedInUserInfo;
    const expiresInSeconds = tokenData.expires_in || 60 * 24 * 60 * 60;
    const expiresAt = new Date(
      Date.now() + expiresInSeconds * 1000
    ).toISOString();
    const personUrn = `urn:li:person:${profile.sub}`;
    const displayName = profile.name || "LinkedIn Member";
    const username =
      displayName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "member";

    // Store encrypted 60-day OAuth token securely in Supabase
    const savedInSupabase = await upsertLinkedInSession({
      personUrn,
      username,
      name: displayName,
      email: profile.email,
      avatarUrl: profile.picture,
      accessToken: tokenData.access_token,
      expiresAt,
    });

    // Store lightweight session pointer (plus encrypted fallback token only if Supabase isn't configured yet)
    const cookiePayload = savedInSupabase
      ? { personUrn, storedInSupabase: true }
      : {
          isRealOAuth: true,
          encryptedAccessToken: encryptToken(tokenData.access_token),
          sub: profile.sub,
          personUrn,
          name: displayName,
          email: profile.email || "",
          avatarUrl: profile.picture || "",
          connectedAt: new Date().toISOString(),
          expiresAt,
        };

    cookieStore.set("jobpulse_li_session", signSessionCookie(cookiePayload), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: expiresInSeconds,
    });

    return NextResponse.redirect(`${origin}/dashboard?connected=linkedin`);
  } catch {
    return NextResponse.redirect(
      `${origin}/settings?oauth_error=unexpected_error`
    );
  }
}
