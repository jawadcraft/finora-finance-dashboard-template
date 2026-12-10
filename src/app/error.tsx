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
    <div className="error-page">
      <div className="error-glow error-glow-negative" />
      <div className="error-card">
        <Logo tone="dark" className="error-logo" />
        <span className="error-icon">
          <TriangleAlert />
        </span>
        <p className="eyebrow error-page-eyebrow">Something went sideways</p>
        <h1 className="error-title">We hit an unexpected snag</h1>
        <p className="error-text">
          Nothing was lost. Your workspace data is stored locally and remains intact. You can retry
          this page or head back to the dashboard.
        </p>
        {error.message ? <p className="error-message">{error.message}</p> : null}
        <div className="error-actions">
          <button type="button" onClick={reset} className="error-action-primary">
            <RefreshCw /> Try again
          </button>
          <Link href="/" className="error-action-secondary">
            <ArrowLeft /> Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
