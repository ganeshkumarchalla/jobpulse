import crypto from "crypto";

const SUPABASE_URL = process.env.SUPABASE_URL || "https://yxelmlwtggjgbvjpkmrx.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

function getEncryptionKey(): Buffer {
  const secret =
    process.env.SESSION_ENCRYPTION_SECRET || process.env.LINKEDIN_CLIENT_SECRET;
  if (!secret) {
    throw new Error("SESSION_ENCRYPTION_SECRET is not configured.");
  }
  return crypto.createHash("sha256").update(secret).digest();
}

export function signSessionCookie(payload: object): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getEncryptionKey())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionCookie<T>(raw?: string): T | null {
  if (!raw) return null;
  try {
    const [data, sig] = raw.split(".");
    if (!data || !sig) return null;
    const expected = crypto
      .createHmac("sha256", getEncryptionKey())
      .update(data)
      .digest();
    const actual = Buffer.from(sig, "base64url");
    if (
      expected.length !== actual.length ||
      !crypto.timingSafeEqual(expected, actual)
    ) {
      return null;
    }
    return JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function encryptToken(plainText: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64")}.${tag.toString("base64")}.${encrypted.toString(
    "base64"
  )}`;
}

export function decryptToken(payload: string): string | null {
  try {
    const [ivB64, tagB64, encB64] = payload.split(".");
    if (!ivB64 || !tagB64 || !encB64) return null;
    const key = getEncryptionKey();
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      key,
      Buffer.from(ivB64, "base64")
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(encB64, "base64")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

export interface SupabaseLinkedInSessionRow {
  person_urn: string;
  username: string;
  name: string;
  email: string | null;
  avatar_url: string | null;
  encrypted_access_token: string;
  autopilot_enabled: boolean;
  post_time: string;
  connected_at: string;
  expires_at: string;
  updated_at: string;
}

function getHeaders() {
  return {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
}

export function assertSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function timingSafeBearerMatch(
  authHeader: string | null,
  expectedSecret: string | undefined
): boolean {
  if (!authHeader || !expectedSecret) return false;
  const bufA = Buffer.from(authHeader, "utf8");
  const bufB = Buffer.from(`Bearer ${expectedSecret}`, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
}

export async function upsertLinkedInSession(input: {
  personUrn: string;
  username: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  accessToken: string;
  expiresAt: string;
}): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;

  const existing = await getLinkedInSessionFromSupabase(input.personUrn);

  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/jobpulse_linkedin_sessions?on_conflict=person_urn`,
    {
      method: "POST",
      headers: {
        ...getHeaders(),
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({
        person_urn: input.personUrn,
        username: input.username,
        name: input.name,
        email: input.email || null,
        avatar_url: input.avatarUrl || null,
        encrypted_access_token: encryptToken(input.accessToken),
        autopilot_enabled: existing ? existing.autopilot_enabled : true,
        post_time: existing?.post_time || "08:00",
        expires_at: input.expiresAt,
        revoked_at: null,
        updated_at: new Date().toISOString(),
      }),
    }
  );
  return res.ok;
}

export async function getLinkedInSessionFromSupabase(
  personUrn: string
): Promise<(SupabaseLinkedInSessionRow & { accessToken: string | null }) | null> {
  if (!isSupabaseConfigured() || !personUrn) return null;

  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/jobpulse_linkedin_sessions?person_urn=eq.${encodeURIComponent(
      personUrn
    )}&limit=1`,
    { headers: getHeaders(), cache: "no-store" }
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as SupabaseLinkedInSessionRow[];
  if (!Array.isArray(rows) || rows.length === 0) return null;

  const row = rows[0];
  return {
    ...row,
    accessToken: decryptToken(row.encrypted_access_token),
  };
}

export async function deleteLinkedInSessionFromSupabase(
  personUrn: string
): Promise<void> {
  if (!isSupabaseConfigured() || !personUrn) return;
  // Soft-revoke only: clear token & disable autopilot while preserving session & publish history forever
  await fetch(
    `${SUPABASE_URL}/rest/v1/jobpulse_linkedin_sessions?person_urn=eq.${encodeURIComponent(
      personUrn
    )}`,
    {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({
        encrypted_access_token: "",
        autopilot_enabled: false,
        revoked_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }),
    }
  ).catch(() => null);
}

export async function listActiveAutopilotSessions(): Promise<
  (SupabaseLinkedInSessionRow & { accessToken: string })[]
> {
  if (!isSupabaseConfigured()) return [];

  const nowIso = new Date().toISOString();
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/jobpulse_linkedin_sessions?autopilot_enabled=eq.true&expires_at=gt.${encodeURIComponent(
      nowIso
    )}`,
    { headers: getHeaders(), cache: "no-store" }
  );
  if (!res.ok) return [];
  const rows = (await res.json()) as SupabaseLinkedInSessionRow[];
  if (!Array.isArray(rows)) return [];

  return rows
    .map((r) => ({
      ...r,
      accessToken: decryptToken(r.encrypted_access_token) || "",
    }))
    .filter((r) => Boolean(r.accessToken));
}

export async function recordPublishLogInSupabase(input: {
  id: string;
  personUrn: string;
  status: string;
  jobsCount: number;
  commentary: string;
  linkedInUrl?: string;
}): Promise<void> {
  if (!isSupabaseConfigured()) return;
  await fetch(`${SUPABASE_URL}/rest/v1/jobpulse_publish_logs`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      id: input.id,
      person_urn: input.personUrn,
      status: input.status,
      jobs_count: input.jobsCount,
      commentary: input.commentary,
      linkedin_url: input.linkedInUrl || null,
    }),
  }).catch(() => null);
}

export interface SupabasePublishLogRow {
  id: string;
  person_urn: string;
  published_at: string;
  status: string;
  jobs_count: number;
  commentary: string;
  linkedin_url: string | null;
}

export async function getPublishLogsFromSupabase(
  personUrn: string
): Promise<SupabasePublishLogRow[]> {
  if (!isSupabaseConfigured() || !personUrn) return [];
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/jobpulse_publish_logs?person_urn=eq.${encodeURIComponent(
      personUrn
    )}&order=published_at.desc&limit=30`,
    { headers: getHeaders(), cache: "no-store" }
  );
  if (!res.ok) return [];
  const rows = (await res.json()) as SupabasePublishLogRow[];
  return Array.isArray(rows) ? rows : [];
}

export async function hasPublishedTodayInSupabase(
  personUrn: string,
  istDayStartUtcIso: string
): Promise<boolean> {
  if (!isSupabaseConfigured() || !personUrn) return false;
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/jobpulse_publish_logs?person_urn=eq.${encodeURIComponent(
      personUrn
    )}&status=eq.Published&published_at=gte.${encodeURIComponent(
      istDayStartUtcIso
    )}&select=id&limit=1`,
    { headers: getHeaders(), cache: "no-store" }
  );
  if (!res.ok) return false;
  const rows = (await res.json()) as unknown[];
  return Array.isArray(rows) && rows.length > 0;
}

export async function updateAutopilotInSupabase(input: {
  personUrn: string;
  autopilotEnabled: boolean;
  postTime: string;
}): Promise<boolean> {
  if (!isSupabaseConfigured() || !input.personUrn) return false;
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/jobpulse_linkedin_sessions?person_urn=eq.${encodeURIComponent(
      input.personUrn
    )}`,
    {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({
        autopilot_enabled: input.autopilotEnabled,
        post_time: input.postTime,
        updated_at: new Date().toISOString(),
      }),
    }
  );
  return res.ok;
}
