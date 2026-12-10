import Link from "next/link";
import { ArrowLeft, Compass, HelpCircle, Search } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <div className="error-page">
      <div className="error-glow error-glow-accent" />
      <div className="error-glow error-glow-sand" />

      <div className="error-card">
        <Logo tone="dark" className="error-logo" />
        <p className="eyebrow not-found-eyebrow">Error 404</p>
        <p className="not-found-code">404</p>
        <h1 className="error-title">This page slipped off the ledger</h1>
        <p className="error-text">
          The page you were looking for doesn&apos;t exist, moved, or was never recorded. Your data
          is untouched.
        </p>

        <div className="error-actions">
          <Link href="/" className="error-action-primary">
            <ArrowLeft /> Back to dashboard
          </Link>
          <Link href="/transactions" className="error-action-secondary">
            <Compass /> Open transactions
          </Link>
        </div>

        <div className="error-links">
          <Link href="/search" className="error-link">
            <Search /> Search the app
          </Link>
          <Link href="/help" className="error-link">
            <HelpCircle /> Help center
          </Link>
        </div>
      </div>
    </div>
  );
}
