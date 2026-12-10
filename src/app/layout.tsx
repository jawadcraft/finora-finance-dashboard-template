import localFont from "next/font/local";
import type { Metadata, Viewport } from "next";
import "../styles/foundation.css";
import "../styles/components.css";
import { Providers } from "@/components/providers";
import { AUTHOR, REPO_URL } from "@/lib/site";

const dmSans = localFont({
  src: [
    { path: "./fonts/dmsans-400.ttf", weight: "400", style: "normal" },
    { path: "./fonts/dmsans-500.ttf", weight: "500", style: "normal" },
    { path: "./fonts/dmsans-600.ttf", weight: "600", style: "normal" },
    { path: "./fonts/dmsans-700.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-dm-sans",
  display: "swap",
});

const fraunces = localFont({
  src: [
    { path: "./fonts/fraunces-500.ttf", weight: "500", style: "normal" },
    { path: "./fonts/fraunces-600.ttf", weight: "600", style: "normal" },
    { path: "./fonts/fraunces-700.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-fraunces",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Finora · Free Open-Source Finance Dashboard",
    template: "%s · Finora",
  },
  description:
    "Download Finora, a free open-source personal finance dashboard built with Next.js, TypeScript and vanilla CSS. Track accounts, transactions, budgets, investments, savings goals and bills.",
  applicationName: "Finora",
  authors: [{ name: "Finora" }],
  creator: "Finora",
  publisher: "Finora",
  category: "finance",
  keywords: [
    "personal finance",
    "finance dashboard",
    "free finance dashboard",
    "open source finance dashboard",
    "finance dashboard template",
    "download dashboard template",
    "Next.js dashboard",
    "React finance app",
    "budget tracker",
    "net worth tracker",
    "investment portfolio",
    "savings goals",
    "bill reminders",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Finora",
    title: "Finora · Free Open-Source Finance Dashboard",
    description:
      "Download a free, open-source finance dashboard built with Next.js and vanilla CSS. Accounts, budgets, investments, goals and bills included.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Finora · Free Open-Source Finance Dashboard",
    description:
      "A free finance dashboard template with accounts, budgets, investments, goals and bills. Download it and make it yours.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef1e9" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1410" },
  ],
};

const themeScript = `(function(){try{var raw=localStorage.getItem('finora-finance');var t=raw?JSON.parse(raw).state.preferences.theme:null;var dark=t==='dark'||((!t||t==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',dark);}catch(e){}})();`;

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Finora",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any",
  description:
    "A local-first personal finance workspace for accounts, budgets, investments, goals and bills.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  url: siteUrl,
  sameAs: [AUTHOR.url, REPO_URL],
  author: { "@type": "Person", name: AUTHOR.name, url: AUTHOR.url },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className={`${dmSans.variable} ${fraunces.variable} fin-font-sans`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
