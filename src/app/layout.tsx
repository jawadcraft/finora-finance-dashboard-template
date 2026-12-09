import localFont from "next/font/local";
import type { Metadata, Viewport } from "next";
import "../styles/foundation.css";
import "../styles/components.css";
import { Providers } from "@/components/providers";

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
    default: "Finora · Personal Finance Workspace",
    template: "%s · Finora",
  },
  description:
    "Finora is a premium, local-first personal finance workspace for accounts, transactions, budgets, investments, savings goals and bills.",
  applicationName: "Finora",
  authors: [{ name: "Finora" }],
  creator: "Finora",
  publisher: "Finora",
  category: "finance",
  keywords: [
    "personal finance",
    "finance dashboard",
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
    title: "Finora · Personal Finance Workspace",
    description:
      "A calm, premium workspace for accounts, budgets, investments, goals and bills. Local-first and private by default.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Finora · Personal Finance Workspace",
    description:
      "Accounts, budgets, investments, goals and bills in one local-first finance workspace.",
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
      <body className={`${dmSans.variable} ${fraunces.variable} font-sans`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
