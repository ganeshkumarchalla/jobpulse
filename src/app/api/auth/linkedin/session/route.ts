import { NextResponse } from "next/server";
import { cookies } from "next/headers";

interface StoredLinkedInCookie {
  isRealOAuth: boolean;
  accessToken: string;
  sub: string;
  personUrn: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  connectedAt: string;
  expiresAt: string;
}

export async function GET() {
  const oauthConfigured = Boolean(
    process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET
  );

  const cookieStore = await cookies();
  const raw = cookieStore.get("jobpulse_li_session")?.value;

  if (!raw) {
    return NextResponse.json({
      authenticated: false,
      oauthConfigured,
    });
  }

  try {
    const parsed = JSON.parse(raw) as StoredLinkedInCookie;
    const msLeft = new Date(parsed.expiresAt).getTime() - Date.now();
    const daysRemaining = Math.max(0, Math.ceil(msLeft / (1000 * 60 * 60 * 24)));

    return NextResponse.json({
      authenticated: daysRemaining > 0,
      oauthConfigured,
      session: {
        isRealOAuth: true,
        personUrn: parsed.personUrn,
        name: parsed.name,
        email: parsed.email,
        avatarUrl: parsed.avatarUrl || "",
        connectedAt: parsed.connectedAt,
        expiresAt: parsed.expiresAt,
        daysRemaining,
        totalDays: 60,
        status: daysRemaining > 0 ? "active" : "expired",
      },
    });
  } catch {
    return NextResponse.json({
      authenticated: false,
      oauthConfigured,
    });
  }
}
