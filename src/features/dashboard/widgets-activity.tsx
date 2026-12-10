"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Eye,
  MoreHorizontal,
  Pencil,
  ReceiptText,
  Trash2,
} from "lucide-react";
import { SectionCard } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { Drawer } from "@/components/ui/drawer";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { CategoryIcon } from "@/components/finance/icons";
import { Money, useMoney } from "@/components/finance/money";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useFinanceStore } from "@/store/finance-store";
import { DEMO_NOW } from "@/lib/seed";
import { toast } from "@/store/ui-store";
import {
  expensesIn,
  incomeIn,
  monthRange,
  monthlyFlow,
  percent,
  savingsRate,
} from "@/lib/selectors";
import type { Transaction } from "@/lib/types";
import { cn, sum } from "@/lib/utils";

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="fin-flex fin-items-start fin-justify-between fin-gap-4 fin-border-b fin-border-ink-0-06 fin-py-2-5 fin-last-border-0">
      <span className="fin-text-10px fin-font-semibold fin-uppercase fin-tracking-0-08em fin-text-muted">
        {label}
      </span>
      <span className="fin-text-right fin-text-11px fin-font-semibold fin-text-ink">{children}</span>
    </div>
  );
}

export function TransactionsWidget() {
  const transactions = useFinanceStore((state) => state.transactions);
  const accounts = useFinanceStore((state) => state.accounts);
  const deleteTransaction = useFinanceStore((state) => state.deleteTransaction);
  const [detail, setDetail] = useState<Transaction | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const formatDate = useDateFormatter();
  const router = useRouter();

  const recent = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5),
    [transactions],
  );

  const accountName = (id?: string) =>
    accounts.find((account) => account.id === id)?.name ?? "Account";

  return (
    <>
      <SectionCard
        className="fin-h-full"
        title="Last Transactions"
        subtitle="Your most recent money movements"
        action={
          <Link
            href="/transactions"
            className="fin-flex fin-items-center fin-gap-1 fin-text-10px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink"
          >
            View all <ArrowUpRight className="fin-h-3 fin-w-3" />
          </Link>
        }
      >
        {recent.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="No transactions yet"
            description="Add your first transaction to start tracking your money."
            compact
          />
        ) : (
          <div className="fin-divide-y fin-divide-ink-0-05">
            {recent.map((transaction) => {
              const signed =
                transaction.type === "income"
                  ? transaction.amount
                  : transaction.type === "expense"
                    ? -transaction.amount
                    : -transaction.amount;
              return (
                <div key={transaction.id} className="fin-flex fin-items-center fin-gap-2-5 fin-py-2-5">
                  <CategoryIcon category={transaction.category} size="sm" />
                  <div className="fin-min-w-0 fin-flex-1">
                    <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">
                      {transaction.description}
                    </p>
                    <p className="fin-mt-0-5 fin-truncate fin-text-9px fin-font-medium fin-text-muted">
                      {formatDate(transaction.date)} · {transaction.category}
                    </p>
                  </div>
                  <div className="fin-shrink-0 fin-text-right">
                    <Money
                      value={signed}
                      signed={transaction.type === "income"}
                      className={cn(
                        "fin-block fin-text-11px fin-font-extrabold",
                        transaction.type === "income" && "fin-text-positive",
                        transaction.type === "transfer" && "fin-text-muted",
                      )}
                    />
                    <p className="fin-mt-0-5 fin-text-8px fin-font-medium fin-text-muted">
                      {accountName(transaction.accountId)}
                    </p>
                  </div>
                  <Dropdown
                    label={`Actions for ${transaction.description}`}
                    trigger={<MoreHorizontal className="fin-h-3-5 fin-w-3-5" />}
                    triggerClassName="fin-h-7 fin-w-7 fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink"
                    contentClassName="fin-w-44"
                  >
                    <DropdownItem icon={Eye} onSelect={() => setDetail(transaction)}>
                      View details
                    </DropdownItem>
                    <DropdownItem
                      icon={Pencil}
                      onSelect={() => router.push(`/transactions?edit=${transaction.id}`)}
                    >
                      Edit
                    </DropdownItem>
                    <DropdownSeparator />
                    <DropdownItem
                      icon={Trash2}
                      destructive
                      onSelect={() => setDeleteId(transaction.id)}
                    >
                      Delete
                    </DropdownItem>
                  </Dropdown>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      <Drawer
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title="Transaction details"
        description={detail?.merchant ?? detail?.description}
        footer={
          detail ? (
            <>
              <Button variant="soft" size="sm" onClick={() => setDeleteId(detail.id)}>
                <Trash2 className="fin-h-3-5 fin-w-3-5" /> Delete
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setDetail(null);
                  router.push(`/transactions?edit=${detail.id}`);
                }}
              >
                <Pencil className="fin-h-3-5 fin-w-3-5" /> Edit transaction
              </Button>
            </>
          ) : null
        }
      >
        {detail ? (
          <div>
            <div className="fin-flex fin-flex-col fin-items-center fin-rounded-3xl fin-bg-surface-2 fin-py-6">
              <CategoryIcon category={detail.category} size="lg" />
              <p className="fin-mt-3 fin-text-2xl fin-font-extrabold fin-tracking-tightest fin-text-ink">
                <Money
                  value={
                    detail.type === "income"
                      ? detail.amount
                      : detail.type === "expense"
                        ? -detail.amount
                        : -detail.amount
                  }
                  signed={detail.type === "income"}
                />
              </p>
              <p className="fin-mt-1 fin-text-xs fin-font-medium fin-text-muted">{detail.description}</p>
              <div className="fin-mt-3 fin-flex fin-items-center fin-gap-1-5">
                <Badge variant="accent">{detail.type}</Badge>
                <Badge variant={detail.status === "cleared" ? "positive" : "warning"}>
                  {detail.status}
                </Badge>
              </div>
            </div>
            <div className="fin-mt-4">
              <DetailRow label="Date">{formatDate(detail.date)}</DetailRow>
              <DetailRow label="Category">
                {detail.category}
                {detail.subcategory ? ` · ${detail.subcategory}` : ""}
              </DetailRow>
              <DetailRow label="Account">{accountName(detail.accountId)}</DetailRow>
              {detail.toAccountId ? (
                <DetailRow label="To account">{accountName(detail.toAccountId)}</DetailRow>
              ) : null}
              <DetailRow label="Status">{detail.status}</DetailRow>
              {detail.merchant ? <DetailRow label="Merchant">{detail.merchant}</DetailRow> : null}
              {detail.notes ? <DetailRow label="Notes">{detail.notes}</DetailRow> : null}
            </div>
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete this transaction?"
        description="The transaction will be removed and your account balances will update immediately."
        confirmLabel="Delete transaction"
        onConfirm={() => {
          if (deleteId) {
            deleteTransaction(deleteId);
            setDetail(null);
            toast.success("Transaction deleted", "Balances and reports were updated.");
            setDeleteId(null);
          }
        }}
      />
    </>
  );
}

export function SplitWidget() {
  const transactions = useFinanceStore((state) => state.transactions);
  const range = monthRange(DEMO_NOW);
  const income = incomeIn(transactions, range);
  const expenses = expensesIn(transactions, range);
  const total = income + expenses;
  const expenseShare = percent(expenses, total);
  const incomeShare = total > 0 ? 100 - expenseShare : 0;

  return (
    <SectionCard
      className="fin-h-full"
      title="Expenses & Income"
      subtitle="This month at a glance"
      action={
        <Link
          href="/analytics"
          className="fin-flex fin-items-center fin-gap-1 fin-text-10px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink"
        >
          Details <ArrowUpRight className="fin-h-3 fin-w-3" />
        </Link>
      }
    >
      <div className="fin-flex fin-items-end fin-justify-between fin-gap-4">
        <div>
          <p className="fin-text-32px fin-font-extrabold fin-leading-none fin-tracking-tightest fin-text-ink">
            {expenseShare.toFixed(0)}%
          </p>
          <p className="fin-mt-1 fin-text-10px fin-font-semibold fin-text-muted">Expenses</p>
        </div>
        <div className="fin-text-right">
          <p className="fin-text-32px fin-font-extrabold fin-leading-none fin-tracking-tightest fin-text-ink">
            {incomeShare.toFixed(0)}%
          </p>
          <p className="fin-mt-1 fin-text-10px fin-font-semibold fin-text-muted">Income</p>
        </div>
      </div>

      <div className="fin-mt-5 fin-space-y-4">
        <div>
          <div className="fin-mb-1-5 fin-flex fin-items-center fin-justify-between fin-text-10px fin-font-semibold">
            <span className="fin-text-muted">Expenses</span>
            <Money value={expenses} className="fin-text-ink" />
          </div>
          <Progress value={expenseShare} color="#8FB94E" thickness="lg" label="Expense share of monthly activity" />
        </div>
        <div>
          <div className="fin-mb-1-5 fin-flex fin-items-center fin-justify-between fin-text-10px fin-font-semibold">
            <span className="fin-text-muted">Income</span>
            <Money value={income} className="fin-text-ink" />
          </div>
          <Progress value={incomeShare} color="#F0B67F" thickness="lg" label="Income share of monthly activity" />
        </div>
      </div>

      <div className="fin-mt-5 fin-flex fin-items-center fin-justify-between fin-rounded-2xl fin-bg-ink-0-03 fin-px-3 fin-py-2-5">
        <span className="fin-text-10px fin-font-semibold fin-text-muted">Net this month</span>
        <Money
          value={income - expenses}
          signed
          colored
          className="fin-text-xs fin-font-extrabold"
        />
      </div>
    </SectionCard>
  );
}

export function CashflowWidget() {
  const transactions = useFinanceStore((state) => state.transactions);
  const [period, setPeriod] = useState("6");
  const months = Number(period);
  const flow = monthlyFlow(transactions, months, DEMO_NOW);
  const totalIncome = sum(flow.map((item) => item.income));
  const totalExpenses = sum(flow.map((item) => item.expenses));
  const net = totalIncome - totalExpenses;
  const gradientId = useId().replace(/:/g, "");
  const money = useMoney();
  const width = 360;
  const height = 150;
  const topPad = 10;
  const bottomPad = 10;
  const chartHeight = height - topPad - bottomPad;
  const maxValue = Math.max(...flow.flatMap((item) => [item.income, item.expenses]), 1);
  const xAt = (index: number) =>
    flow.length <= 1 ? width / 2 : (index / (flow.length - 1)) * width;
  const yAt = (value: number) => topPad + chartHeight - (value / maxValue) * chartHeight;
  const lineFor = (key: "income" | "expenses") =>
    flow
      .map(
        (item, index) =>
          `${index === 0 ? "M" : "L"}${xAt(index).toFixed(1)},${yAt(item[key]).toFixed(1)}`,
      )
      .join(" ");
  const areaFor = (key: "income" | "expenses") =>
    `${lineFor(key)} L${width},${topPad + chartHeight} L0,${topPad + chartHeight} Z`;
  const band = flow.length > 1 ? width / (flow.length - 1) : width;

  return (
    <SectionCard
      className="fin-h-full"
      title="Cash flow"
      subtitle="How money moves in and out over time"
      action={
        <Tabs
          items={[
            { value: "6", label: "6M" },
            { value: "12", label: "12M" },
          ]}
          value={period}
          onValueChange={setPeriod}
          size="sm"
        />
      }
    >
      <div className="mini-chart-block">
        <svg
          className="mini-chart"
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          role="img"
          aria-label="Income and expenses over the selected period"
        >
          <defs>
            <linearGradient id={`income-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8FB94E" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#8FB94E" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id={`expense-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F0B67F" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#F0B67F" stopOpacity={0.03} />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((fraction) => (
            <line
              key={fraction}
              x1={0}
              x2={width}
              y1={topPad + chartHeight * fraction}
              y2={topPad + chartHeight * fraction}
              stroke="rgb(var(--ink) / 0.07)"
              strokeDasharray="3 4"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <path d={areaFor("income")} fill={`url(#income-${gradientId})`} />
          <path d={areaFor("expenses")} fill={`url(#expense-${gradientId})`} />
          <path
            d={lineFor("income")}
            fill="none"
            stroke="#8FB94E"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={lineFor("expenses")}
            fill="none"
            stroke="#F0B67F"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          {flow.map((item, index) => (
            <rect
              key={item.key}
              x={Math.max(0, xAt(index) - band / 2)}
              y={0}
              width={band}
              height={height}
              fill="transparent"
            >
              <title>{`${item.label}: income ${money(item.income)}, expenses ${money(item.expenses)}`}</title>
            </rect>
          ))}
        </svg>
        <div
          className="mini-chart-labels"
          style={{ gridTemplateColumns: `repeat(${flow.length}, 1fr)` }}
          aria-hidden
        >
          {flow.map((item) => (
            <span key={item.key}>{item.label}</span>
          ))}
        </div>
        <div className="mini-chart-legend">
          <span>
            <i className="mini-chart-dot mini-chart-dot--income" /> Income
          </span>
          <span>
            <i className="mini-chart-dot mini-chart-dot--expense" /> Expenses
          </span>
        </div>
      </div>
      <div className="fin-mt-4 fin-flex fin-flex-wrap fin-items-center fin-justify-between fin-gap-x-4 fin-gap-y-2 fin-rounded-xl fin-bg-ink-0-03 fin-px-3 fin-py-2-5">
        <div>
          <p className="fin-text-9px fin-font-medium fin-text-muted">Avg. income</p>
          <Money value={totalIncome / months} className="fin-mt-0-5 fin-block fin-text-11px fin-font-extrabold fin-text-ink" />
        </div>
        <span className="fin-hidden fin-h-6 fin-w-px fin-bg-ink-10 fin-sm-block" />
        <div>
          <p className="fin-text-9px fin-font-medium fin-text-muted">Avg. spend</p>
          <Money value={totalExpenses / months} className="fin-mt-0-5 fin-block fin-text-11px fin-font-extrabold fin-text-ink" />
        </div>
        <span className="fin-hidden fin-h-6 fin-w-px fin-bg-ink-10 fin-sm-block" />
        <div>
          <p className="fin-text-9px fin-font-medium fin-text-muted">Net flow</p>
          <Money value={net} signed colored className="fin-mt-0-5 fin-block fin-text-11px fin-font-extrabold" />
        </div>
      </div>
    </SectionCard>
  );
}

export function PerformanceWidget() {
  const transactions = useFinanceStore((state) => state.transactions);
  const [months, setMonths] = useState(6);
  const flow = monthlyFlow(transactions, months, DEMO_NOW);
  const income = sum(flow.map((item) => item.income));
  const expenses = sum(flow.map((item) => item.expenses));
  const rate = savingsRate(income, expenses);
  const best = [...flow].sort((a, b) => b.net - a.net)[0];
  const money = useMoney();
  const maxMonth = Math.max(...flow.flatMap((item) => [item.income, item.expenses]), 1);

  return (
    <SectionCard
      className="fin-h-full"
      title="Monthly performance"
      subtitle="Income, spending and net result by month"
      action={
        <div className="fin-flex fin-items-center fin-gap-2">
          <Tabs
            items={[
              { value: "6", label: "6M" },
              { value: "12", label: "12M" },
            ]}
            value={String(months)}
            onValueChange={(value) => setMonths(Number(value))}
            size="sm"
          />
          <Link
            href="/analytics"
            className="fin-hidden fin-items-center fin-gap-1 fin-text-10px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink fin-sm-flex"
          >
            Report <ArrowUpRight className="fin-h-3 fin-w-3" />
          </Link>
        </div>
      }
    >
      <div
        className="performance-chart"
        role="img"
        aria-label="Income and expenses by month, with the net result under each month"
      >
        <div className="performance-chart-legend">
          <span>
            <i className="performance-chart-dot performance-chart-dot--income" /> Income
          </span>
          <span>
            <i className="performance-chart-dot performance-chart-dot--expense" /> Expenses
          </span>
        </div>
        <div className="performance-chart-months">
          {flow.map((item) => (
            <div key={item.key} className="performance-chart-month">
              <div className="performance-chart-bars">
                <span
                  className="performance-chart-bar performance-chart-bar--income"
                  style={{ height: `${Math.max(3, (item.income / maxMonth) * 100)}%` }}
                  title={`${item.label} income: ${money(item.income)}`}
                />
                <span
                  className="performance-chart-bar performance-chart-bar--expense"
                  style={{ height: `${Math.max(3, (item.expenses / maxMonth) * 100)}%` }}
                  title={`${item.label} expenses: ${money(item.expenses)}`}
                />
              </div>
              <span className="performance-chart-label">{item.label}</span>
              <Money
                value={item.net}
                compact
                signed
                colored
                className="performance-chart-net"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="fin-mt-4 fin-flex fin-flex-wrap fin-items-center fin-justify-between fin-gap-3">
        <div className="fin-flex fin-items-center fin-gap-2">
          <span className="fin-rounded-full fin-bg-positive-15 fin-px-2-5 fin-py-1 fin-text-10px fin-font-bold fin-text-positive">
            {rate.toFixed(0)}% savings rate
          </span>
          <span className="fin-flex fin-items-center fin-gap-1 fin-text-10px fin-font-medium fin-text-muted">
            <ArrowLeftRight className="fin-h-3 fin-w-3" /> Best: {best?.label ?? "—"}
          </span>
        </div>
        <Money value={best?.net ?? 0} signed colored className="fin-text-xs fin-font-extrabold" />
      </div>
    </SectionCard>
  );
}
