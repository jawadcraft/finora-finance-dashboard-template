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
    <div className="fin-min-h-dvh fin-bg-bg fin-p-3 fin-sm-p-4 fin-lg-p-5">
      <div className="fin-mx-auto fin-grid fin-min-h-calc-100dvh-1-5rem fin-w-full fin-max-w-1220px fin-gap-4 fin-lg-grid-cols-2">
        <div className="fin-flex fin-flex-col fin-px-2 fin-py-2 fin-sm-px-6 fin-lg-px-8 fin-lg-py-6">
          <div className="fin-flex fin-items-center fin-justify-between fin-gap-3">
            <Link href="/" className="fin-flex fin-items-center fin-gap-2-5" aria-label="Finora home">
              <Logo tone="dark" />
              <span className="fin-text-lg fin-font-extrabold fin-tracking-tightest fin-text-ink">Finora</span>
            </Link>
            <Link
              href="/"
              className="fin-flex fin-items-center fin-gap-1 fin-rounded-full fin-bg-surface fin-px-3 fin-py-1-5 fin-text-10px fin-font-bold fin-text-muted fin-shadow-card fin-transition fin-hover-text-ink"
            >
              <ArrowLeft className="fin-h-3 fin-w-3" /> Dashboard
            </Link>
          </div>

          <div className="fin-flex fin-flex-1 fin-items-center fin-justify-center fin-py-8">
            <div className="fin-w-full fin-max-w-390px">{children}</div>
          </div>

          <p className="fin-pb-1 fin-text-center fin-text-8px fin-font-medium fin-text-muted">
            Finora demo · data stays in your browser · no real banking connection
          </p>
        </div>

        <div className="fin-relative fin-hidden fin-overflow-hidden fin-rounded-card fin-bg-gradient-to-br fin-from-c7dea0 fin-via-8fb94e fin-to-6e9b79 fin-p-8 fin-text-14201a fin-lg-flex fin-lg-flex-col fin-lg-justify-between">
          <div className="fin-pointer-events-none fin-absolute fin-neg-right-20 fin-neg-top-24 fin-h-72 fin-w-72 fin-rounded-full fin-bg-white-25 fin-blur-3xl" />
          <div className="fin-pointer-events-none fin-absolute fin-neg-bottom-28 fin-neg-left-20 fin-h-80 fin-w-80 fin-rounded-full fin-bg-4e7a5d-40 fin-blur-3xl" />
          <div className="fin-pointer-events-none fin-absolute fin-inset-0 fin-grain fin-opacity-25" />

          <div className="fin-relative fin-flex fin-items-center fin-justify-between">
            <span className="fin-rounded-full fin-bg-white-25 fin-px-3 fin-py-1-5 fin-text-9px fin-font-extrabold fin-uppercase fin-tracking-0-18em">
              Finance Dashboard
            </span>
            <span className="fin-flex fin-h-8 fin-w-8 fin-items-center fin-justify-center fin-rounded-full fin-bg-white-25">
              <Sparkles className="fin-h-3-5 fin-w-3-5" />
            </span>
          </div>

          <div className="fin-relative fin-my-8">
            <div className="fin-w-full fin-max-w-330px fin-rounded-card fin-border fin-border-ink-0-07 fin-bg-surface fin-p-5 fin-shadow-float">
              <div className="fin-flex fin-items-start fin-justify-between">
                <div>
                  <p className="fin-text-9px fin-font-semibold fin-text-muted">Total balance</p>
                  <p className="fin-mt-1 fin-text-28px fin-font-extrabold fin-leading-none fin-tracking-tightest fin-text-ink">
                    $38,729.61
                  </p>
                </div>
                <span className="fin-rounded-full fin-bg-positive-15 fin-px-2 fin-py-1 fin-text-9px fin-font-bold fin-text-positive">
                  +14%
                </span>
              </div>
              <div className="fin-mt-4 fin-flex fin-items-end fin-justify-between fin-gap-3">
                <div>
                  <p className="fin-text-8px fin-leading-4 fin-text-muted">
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
              <div className="fin-mt-3 fin-flex fin-items-center fin-gap-2 fin-rounded-xl fin-bg-eef1e9 fin-px-3 fin-py-2">
                <span className="fin-flex fin-h-6 fin-w-6 fin-items-center fin-justify-center fin-rounded-full fin-bg-dde8d5 fin-text-10px">
                  ☕
                </span>
                <span className="fin-flex-1 fin-text-9px fin-font-semibold fin-text-ink">Blue Bottle Coffee</span>
                <span className="fin-text-9px fin-font-bold fin-text-ink">-$6.50</span>
              </div>
            </div>

            <div className="fin-ml-auto fin-mt-4 fin-w-fit fin-rounded-full fin-bg-14201a fin-px-4 fin-py-2-5 fin-text-10px fin-font-bold fin-text-white fin-shadow-pop">
              Every balance, one calm view.
            </div>
          </div>

          <div className="fin-relative">
            <p className="fin-text-20px fin-font-extrabold fin-leading-snug fin-tracking-tightest">
              “Finally, a finance workspace that feels quiet enough to think in.”
            </p>
            <div className="fin-mt-4 fin-flex fin-items-center fin-gap-2-5">
              <div className="fin-flex fin-neg-space-x-2">
                {[
                  { label: "M", color: "#F0B67F" },
                  { label: "J", color: "#FFFFFF" },
                  { label: "P", color: "#D98E7A" },
                ].map((avatar) => (
                  <span
                    key={avatar.label}
                    className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-9px fin-font-extrabold fin-text-14201a fin-ring-2 fin-ring-8fb94e"
                    style={{ backgroundColor: avatar.color }}
                  >
                    {avatar.label}
                  </span>
                ))}
              </div>
              <div>
                <p className="fin-text-10px fin-font-bold">The Finora workspace</p>
                <p className="fin-flex fin-items-center fin-gap-1 fin-text-8px fin-text-14201a-60">
                  <ShieldCheck className="fin-h-2-5 fin-w-2-5" /> Local-first · private by default
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
