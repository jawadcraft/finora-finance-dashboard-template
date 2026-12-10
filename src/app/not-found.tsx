import Link from "next/link";
import { ArrowLeft, Compass, HelpCircle, Search } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <div className="fin-relative fin-flex fin-min-h-dvh fin-items-center fin-justify-center fin-overflow-hidden fin-bg-bg fin-px-4 fin-py-16">
      <div className="fin-pointer-events-none fin-absolute fin-neg-left-24 fin-top-10 fin-h-64 fin-w-64 fin-rounded-full fin-bg-accent-30 fin-blur-3xl" />
      <div className="fin-pointer-events-none fin-absolute fin-neg-right-20 fin-bottom-0 fin-h-72 fin-w-72 fin-rounded-full fin-bg-sand-40 fin-blur-3xl" />

      <div className="fin-relative fin-w-full fin-max-w-lg fin-rounded-card fin-border fin-border-ink-0-07 fin-bg-surface fin-p-7 fin-text-center fin-shadow-card fin-sm-p-10">
        <Logo tone="dark" className="fin-mx-auto" />
        <p className="fin-eyebrow fin-mt-6">Error 404</p>
        <p className="fin-mt-2 fin-text-76px fin-font-extrabold fin-leading-none fin-tracking-tightest fin-text-accent-strong fin-dark-text-accent fin-sm-text-92px">
          404
        </p>
        <h1 className="fin-mt-2 fin-font-display fin-text-xl fin-font-semibold fin-tracking-0-02em fin-text-ink">
          This page slipped off the ledger
        </h1>
        <p className="fin-mx-auto fin-mt-2 fin-max-w-sm fin-text-xs fin-leading-5 fin-text-muted">
          The page you were looking for doesn&apos;t exist, moved, or was never recorded. Your data
          is untouched.
        </p>

        <div className="fin-mt-6 fin-flex fin-flex-col fin-justify-center fin-gap-2 fin-sm-flex-row">
          <Link
            href="/"
            className="fin-inline-flex fin-h-10 fin-items-center fin-justify-center fin-gap-1-5 fin-rounded-full fin-bg-ink fin-px-4 fin-text-xs fin-font-bold fin-text-bg fin-transition fin-hover-opacity-90"
          >
            <ArrowLeft className="fin-h-3-5 fin-w-3-5" /> Back to dashboard
          </Link>
          <Link
            href="/transactions"
            className="fin-inline-flex fin-h-10 fin-items-center fin-justify-center fin-gap-1-5 fin-rounded-full fin-bg-ink-0-06 fin-px-4 fin-text-xs fin-font-bold fin-text-ink fin-transition fin-hover-bg-ink-0-1"
          >
            <Compass className="fin-h-3-5 fin-w-3-5" /> Open transactions
          </Link>
        </div>

        <div className="fin-mt-5 fin-flex fin-flex-wrap fin-items-center fin-justify-center fin-gap-4 fin-text-10px fin-font-semibold fin-text-muted">
          <Link href="/search" className="fin-flex fin-items-center fin-gap-1 fin-transition fin-hover-text-ink">
            <Search className="fin-h-3 fin-w-3" /> Search the app
          </Link>
          <Link href="/help" className="fin-flex fin-items-center fin-gap-1 fin-transition fin-hover-text-ink">
            <HelpCircle className="fin-h-3 fin-w-3" /> Help center
          </Link>
        </div>
      </div>
    </div>
  );
}
