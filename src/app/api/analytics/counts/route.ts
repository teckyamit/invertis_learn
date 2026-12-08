import { NextRequest, NextResponse } from "next/server";
import { getPublicResourceCounts } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const idsParam = request.nextUrl.searchParams.get("ids") || "";
  const ids = idsParam
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  try {
    const counts = await getPublicResourceCounts(ids);
    return NextResponse.json(
      { counts },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[analytics/counts] lookup failure:", error);
    return NextResponse.json(
      { counts: {}, degraded: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
}
