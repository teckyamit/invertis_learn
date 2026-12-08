import { NextRequest, NextResponse } from "next/server";
import { VISITOR_COOKIE, getAuthSession } from "@/lib/access";
import {
  AnalyticsRange,
  AnalyticsSortDir,
  AnalyticsSortField,
  getAdminAnalytics,
  linkGuestVisitorToAccount,
} from "@/lib/analytics";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

export async function GET(request: NextRequest) {
  const session = await getAuthSession(request);
  if (!session.authenticated) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  if (!session.isAdmin) {
    return NextResponse.json(
      { error: "Admin authorization required" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const rawVisitor = request.cookies.get(VISITOR_COOKIE)?.value;
  if (rawVisitor && session.accountKey) {
    await linkGuestVisitorToAccount(rawVisitor, session.accountKey).catch(() => false);
  }

  const params = request.nextUrl.searchParams;
  const rawRange = params.get("range");
  const range: AnalyticsRange =
    rawRange === "7d" || rawRange === "all" ? rawRange : "30d";
  const q = params.get("q") || "";
  const rawSortBy = params.get("sortBy");
  const sortBy: AnalyticsSortField =
    rawSortBy === "name" ||
    rawSortBy === "category" ||
    rawSortBy === "opens" ||
    rawSortBy === "downloads" ||
    rawSortBy === "uniqueUsers"
      ? rawSortBy
      : "opens";
  const rawSortDir = params.get("sortDir");
  const sortDir: AnalyticsSortDir = rawSortDir === "asc" ? "asc" : "desc";

  try {
    const payload = await getAdminAnalytics({
      range,
      q,
      sortBy,
      sortDir,
    });
    return NextResponse.json(payload, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("[admin/analytics] query failure:", error);
    return NextResponse.json(
      { error: "Unable to load resource analytics" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
