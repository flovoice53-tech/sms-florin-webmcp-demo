# sms-florin eSIM — WebMCP integration

A real, live [WebMCP](https://github.com/webmachinelearning/webmcp) integration on a working commercial product — not a toy demo. An AI agent browsing **[flo-voice1.com/esim](https://flo-voice1.com/esim)** in a WebMCP-aware browser (e.g. ChatGPT Desktop) can list eSIM data plans and start a real purchase, using the exact same catalog and Stripe Checkout flow a human sees on the page.

## What it exposes

Two tools, registered via `document.modelContext.registerTool()`:

- **`list_esim_plans`** — reads the live catalog (country, data amount, duration, price) from a public JSON endpoint.
- **`buy_esim_plan`** — given a plan slug, creates a real Stripe Checkout session and hands the agent the URL to complete the purchase. No charge happens until a human enters card details on Stripe's own page — the tool starts a real checkout, it doesn't move money on its own.

## Why this way

sms-florin is a real product with live billing, so the full app isn't open-sourced here — this repo is the WebMCP integration layer specifically: the tool registration component and the two API routes it calls. Everything here is deployed as-is on the live site linked above; this isn't a separate demo environment.

## Files

- `src/webmcp-tools.tsx` — client component, registers the two tools on page load. No-ops silently in browsers without `document.modelContext` (feature-detected).
- `src/api-esim-catalog.route.ts` — public, unauthenticated `GET` endpoint returning the plan catalog as JSON.
- `src/api-esim-checkout.route.ts` — public, unauthenticated `POST` endpoint that creates a Stripe Checkout session for a given plan and returns its URL.
- `src/esim-checkout.lib.ts` — the actual Stripe session creation, shared with the regular human checkout form on the site (same code path, same guarantees).

## Try it

Visit [flo-voice1.com/esim](https://flo-voice1.com/esim) in a WebMCP-aware browser and ask an agent to list eSIM plans or start a purchase for one.

## Built by

[sms-florin](https://flo-voice1.com) — rent a real phone number to receive an SMS verification code, no personal number required.

## License

MIT
