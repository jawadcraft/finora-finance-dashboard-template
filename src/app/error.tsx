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
    <div className="fin-relative fin-flex fin-min-h-dvh fin-items-center fin-justify-center fin-overflow-hidden fin-bg-bg fin-px-4 fin-py-16">
      <div className="fin-pointer-events-none fin-absolute fin-neg-right-24 fin-top-0 fin-h-64 fin-w-64 fin-rounded-full fin-bg-negative-15 fin-blur-3xl" />
      <div className="fin-relative fin-w-full fin-max-w-lg fin-rounded-card fin-border fin-border-ink-0-07 fin-bg-surface fin-p-7 fin-text-center fin-shadow-card fin-sm-p-10">
        <Logo tone="dark" className="fin-mx-auto" />
        <span className="fin-mx-auto fin-mt-6 fin-flex fin-h-12 fin-w-12 fin-items-center fin-justify-center fin-rounded-full fin-bg-negative-10 fin-text-negative">
          <TriangleAlert className="fin-h-5 fin-w-5" />
        </span>
        <p className="fin-eyebrow fin-mt-4">Something went sideways</p>
        <h1 className="fin-mt-2 fin-font-display fin-text-xl fin-font-semibold fin-tracking-0-02em fin-text-ink">
          We hit an unexpected snag
        </h1>
        <p className="fin-mx-auto fin-mt-2 fin-max-w-sm fin-text-xs fin-leading-5 fin-text-muted">
          Nothing was lost. Your workspace data is stored locally and remains intact. You can retry
          this page or head back to the dashboard.
        </p>
        {error.message ? (
          <p className="fin-mx-auto fin-mt-4 fin-max-w-sm fin-overflow-hidden fin-rounded-xl fin-bg-ink-0-04 fin-px-3 fin-py-2 fin-text-left fin-text-9px fin-leading-4 fin-text-muted">
            {error.message}
          </p>
        ) : null}
        <div className="fin-mt-6 fin-flex fin-flex-col fin-justify-center fin-gap-2 fin-sm-flex-row">
          <button
            type="button"
            onClick={reset}
            className="fin-inline-flex fin-h-10 fin-items-center fin-justify-center fin-gap-1-5 fin-rounded-full fin-bg-ink fin-px-4 fin-text-xs fin-font-bold fin-text-bg fin-transition fin-hover-opacity-90"
          >
            <RefreshCw className="fin-h-3-5 fin-w-3-5" /> Try again
          </button>
          <Link
            href="/"
            className="fin-inline-flex fin-h-10 fin-items-center fin-justify-center fin-gap-1-5 fin-rounded-full fin-bg-ink-0-06 fin-px-4 fin-text-xs fin-font-bold fin-text-ink fin-transition fin-hover-bg-ink-0-1"
          >
            <ArrowLeft className="fin-h-3-5 fin-w-3-5" /> Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
