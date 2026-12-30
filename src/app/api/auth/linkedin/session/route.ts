import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getLinkedInSessionFromSupabase } from "@/lib/supabase-sessions";

interface StoredCookie {
  personUrn?: string;
  storedInSupabase?: boolean;
  name?: string;
  email?: string;
  avatarUrl?: string;
  connectedAt?: string;
  expiresAt?: string;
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
    const parsed = JSON.parse(raw) as StoredCookie;

    if (parsed.personUrn) {
      const dbRow = await getLinkedInSessionFromSupabase(parsed.personUrn);
      if (dbRow && dbRow.accessToken) {
        const msLeft = new Date(dbRow.expires_at).getTime() - Date.now();
        const daysRemaining = Math.max(
          0,
          Math.ceil(msLeft / (1000 * 60 * 60 * 24))
        );
        return NextResponse.json({
          authenticated: daysRemaining > 0,
          oauthConfigured,
          storage: "supabase-encrypted",
          session: {
            isRealOAuth: true,
            username: dbRow.username,
            personUrn: dbRow.person_urn,
            name: dbRow.name,
            headline: dbRow.email
              ? `LinkedIn Member • ${dbRow.email}`
              : "Connected LinkedIn Account",
            email: dbRow.email || "",
            avatarUrl: dbRow.avatar_url || "",
            connectedAt: dbRow.connected_at,
            expiresAt: dbRow.expires_at,
            daysRemaining,
            totalDays: 60,
            status: daysRemaining > 0 ? "active" : "expired",
          },
        });
      }
    }

    if (parsed.expiresAt && parsed.name && parsed.personUrn) {
      const msLeft = new Date(parsed.expiresAt).getTime() - Date.now();
      const daysRemaining = Math.max(
        0,
        Math.ceil(msLeft / (1000 * 60 * 60 * 24))
      );
      return NextResponse.json({
        authenticated: daysRemaining > 0,
        oauthConfigured,
        storage: "cookie",
        session: {
          isRealOAuth: true,
          username:
            parsed.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "") || "member",
          personUrn: parsed.personUrn,
          name: parsed.name,
          headline: parsed.email
            ? `LinkedIn Member • ${parsed.email}`
            : "Connected LinkedIn Account",
          email: parsed.email || "",
          avatarUrl: parsed.avatarUrl || "",
          connectedAt: parsed.connectedAt || "",
          expiresAt: parsed.expiresAt,
          daysRemaining,
          totalDays: 60,
          status: daysRemaining > 0 ? "active" : "expired",
        },
      });
    }

    return NextResponse.json({ authenticated: false, oauthConfigured });
  } catch {
    return NextResponse.json({ authenticated: false, oauthConfigured });
  }
}
