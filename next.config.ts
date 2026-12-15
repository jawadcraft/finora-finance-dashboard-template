import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  output: isGithubPages ? "export" : undefined,
  trailingSlash: isGithubPages,
  env: {
    // GitHub Pages serves the custom domain from the root, so no basePath is used.
    NEXT_PUBLIC_BASE_PATH: "",
  },
  images: { unoptimized: true },
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts", "date-fns"],
  },
  ...(isGithubPages
    ? {}
    : {
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                { key: "X-Frame-Options", value: "DENY" },
                { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
              ],
            },
          ];
        },
      }),
};

export default nextConfig;
