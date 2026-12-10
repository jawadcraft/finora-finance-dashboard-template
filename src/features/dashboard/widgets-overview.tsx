"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format, subMonths } from "date-fns";
import {
  BarChart3,
  Landmark,
  MoreHorizontal,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { SectionCard } from "@/components/ui/card";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { Badge } from "@/components/ui/badge";
import { Gauge } from "@/components/finance/gauge";
import { Sparkline } from "@/components/finance/sparkline";
import { Money, Balance, useMoney } from "@/components/finance/money";
import { useFinanceStore } from "@/store/finance-store";
import { DEMO_NOW } from "@/lib/seed";
import {
  accountBalance,
  balanceSeries,
  budgetProgress,
  budgetSpent,
  monthlyFlow,
  percent,
  percentChange,
  totalBalance,
} from "@/lib/selectors";
import { ACCOUNT_TYPE_LABEL } from "@/lib/categories";
import { cn } from "@/lib/utils";

export function BalanceWidget() {
  const router = useRouter();
  const accounts = useFinanceStore((state) => state.accounts);
  const transactions = useFinanceStore((state) => state.transactions);
  const [metric, setMetric] = useState<"expenses" | "income">("expenses");
  const money = useMoney();

  const balance = totalBalance(accounts, transactions);
  const series = balanceSeries(accounts, transactions, 6, DEMO_NOW);
  const change = percentChange(
    series[series.length - 1]?.value ?? 0,
    series[series.length - 2]?.value ?? 0,
  );
  const flow = monthlyFlow(transactions, 5, DEMO_NOW);
  const maxFlow = Math.max(...flow.map((item) => item[metric]), 1);
  const positive = change >= 0;

  return (
    <SectionCard
      className="h-full tone-lime"
      title="Balance Statistics"
      subtitle="Across all connected accounts"
      action={
        <Dropdown
          label="Balance options"
          trigger={<MoreHorizontal className="h-4 w-4" />}
          triggerClassName="h-8 w-8 text-muted hover:bg-ink/5 hover:text-ink"
          contentClassName="w-44"
        >
          <DropdownItem icon={TrendingUp} onSelect={() => setMetric("income")}>
            Show income
          </DropdownItem>
          <DropdownItem icon={TrendingDown} onSelect={() => setMetric("expenses")}>
            Show spending
          </DropdownItem>
          <DropdownSeparator />
          <DropdownItem icon={BarChart3} onSelect={() => router.push("/analytics")}>
            Open analytics
          </DropdownItem>
          <DropdownItem icon={Landmark} onSelect={() => router.push("/accounts")}>
            View accounts
          </DropdownItem>
        </Dropdown>
      }
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[34px] font-extrabold leading-none tracking-tightest text-ink">
            <Balance value={balance} />
          </p>
          <p className="mt-1.5 text-[10px] font-medium text-muted">Total amount</p>
        </div>
        <Badge variant={positive ? "positive" : "negative"} className="mt-1">
          {positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {positive ? "+" : ""}
          {change.toFixed(1)}%
        </Badge>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-medium leading-4 text-muted">
            Always see
            <br />
            your earning updates
          </p>
        </div>
        <Sparkline data={series.map((point) => point.value)} width={100} height={38} />
      </div>

      <div
        className="mini-bars"
        role="img"
        aria-label={`${metric === "expenses" ? "Spending" : "Income"} over the last five months`}
      >
        {flow.map((item) => {
          const value = item[metric];
          return (
            <div key={item.key} className="mini-bar" title={`${item.label}: ${money(value)}`}>
              <div className="mini-bar-track" aria-hidden>
                <span
                  className="mini-bar-fill"
                  data-metric={metric}
                  style={{ height: `${Math.max(7, (value / maxFlow) * 100)}%` }}
                />
              </div>
              <span className="mini-bar-label" aria-hidden>
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

export function BankCardWidget() {
  const accounts = useFinanceStore((state) => state.accounts);
  const transactions = useFinanceStore((state) => state.transactions);
  const profile = useFinanceStore((state) => state.profile);
  const [index, setIndex] = useState(0);
  const account = accounts[index % Math.max(1, accounts.length)];
  const expiry = format(new Date(2029, 8, 1), "MM/yy");

  if (!account) return null;

  return (
    <div className="relative h-full min-h-[232px]">
      <Link
        href={`/accounts/detail?id=${account.id}`}
        className="group relative flex h-full min-h-[232px] flex-col justify-between overflow-hidden rounded-card bg-gradient-to-br from-[#1D3B2A] via-[#152A1F] to-[#0D1A13] p-5 text-[#F2F6EA] shadow-card transition-shadow hover:shadow-float"
        aria-label={`Open ${account.name}`}
      >
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-accent/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-52 w-52 rounded-full bg-[#4E7A5D]/30 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 grain opacity-20" />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-[8px] font-extrabold uppercase tracking-[0.24em] text-[#F2F6EA]/50">
              Finora Bank
            </p>
            <p className="mt-1 text-[13px] font-extrabold">{account.name}</p>
          </div>
          <span className="rounded-full bg-white/10 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.12em] text-[#F2F6EA]">
            {ACCOUNT_TYPE_LABEL[account.type]}
          </span>
        </div>

        <div className="relative flex items-center gap-3">
          <span className="flex h-8 w-11 items-center justify-center rounded-md bg-gradient-to-br from-[#ECF3C8] to-[#C8D98A] shadow-inner">
            <span className="h-4 w-6 rounded-[3px] border border-[#6B7A3A]/60" />
          </span>
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#F2F6EA] opacity-60" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M6 9a9 9 0 0 1 0 6M10 7a13 13 0 0 1 0 10M14 5a17 17 0 0 1 0 14" strokeLinecap="round" />
          </svg>
        </div>

        <div className="relative">
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3].map((dot) => (
              <span key={dot} className="flex gap-1">
                {[0, 1, 2, 3].map((inner) => (
                  <span key={inner} className="h-1 w-1 rounded-full bg-[#F2F6EA]/70" />
                ))}
              </span>
            ))}
            <span className="ml-2 text-[11px] font-extrabold tracking-[0.18em]">
              {account.last4}
            </span>
          </div>
          <div className="mt-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-[7px] font-bold uppercase tracking-[0.18em] text-[#F2F6EA]/45">
                Card holder
              </p>
              <p className="text-[11px] font-extrabold uppercase tracking-wide">{profile.name}</p>
            </div>
            <div className="text-right">
              <p className="text-[7px] font-bold uppercase tracking-[0.18em] text-[#F2F6EA]/45">
                Expires
              </p>
              <p className="text-[10px] font-bold">{expiry}</p>
            </div>
            <div className="relative flex items-center" aria-hidden>
              <span className="h-6 w-6 rounded-full bg-[#C0523F]/90" />
              <span className="-ml-2.5 h-6 w-6 rounded-full bg-[#F0B67F]/90" />
            </div>
          </div>
        </div>
      </Link>

      {accounts.length > 1 ? (
        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5">
          {accounts.slice(0, 6).map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(itemIndex)}
              aria-label={`Show ${item.name}`}
              aria-pressed={index === itemIndex}
              className="flex h-6 w-6 items-center justify-center"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-all",
                  index === itemIndex
                    ? "w-4 bg-[#F2F6EA]/80"
                    : "w-1.5 bg-[#F2F6EA]/30 hover:bg-[#F2F6EA]/50",
                )}
              />
            </button>
          ))}
        </div>
      ) : null}

      <span className="sr-only">
        {account.name} balance <Money value={accountBalance(account, transactions)} />
      </span>
    </div>
  );
}

export function GaugeWidget() {
  const router = useRouter();
  const budgets = useFinanceStore((state) => state.budgets);
  const transactions = useFinanceStore((state) => state.transactions);
  const [period, setPeriod] = useState<"current" | "previous">("current");
  const money = useMoney();
  const anchor = period === "current" ? DEMO_NOW : subMonths(DEMO_NOW, 1);

  const totalLimit = budgets.reduce((total, budget) => total + budget.limit, 0);
  const totalSpent = budgets.reduce(
    (total, budget) => total + budgetSpent(budget, transactions, anchor),
    0,
  );
  const used = percent(totalSpent, totalLimit);
  const progress = budgets.map((budget) => budgetProgress(budget, transactions, anchor));
  const onTrack = progress.filter((item) => item.percent < 80).length;
  const atRisk = progress.filter((item) => item.percent >= 80 && item.percent <= 100).length;
  const over = progress.filter((item) => item.percent > 100).length;

  const legend = [
    { label: "On track", value: onTrack, color: "#8FB94E" },
    { label: "At risk", value: atRisk, color: "#D9C56A" },
    { label: "Over", value: over, color: "#D98E7A" },
  ];

  return (
    <SectionCard
      className="h-full tone-ink"
      title="Analytics"
      subtitle={period === "current" ? "This month's budget health" : "Last month's budget health"}
      action={
        <Dropdown
          label="Analytics period"
          trigger={<MoreHorizontal className="h-4 w-4" />}
          triggerClassName="h-8 w-8 text-muted hover:bg-ink/5 hover:text-ink"
          contentClassName="w-40"
        >
          <DropdownItem onSelect={() => setPeriod("current")}>This month</DropdownItem>
          <DropdownItem onSelect={() => setPeriod("previous")}>Last month</DropdownItem>
          <DropdownSeparator />
          <DropdownItem icon={BarChart3} onSelect={() => router.push("/budgets")}>
            Open budgets
          </DropdownItem>
        </Dropdown>
      }
    >
      <Gauge
        value={Math.min(100, used)}
        label="budget used"
        caption={`${money(totalSpent, { decimals: false })} of ${money(totalLimit, { decimals: false })}`}
        size={196}
      />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl bg-ink/[0.03] px-3 py-2.5">
        {legend.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-[9px] font-semibold text-muted">{item.label}</span>
            <span className="text-[11px] font-extrabold text-ink">{item.value}</span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
