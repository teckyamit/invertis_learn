import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  VISITOR_COOKIE,
  allowAttempt,
  allowSameOriginAnalytics,
  getAuthSession,
} from "@/lib/access";
import {
  recordResourceEvent,
  resolveVisitorForRequest,
} from "@/lib/analytics";

const eventSchema = z.object({
  resourceId: z.string().trim().min(1).max(128),
  actionType: z.enum(["OPEN", "DOWNLOAD"]),
  eventId: z.string().trim().min(8).max(128),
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

  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid analytics event payload" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const session = await getAuthSession(request);
  const rawVisitorCookie = request.cookies.get(VISITOR_COOKIE)?.value;
  const rateKey = `analytics:event:${session.accountKey || rawVisitorCookie || "anon"}`;
  if (!allowAttempt(rateKey, 120, 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: "Rate limit exceeded" },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const visitor = await resolveVisitorForRequest({ session, rawVisitorCookie });
    const result = await recordResourceEvent({
      resourceId: parsed.data.resourceId,
      actionType: parsed.data.actionType,
      eventId: parsed.data.eventId,
      visitorKey: visitor.visitorKey,
      identityType: visitor.identityType,
    });

    if (!result.ok) {
      const status = result.reason === "RESOURCE_NOT_FOUND_OR_HIDDEN" ? 404 : 400;
      return NextResponse.json(
        { ok: false, error: result.reason || "Unable to record event" },
        { status, headers: NO_STORE_HEADERS }
      );
    }

    const response = NextResponse.json(
      {
        ok: true,
        deduplicated: Boolean(result.deduplicated),
        counts: result.counts ?? { opens: 0, downloads: 0 },
      },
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
    console.error("[analytics/event] non-fatal failure:", error);
    return NextResponse.json(
      { ok: false, degraded: true },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }
}
