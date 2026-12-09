"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw, TriangleAlert } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-bg px-4 py-16">
      <div className="pointer-events-none absolute -right-24 top-0 h-64 w-64 rounded-full bg-negative/15 blur-3xl" />
      <div className="relative w-full max-w-lg rounded-card border border-ink/[0.07] bg-surface p-7 text-center shadow-card sm:p-10">
        <Logo tone="dark" className="mx-auto" />
        <span className="mx-auto mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-negative/10 text-negative">
          <TriangleAlert className="h-5 w-5" />
        </span>
        <p className="eyebrow mt-4">Something went sideways</p>
        <h1 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-ink">
          We hit an unexpected snag
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-muted">
          Nothing was lost. Your workspace data is stored locally and remains intact. You can retry
          this page or head back to the dashboard.
        </p>
        {error.message ? (
          <p className="mx-auto mt-4 max-w-sm overflow-hidden rounded-xl bg-ink/[0.04] px-3 py-2 text-left text-[9px] leading-4 text-muted">
            {error.message}
          </p>
        ) : null}
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-ink px-4 text-xs font-bold text-bg transition hover:opacity-90"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-ink/[0.06] px-4 text-xs font-bold text-ink transition hover:bg-ink/[0.1]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
