import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  VISITOR_COOKIE,
  allowAttempt,
  allowSameOriginAnalytics,
  getAuthSession,
} from "@/lib/access";
import {
  recordSiteVisit,
  resolveVisitorForRequest,
} from "@/lib/analytics";

const visitSchema = z.object({
  eventId: z.string().trim().min(8).max(128),
  path: z.string().trim().min(1).max(512),
});

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

function isPrefetchRequest(request: NextRequest): boolean {
  if (request.headers.get("next-router-prefetch")) return true;
  const purpose = request.headers.get("purpose") || request.headers.get("sec-purpose") || "";
  return purpose.toLowerCase().includes("prefetch");
}

export async function POST(request: NextRequest) {
  if (!allowSameOriginAnalytics(request)) {
    return NextResponse.json(
      { ok: false, error: "Forbidden origin" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  if (isPrefetchRequest(request)) {
    return NextResponse.json(
      { ok: true, ignored: true },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = visitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid visit payload" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const session = await getAuthSession(request);
  const rawVisitorCookie = request.cookies.get(VISITOR_COOKIE)?.value;
  const rateKey = `analytics:visit:${session.accountKey || rawVisitorCookie || "anon"}`;
  if (!allowAttempt(rateKey, 120, 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: "Rate limit exceeded" },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const visitor = await resolveVisitorForRequest({ session, rawVisitorCookie });
    const result = await recordSiteVisit({
      eventId: parsed.data.eventId,
      path: parsed.data.path,
      visitorKey: visitor.visitorKey,
      identityType: visitor.identityType,
    });

    const response = NextResponse.json(
      { ok: result.ok, ignored: Boolean(result.ignored) },
      { status: 200, headers: NO_STORE_HEADERS }
    );

    if (visitor.rawVisitorCookieToSet) {
      response.cookies.set(VISITOR_COOKIE, visitor.rawVisitorCookieToSet, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 365 * 24 * 60 * 60,
        secure:
          request.nextUrl.protocol === "https:" ||
          request.headers.get("x-forwarded-proto") === "https",
      });
    }

    return response;
  } catch (error) {
    console.error("[analytics/visit] non-fatal failure:", error);
    return NextResponse.json(
      { ok: false, degraded: true },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }
}
