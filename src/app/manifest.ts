import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Finora · Personal Finance Workspace",
    short_name: "Finora",
    description:
      "A local-first personal finance workspace for accounts, budgets, investments, goals and bills.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#eef1e9",
    theme_color: "#14201a",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
