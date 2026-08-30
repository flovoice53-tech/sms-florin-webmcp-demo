import { getEsimPlanBySlug } from "@/lib/esim-catalog";
import { getStripe } from "@/lib/stripe";
import { APP_URL } from "@/lib/config";

// Shared by the guest-checkout form action (src/app/actions/esim.ts, which
// redirects the browser directly) and the public /api/v1/esim-checkout route
// (which returns the URL as JSON instead — used by the WebMCP "buy_esim_plan"
// tool, since a tool's execute() can't rely on a Next.js form-action redirect).
export async function createEsimCheckoutSession(
  slug: string,
): Promise<{ url: string } | { error: string }> {
  const plan = getEsimPlanBySlug(slug);
  if (!plan) {
    return { error: "Invalid plan." };
  }

  const planLabel = `${plan.label} ${plan.dataAmount} / ${plan.durationDays} days`;

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    billing_address_collection: "required",
    line_items: [
      {
        price_data: {
          // Priced in USD deliberately — PikaSim's cost side is USD, and
          // keeping revenue in the same currency avoids FX drift against
          // the margin math in esim-catalog.ts. Independent of CURRENCY
          // ("EUR"), which the rest of the site charges in.
          currency: "usd",
          product_data: { name: `eSIM — ${planLabel}` },
          unit_amount: plan.priceCents,
        },
        quantity: 1,
      },
    ],
    metadata: {
      type: "esim",
      packageCode: plan.packageCode,
      planLabel,
    },
    success_url: `${APP_URL}/esim/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${APP_URL}/esim`,
  });

  if (!session.url) {
    return { error: "Could not create the payment session." };
  }

  return { url: session.url };
}
