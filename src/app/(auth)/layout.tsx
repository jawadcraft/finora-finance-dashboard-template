import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Sparkline } from "@/components/finance/sparkline";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-shell">
      <div className="auth-grid">
        <div className="auth-main">
          <div className="auth-topbar">
            <Link href="/" className="auth-brand" aria-label="Finora home">
              <Logo tone="dark" />
              <span className="auth-brand-name">Finora</span>
            </Link>
            <Link href="/" className="auth-back-link">
              <ArrowLeft /> Dashboard
            </Link>
          </div>

          <div className="auth-content">
            <div className="auth-content-inner">{children}</div>
          </div>

          <p className="auth-note">
            Finora demo · data stays in your browser · no real banking connection
          </p>
        </div>

        <div className="auth-aside">
          <div className="auth-aside-glow auth-aside-glow-top" />
          <div className="auth-aside-glow auth-aside-glow-bottom" />
          <div className="auth-aside-grain" />

          <div className="auth-aside-top">
            <span className="auth-aside-chip">Finance Dashboard</span>
            <span className="auth-aside-spark">
              <Sparkles />
            </span>
          </div>

          <div className="auth-aside-stage">
            <div className="auth-preview">
              <div className="auth-preview-head">
                <div>
                  <p className="auth-preview-label">Total balance</p>
                  <p className="auth-preview-value">$38,729.61</p>
                </div>
                <span className="auth-preview-badge">+14%</span>
              </div>
              <div className="auth-preview-foot">
                <div>
                  <p className="auth-preview-copy">
                    Always see
                    <br />
                    your earning updates
                  </p>
                </div>
                <Sparkline
                  data={[18, 24, 21, 30, 28, 36, 42, 39, 48]}
                  width={130}
                  height={44}
                  color="#8FB94E"
                />
              </div>
              <div className="auth-preview-tx">
                <span className="auth-preview-tx-icon">☕</span>
                <span className="auth-preview-tx-name">Blue Bottle Coffee</span>
                <span className="auth-preview-tx-amount">-$6.50</span>
              </div>
            </div>

            <div className="auth-preview-tagline">Every balance, one calm view.</div>
          </div>

          <div className="auth-quote">
            <p className="auth-quote-text">
              “Finally, a finance workspace that feels quiet enough to think in.”
            </p>
            <div className="auth-quote-meta">
              <div className="auth-quote-avatars">
                {[
                  { label: "M", color: "#F0B67F" },
                  { label: "J", color: "#FFFFFF" },
                  { label: "P", color: "#D98E7A" },
                ].map((avatar) => (
                  <span
                    key={avatar.label}
                    className="auth-quote-avatar"
                    style={{ backgroundColor: avatar.color }}
                  >
                    {avatar.label}
                  </span>
                ))}
              </div>
              <div>
                <p className="auth-quote-author">The Finora workspace</p>
                <p className="auth-quote-note">
                  <ShieldCheck /> Local-first · private by default
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
