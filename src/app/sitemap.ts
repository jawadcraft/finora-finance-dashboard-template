import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const routes = [
  "/",
  "/accounts",
  "/transactions",
  "/budgets",
  "/income",
  "/expenses",
  "/analytics",
  "/investments",
  "/savings",
  "/bills",
  "/insights",
  "/calendar",
  "/search",
  "/help",
  "/login",
  "/signup",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route === "/help" ? 0.7 : 0.5,
  }));
}
