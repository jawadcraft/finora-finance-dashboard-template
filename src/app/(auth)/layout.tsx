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
    <div className="min-h-dvh bg-bg p-3 sm:p-4 lg:p-5">
      <div className="mx-auto grid min-h-[calc(100dvh-1.5rem)] w-full max-w-[1220px] gap-4 lg:grid-cols-2">
        <div className="flex flex-col px-2 py-2 sm:px-6 lg:px-8 lg:py-6">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-2.5" aria-label="Finora home">
              <Logo tone="dark" />
              <span className="text-lg font-extrabold tracking-tightest text-ink">Finora</span>
            </Link>
            <Link
              href="/"
              className="flex items-center gap-1 rounded-full bg-surface px-3 py-1.5 text-[10px] font-bold text-muted shadow-card transition hover:text-ink"
            >
              <ArrowLeft className="h-3 w-3" /> Dashboard
            </Link>
          </div>

          <div className="flex flex-1 items-center justify-center py-8">
            <div className="w-full max-w-[390px]">{children}</div>
          </div>

          <p className="pb-1 text-center text-[8px] font-medium text-muted">
            Finora demo · data stays in your browser · no real banking connection
          </p>
        </div>

        <div className="relative hidden overflow-hidden rounded-card bg-gradient-to-br from-[#C7DEA0] via-[#8FB94E] to-[#6E9B79] p-8 text-[#14201A] lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#4E7A5D]/40 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 grain opacity-25" />

          <div className="relative flex items-center justify-between">
            <span className="rounded-full bg-white/25 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.18em]">
              Finance Dashboard
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/25">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="relative my-8">
            <div className="w-full max-w-[330px] rounded-card border border-ink/[0.07] bg-surface p-5 shadow-float">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[9px] font-semibold text-muted">Total balance</p>
                  <p className="mt-1 text-[28px] font-extrabold leading-none tracking-tightest text-ink">
                    $38,729.61
                  </p>
                </div>
                <span className="rounded-full bg-positive/15 px-2 py-1 text-[9px] font-bold text-positive">
                  +14%
                </span>
              </div>
              <div className="mt-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[8px] leading-4 text-muted">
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
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#EEF1E9] px-3 py-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DDE8D5] text-[10px]">
                  ☕
                </span>
                <span className="flex-1 text-[9px] font-semibold text-ink">Blue Bottle Coffee</span>
                <span className="text-[9px] font-bold text-ink">-$6.50</span>
              </div>
            </div>

            <div className="ml-auto mt-4 w-fit rounded-full bg-[#14201A] px-4 py-2.5 text-[10px] font-bold text-white shadow-pop">
              Every balance, one calm view.
            </div>
          </div>

          <div className="relative">
            <p className="text-[20px] font-extrabold leading-snug tracking-tightest">
              “Finally, a finance workspace that feels quiet enough to think in.”
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              <div className="flex -space-x-2">
                {[
                  { label: "M", color: "#F0B67F" },
                  { label: "J", color: "#FFFFFF" },
                  { label: "P", color: "#D98E7A" },
                ].map((avatar) => (
                  <span
                    key={avatar.label}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[9px] font-extrabold text-[#14201A] ring-2 ring-[#8FB94E]"
                    style={{ backgroundColor: avatar.color }}
                  >
                    {avatar.label}
                  </span>
                ))}
              </div>
              <div>
                <p className="text-[10px] font-bold">The Finora workspace</p>
                <p className="flex items-center gap-1 text-[8px] text-[#14201A]/60">
                  <ShieldCheck className="h-2.5 w-2.5" /> Local-first · private by default
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
