import Link from "next/link";
import { ArrowLeft, Compass, HelpCircle, Search } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-bg px-4 py-16">
      <div className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-accent/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-sand/40 blur-3xl" />

      <div className="relative w-full max-w-lg rounded-card border border-ink/[0.07] bg-surface p-7 text-center shadow-card sm:p-10">
        <Logo tone="dark" className="mx-auto" />
        <p className="eyebrow mt-6">Error 404</p>
        <p className="mt-2 text-[76px] font-extrabold leading-none tracking-tightest text-accent-strong dark:text-accent sm:text-[92px]">
          404
        </p>
        <h1 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-ink">
          This page slipped off the ledger
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-muted">
          The page you were looking for doesn&apos;t exist, moved, or was never recorded. Your data
          is untouched.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-ink px-4 text-xs font-bold text-bg transition hover:opacity-90"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to dashboard
          </Link>
          <Link
            href="/transactions"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-ink/[0.06] px-4 text-xs font-bold text-ink transition hover:bg-ink/[0.1]"
          >
            <Compass className="h-3.5 w-3.5" /> Open transactions
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-[10px] font-semibold text-muted">
          <Link href="/search" className="flex items-center gap-1 transition hover:text-ink">
            <Search className="h-3 w-3" /> Search the app
          </Link>
          <Link href="/help" className="flex items-center gap-1 transition hover:text-ink">
            <HelpCircle className="h-3 w-3" /> Help center
          </Link>
        </div>
      </div>
    </div>
  );
}
