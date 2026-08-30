"use client";

import { useEffect } from "react";

// Registers this page's real actions (browse the catalog, start a real
// Stripe checkout) as WebMCP tools, so a WebMCP-aware agent (e.g. ChatGPT
// Desktop's browser) can complete an eSIM purchase directly instead of
// guessing at buttons from the DOM. Feature-detected — document.modelContext
// only exists in WebMCP-aware browsers, so this is a silent no-op everywhere
// else. Renders nothing; it's pure registration side effect.
export function WebmcpTools() {
  useEffect(() => {
    const modelContext = (document as unknown as {
      modelContext?: {
        registerTool: (
          tool: {
            name: string;
            description: string;
            inputSchema: object;
            execute: (input: Record<string, unknown>) => Promise<unknown>;
          },
          options?: { signal?: AbortSignal },
        ) => Promise<void>;
      };
    }).modelContext;
    if (!modelContext) return;

    const controller = new AbortController();

    modelContext.registerTool(
      {
        name: "list_esim_plans",
        description:
          "List available eSIM data plans (country, data amount, duration, price in USD).",
        inputSchema: { type: "object", properties: {} },
        execute: async () => {
          const res = await fetch("/api/v1/esim-catalog");
          return await res.json();
        },
      },
      { signal: controller.signal },
    );

    modelContext.registerTool(
      {
        name: "buy_esim_plan",
        description:
          "Start a real purchase for an eSIM plan by its slug (from list_esim_plans). Navigates to a real Stripe checkout page — no charge happens until a human enters card details there.",
        inputSchema: {
          type: "object",
          properties: {
            slug: { type: "string", description: "Plan slug, e.g. 'uk-1gb-7d'" },
          },
          required: ["slug"],
        },
        execute: async ({ slug }) => {
          const res = await fetch("/api/v1/esim-checkout", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ slug }),
          });
          const data = await res.json();
          if (data.checkoutUrl) {
            window.location.href = data.checkoutUrl;
            return `Redirecting to checkout: ${data.checkoutUrl}`;
          }
          return data.error ?? "Could not start checkout.";
        },
      },
      { signal: controller.signal },
    );

    return () => controller.abort();
  }, []);

  return null;
}
