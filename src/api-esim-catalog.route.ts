import { NextRequest, NextResponse } from "next/server";
import { ESIM_CATALOG } from "@/lib/esim-catalog";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request-ip";

// Public, unauthenticated — this is exactly the same plan data already
// rendered on /esim for any visitor, just as JSON. Powers the WebMCP
// "list_esim_plans" tool (see src/app/esim/webmcp-tools.tsx) so an AI agent
// browsing the page can read the catalog the same way a human would.
export async function GET(request: NextRequest) {
  const ip = await getClientIp();
  if (!checkRateLimit(`api:esim-catalog:${ip}`, 60, 60 * 1000)) {
    return NextResponse.json({ error: "rate limited" }, { status: 429 });
  }

  return NextResponse.json({
    plans: ESIM_CATALOG.map((plan) => ({
      slug: plan.slug,
      country: plan.country,
      dataAmount: plan.dataAmount,
      durationDays: plan.durationDays,
      priceCents: plan.priceCents,
    })),
  });
}
