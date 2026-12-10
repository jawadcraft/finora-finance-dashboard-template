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
      className="widget-fill tone-lime"
      title="Balance Statistics"
      subtitle="Across all connected accounts"
      action={
        <Dropdown
          label="Balance options"
          trigger={<MoreHorizontal className="icon-md" />}
          triggerClassName="widget-menu-trigger"
          contentClassName="dropdown-panel-narrow"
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
      <div className="widget-balance-head">
        <div>
          <p className="widget-balance-value">
            <Balance value={balance} />
          </p>
          <p className="widget-balance-caption">Total amount</p>
        </div>
        <Badge variant={positive ? "positive" : "negative"} className="widget-change-badge">
          {positive ? <TrendingUp className="icon-xs" /> : <TrendingDown className="icon-xs" />}
          {positive ? "+" : ""}
          {change.toFixed(1)}%
        </Badge>
      </div>

      <div className="widget-spark-row">
        <div className="widget-spark-copy">
          <p className="widget-spark-text">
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
    <div className="bank-widget">
      <Link
        href={`/accounts/detail?id=${account.id}`}
        className="group bank-card"
        aria-label={`Open ${account.name}`}
      >
        <div className="bank-card-glow bank-card-glow-top" />
        <div className="bank-card-glow bank-card-glow-bottom" />
        <div className="bank-card-grain" />

        <div className="bank-card-head">
          <div>
            <p className="bank-card-kicker">Finora Bank</p>
            <p className="bank-card-name">{account.name}</p>
          </div>
          <span className="bank-card-type">{ACCOUNT_TYPE_LABEL[account.type]}</span>
        </div>

        <div className="bank-card-chip-row">
          <span className="bank-card-chip">
            <span className="bank-card-chip-inner" />
          </span>
          <svg viewBox="0 0 24 24" className="bank-card-contactless" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M6 9a9 9 0 0 1 0 6M10 7a13 13 0 0 1 0 10M14 5a17 17 0 0 1 0 14" strokeLinecap="round" />
          </svg>
        </div>

        <div className="bank-card-relative">
          <div className="bank-card-number-row">
            {[0, 1, 2, 3].map((dot) => (
              <span key={dot} className="bank-card-number-group">
                {[0, 1, 2, 3].map((inner) => (
                  <span key={inner} className="bank-card-number-dot" />
                ))}
              </span>
            ))}
            <span className="bank-card-last4">{account.last4}</span>
          </div>
          <div className="bank-card-meta">
            <div>
              <p className="bank-card-meta-label">Card holder</p>
              <p className="bank-card-holder">{profile.name}</p>
            </div>
            <div className="bank-card-expiry">
              <p className="bank-card-meta-label">Expires</p>
              <p className="bank-card-expiry-value">{expiry}</p>
            </div>
            <div className="bank-card-brand" aria-hidden>
              <span className="bank-card-brand-mark" />
              <span className="bank-card-brand-mark-alt" />
            </div>
          </div>
        </div>
      </Link>

      {accounts.length > 1 ? (
        <div className="bank-card-dots">
          {accounts.slice(0, 6).map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(itemIndex)}
              aria-label={`Show ${item.name}`}
              aria-pressed={index === itemIndex}
              className="bank-card-dot-button"
            >
              <span className={cn("bank-card-dot", index === itemIndex && "is-active")} />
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
      className="widget-fill tone-ink"
      title="Analytics"
      subtitle={period === "current" ? "This month's budget health" : "Last month's budget health"}
      action={
        <Dropdown
          label="Analytics period"
          trigger={<MoreHorizontal className="icon-md" />}
          triggerClassName="widget-menu-trigger"
          contentClassName="dropdown-panel-compact"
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
      <div className="widget-legend">
        {legend.map((item) => (
          <div key={item.label} className="widget-legend-item">
            <span className="widget-legend-dot" style={{ backgroundColor: item.color }} />
            <span className="widget-legend-label">{item.label}</span>
            <span className="widget-legend-value">{item.value}</span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
