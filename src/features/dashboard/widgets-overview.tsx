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
      className="fin-h-full tone-lime"
      title="Balance Statistics"
      subtitle="Across all connected accounts"
      action={
        <Dropdown
          label="Balance options"
          trigger={<MoreHorizontal className="fin-h-4 fin-w-4" />}
          triggerClassName="fin-h-8 fin-w-8 fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink"
          contentClassName="fin-w-44"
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
      <div className="fin-flex fin-items-start fin-justify-between fin-gap-2">
        <div>
          <p className="fin-text-34px fin-font-extrabold fin-leading-none fin-tracking-tightest fin-text-ink">
            <Balance value={balance} />
          </p>
          <p className="fin-mt-1-5 fin-text-10px fin-font-medium fin-text-muted">Total amount</p>
        </div>
        <Badge variant={positive ? "positive" : "negative"} className="fin-mt-1">
          {positive ? <TrendingUp className="fin-h-3 fin-w-3" /> : <TrendingDown className="fin-h-3 fin-w-3" />}
          {positive ? "+" : ""}
          {change.toFixed(1)}%
        </Badge>
      </div>

      <div className="fin-mt-4 fin-flex fin-items-end fin-justify-between fin-gap-3">
        <div className="fin-min-w-0">
          <p className="fin-text-10px fin-font-medium fin-leading-4 fin-text-muted">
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
    <div className="fin-relative fin-h-full fin-min-h-232px">
      <Link
        href={`/accounts/detail?id=${account.id}`}
        className="fin-group fin-relative fin-flex fin-h-full fin-min-h-232px fin-flex-col fin-justify-between fin-overflow-hidden fin-rounded-card fin-bg-gradient-to-br fin-from-1d3b2a fin-via-152a1f fin-to-0d1a13 fin-p-5 fin-text-f2f6ea fin-shadow-card fin-transition-shadow fin-hover-shadow-float"
        aria-label={`Open ${account.name}`}
      >
        <div className="fin-pointer-events-none fin-absolute fin-neg-right-12 fin-neg-top-16 fin-h-48 fin-w-48 fin-rounded-full fin-bg-accent-15 fin-blur-2xl" />
        <div className="fin-pointer-events-none fin-absolute fin-neg-bottom-20 fin-neg-left-10 fin-h-52 fin-w-52 fin-rounded-full fin-bg-4e7a5d-30 fin-blur-2xl" />
        <div className="fin-pointer-events-none fin-absolute fin-inset-0 fin-grain fin-opacity-20" />

        <div className="fin-relative fin-flex fin-items-start fin-justify-between fin-gap-3">
          <div>
            <p className="fin-text-8px fin-font-extrabold fin-uppercase fin-tracking-0-24em fin-text-f2f6ea-50">
              Finora Bank
            </p>
            <p className="fin-mt-1 fin-text-13px fin-font-extrabold">{account.name}</p>
          </div>
          <span className="fin-rounded-full fin-bg-white-10 fin-px-2 fin-py-1 fin-text-8px fin-font-bold fin-uppercase fin-tracking-0-12em fin-text-f2f6ea">
            {ACCOUNT_TYPE_LABEL[account.type]}
          </span>
        </div>

        <div className="fin-relative fin-flex fin-items-center fin-gap-3">
          <span className="fin-flex fin-h-8 fin-w-11 fin-items-center fin-justify-center fin-rounded-md fin-bg-gradient-to-br fin-from-ecf3c8 fin-to-c8d98a fin-shadow-inner">
            <span className="fin-h-4 fin-w-6 fin-rounded-3px fin-border fin-border-6b7a3a-60" />
          </span>
          <svg viewBox="0 0 24 24" className="fin-h-4 fin-w-4 fin-text-f2f6ea fin-opacity-60" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M6 9a9 9 0 0 1 0 6M10 7a13 13 0 0 1 0 10M14 5a17 17 0 0 1 0 14" strokeLinecap="round" />
          </svg>
        </div>

        <div className="fin-relative">
          <div className="fin-flex fin-items-center fin-gap-1-5">
            {[0, 1, 2, 3].map((dot) => (
              <span key={dot} className="fin-flex fin-gap-1">
                {[0, 1, 2, 3].map((inner) => (
                  <span key={inner} className="fin-h-1 fin-w-1 fin-rounded-full fin-bg-f2f6ea-70" />
                ))}
              </span>
            ))}
            <span className="fin-ml-2 fin-text-11px fin-font-extrabold fin-tracking-0-18em">
              {account.last4}
            </span>
          </div>
          <div className="fin-mt-3 fin-flex fin-items-end fin-justify-between fin-gap-3">
            <div>
              <p className="fin-text-7px fin-font-bold fin-uppercase fin-tracking-0-18em fin-text-f2f6ea-45">
                Card holder
              </p>
              <p className="fin-text-11px fin-font-extrabold fin-uppercase fin-tracking-wide">{profile.name}</p>
            </div>
            <div className="fin-text-right">
              <p className="fin-text-7px fin-font-bold fin-uppercase fin-tracking-0-18em fin-text-f2f6ea-45">
                Expires
              </p>
              <p className="fin-text-10px fin-font-bold">{expiry}</p>
            </div>
            <div className="fin-relative fin-flex fin-items-center" aria-hidden>
              <span className="fin-h-6 fin-w-6 fin-rounded-full fin-bg-c0523f-90" />
              <span className="fin-neg-ml-2-5 fin-h-6 fin-w-6 fin-rounded-full fin-bg-f0b67f-90" />
            </div>
          </div>
        </div>
      </Link>

      {accounts.length > 1 ? (
        <div className="fin-absolute fin-bottom-3 fin-left-1-2 fin-z-10 fin-flex fin-neg-translate-x-1-2 fin-items-center fin-gap-1-5">
          {accounts.slice(0, 6).map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(itemIndex)}
              aria-label={`Show ${item.name}`}
              aria-pressed={index === itemIndex}
              className="fin-flex fin-h-6 fin-w-6 fin-items-center fin-justify-center"
            >
              <span
                className={cn(
                  "fin-block fin-h-1-5 fin-rounded-full fin-transition-all",
                  index === itemIndex
                    ? "fin-w-4 fin-bg-f2f6ea-80"
                    : "fin-w-1-5 fin-bg-f2f6ea-30 fin-hover-bg-f2f6ea-50",
                )}
              />
            </button>
          ))}
        </div>
      ) : null}

      <span className="fin-sr-only">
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
      className="fin-h-full tone-ink"
      title="Analytics"
      subtitle={period === "current" ? "This month's budget health" : "Last month's budget health"}
      action={
        <Dropdown
          label="Analytics period"
          trigger={<MoreHorizontal className="fin-h-4 fin-w-4" />}
          triggerClassName="fin-h-8 fin-w-8 fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink"
          contentClassName="fin-w-40"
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
      <div className="fin-mt-4 fin-flex fin-flex-wrap fin-items-center fin-justify-between fin-gap-x-3 fin-gap-y-2 fin-rounded-xl fin-bg-ink-0-03 fin-px-3 fin-py-2-5">
        {legend.map((item) => (
          <div key={item.label} className="fin-flex fin-items-center fin-gap-1-5">
            <span className="fin-h-1-5 fin-w-1-5 fin-rounded-full" style={{ backgroundColor: item.color }} />
            <span className="fin-text-9px fin-font-semibold fin-text-muted">{item.label}</span>
            <span className="fin-text-11px fin-font-extrabold fin-text-ink">{item.value}</span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
