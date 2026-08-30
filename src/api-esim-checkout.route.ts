import { NextRequest, NextResponse } from "next/server";
import { buyEsimSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request-ip";
import { createEsimCheckoutSession } from "@/lib/esim-checkout";

// Public, unauthenticated — same guest-checkout model as the form on /esim
// (src/app/actions/esim.ts), just returning the Stripe URL as JSON instead
// of redirecting the browser server-side, since a WebMCP tool's execute()
// needs a value to hand back, not a redirect. Powers the "buy_esim_plan"
// WebMCP tool (src/app/esim/webmcp-tools.tsx) — no money moves until a human
// enters card details on the real Stripe page this returns.
export async function POST(request: NextRequest) {
  const ip = await getClientIp();
  if (!checkRateLimit(`esim-checkout:${ip}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "rate limited" }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = buyEsimSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid plan." }, { status: 400 });
  }

  const result = await createEsimCheckoutSession(parsed.data.slug);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ checkoutUrl: result.url });
}
