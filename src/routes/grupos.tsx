import { createFileRoute, redirect } from "@tanstack/react-router";

/** Endereço antigo (anúncios e bio já publicados): leva para /comece mantendo o ?g=. */
export const Route = createFileRoute("/grupos")({
  staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { g?: string } => (typeof s["g"] === "string" && s["g"].length <= 20 ? { g: s["g"] } : {}),
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/comece", search, statusCode: 301 });
  },
});
