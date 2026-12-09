import type { MetadataRoute } from "next";
import { GITHUB_REPO } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const basePath = process.env.GITHUB_PAGES === "true" ? `/${GITHUB_REPO}` : "";
  return {
    name: "Finora · Personal Finance Workspace",
    short_name: "Finora",
    description:
      "A local-first personal finance workspace for accounts, budgets, investments, goals and bills.",
    start_url: `${basePath}/`,
    scope: `${basePath}/`,
    display: "standalone",
    background_color: "#eef1e9",
    theme_color: "#14201a",
    icons: [
      {
        src: `${basePath}/icon.svg`,
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
