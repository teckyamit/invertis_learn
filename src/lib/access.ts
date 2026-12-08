import { createHmac, timingSafeEqual, createHash } from "crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const SESSION_COOKIE = "il_curator";
export const USER_SESSION_COOKIE = "il_session";
export const VISITOR_COOKIE = "il_vid";
export const SESSION_SECONDS = 8 * 60 * 60;
const ADMIN_ROLES = new Set(["SUPER_ADMIN", "DEPARTMENT_ADMIN", "ADMIN", "CURATOR_ADMIN"]);
function secret() {
  const value = process.env.CURATOR_ACCESS_KEY || "";
  return value.length >= 32 ? value : null;
}
function signingSecret() {
  const value = process.env.ANALYTICS_SIGNING_SECRET || process.env.CURATOR_ACCESS_KEY || "";
  return value.length >= 16 ? value : null;
}
export function curatorConfigured() { return !!secret(); }
export function validAccessKey(value: string) {
  const expected = secret();
  return !!expected && timingSafeEqual(createHash("sha256").update(value).digest(), createHash("sha256").update(expected).digest());
}
export function createSession() {
  const key = secret();
  if (!key) throw new Error("Curator access is not configured");
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  return `${expires}.${createHmac("sha256", key).update(expires).digest("hex")}`;
}
export function validSession(token?: string) {
  const key = secret();
  if (!key || !token || !/^\d{13}\.[a-f0-9]{64}$/.test(token)) return false;
  const [expires, signature] = token.split(".");
  const expiry = Number(expires);
  if (expiry <= Date.now() || expiry > Date.now() + SESSION_SECONDS * 1000) return false;
  return timingSafeEqual(Buffer.from(signature, "hex"), createHmac("sha256", key).update(expires).digest());
}
export type AuthSession = {
  authenticated: boolean;
  isAdmin: boolean;
  role: string | null;
  accountKey: string | null;
};

export function createUserSessionToken(userId: string, role: string, ttlSeconds = SESSION_SECONDS): string | null {
  const key = secret();
  if (!key) return null;
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, role, exp: Math.floor(Date.now() / 1000) + ttlSeconds }),
    "utf8"
  ).toString("base64url");
  const sig = createHmac("sha256", key).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function validUserSessionToken(token?: string): { userId: string; role: string } | null {
  const key = secret();
  if (!key || !token) return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!payload || !sig) return null;
  const expected = createHmac("sha256", key).update(payload).digest("base64url");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid?: unknown;
      role?: unknown;
      exp?: unknown;
    };
    if (
      typeof parsed.uid !== "string" ||
      !parsed.uid ||
      typeof parsed.role !== "string" ||
      !parsed.role ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return { userId: parsed.uid, role: parsed.role };
  } catch {
    return null;
  }
}

export async function getAuthSession(request?: NextRequest): Promise<AuthSession> {
  const cookieStore = request ? request.cookies : await cookies();
  const curatorToken = cookieStore.get(SESSION_COOKIE)?.value;
  if (validSession(curatorToken)) {
    return {
      authenticated: true,
      isAdmin: true,
      role: "CURATOR_ADMIN",
      accountKey: "curator:admin",
    };
  }
  const userSession = validUserSessionToken(cookieStore.get(USER_SESSION_COOKIE)?.value);
  if (userSession) {
    return {
      authenticated: true,
      isAdmin: ADMIN_ROLES.has(userSession.role),
      role: userSession.role,
      accountKey: `user:${userSession.userId}`,
    };
  }
  return {
    authenticated: false,
    isAdmin: false,
    role: null,
    accountKey: null,
  };
}

export function hashVisitorToken(rawToken: string): string {
  const key = signingSecret() || "invertis-learn-ephemeral-salt";
  return `guest:${createHmac("sha256", key).update(rawToken).digest("hex").slice(0, 32)}`;
}

export function hashAccountKey(accountKey: string): string {
  const key = signingSecret() || "invertis-learn-ephemeral-salt";
  return `acct:${createHmac("sha256", key).update(accountKey).digest("hex").slice(0, 32)}`;
}

export async function isCurator() {
  return (await getAuthSession()).isAdmin;
}
export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const expected = process.env.APP_ORIGIN || request.nextUrl.origin;
  return origin === expected;
}
export function allowSameOriginAnalytics(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin) {
    return origin === request.nextUrl.origin || (Boolean(process.env.APP_ORIGIN) && origin === process.env.APP_ORIGIN);
  }
  const secFetchSite = request.headers.get("sec-fetch-site");
  return secFetchSite !== "cross-site";
}

// Process-wide bounded limiter. Deploy a single Node instance or enforce distributed limits at the proxy.
const buckets = new Map<string, { count: number; reset: number }>();
export function allowAttempt(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now >= bucket.reset) { buckets.set(key, { count: 1, reset: now + windowMs }); return true; }
  if (bucket.count >= limit) return false;
  bucket.count++;
  return true;
}
