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
    <div className="flex items-start justify-between gap-4 border-b border-ink/[0.06] py-2.5 last:border-0">
      <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
        {label}
      </span>
      <span className="text-right text-[11px] font-semibold text-ink">{children}</span>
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
        className="h-full"
        title="Last Transactions"
        subtitle="Your most recent money movements"
        action={
          <Link
            href="/transactions"
            className="flex items-center gap-1 text-[10px] font-bold text-muted transition hover:text-ink"
          >
            View all <ArrowUpRight className="h-3 w-3" />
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
          <div className="divide-y divide-ink/[0.05]">
            {recent.map((transaction) => {
              const signed =
                transaction.type === "income"
                  ? transaction.amount
                  : transaction.type === "expense"
                    ? -transaction.amount
                    : -transaction.amount;
              return (
                <div key={transaction.id} className="flex items-center gap-2.5 py-2.5">
                  <CategoryIcon category={transaction.category} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-bold text-ink">
                      {transaction.description}
                    </p>
                    <p className="mt-0.5 truncate text-[9px] font-medium text-muted">
                      {formatDate(transaction.date)} · {transaction.category}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <Money
                      value={signed}
                      signed={transaction.type === "income"}
                      className={cn(
                        "block text-[11px] font-extrabold",
                        transaction.type === "income" && "text-positive",
                        transaction.type === "transfer" && "text-muted",
                      )}
                    />
                    <p className="mt-0.5 text-[8px] font-medium text-muted">
                      {accountName(transaction.accountId)}
                    </p>
                  </div>
                  <Dropdown
                    label={`Actions for ${transaction.description}`}
                    trigger={<MoreHorizontal className="h-3.5 w-3.5" />}
                    triggerClassName="h-7 w-7 text-muted hover:bg-ink/5 hover:text-ink"
                    contentClassName="w-44"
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
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setDetail(null);
                  router.push(`/transactions?edit=${detail.id}`);
                }}
              >
                <Pencil className="h-3.5 w-3.5" /> Edit transaction
              </Button>
            </>
          ) : null
        }
      >
        {detail ? (
          <div>
            <div className="flex flex-col items-center rounded-3xl bg-surface-2 py-6">
              <CategoryIcon category={detail.category} size="lg" />
              <p className="mt-3 text-2xl font-extrabold tracking-tightest text-ink">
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
              <p className="mt-1 text-xs font-medium text-muted">{detail.description}</p>
              <div className="mt-3 flex items-center gap-1.5">
                <Badge variant="accent">{detail.type}</Badge>
                <Badge variant={detail.status === "cleared" ? "positive" : "warning"}>
                  {detail.status}
                </Badge>
              </div>
            </div>
            <div className="mt-4">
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
      className="h-full"
      title="Expenses & Income"
      subtitle="This month at a glance"
      action={
        <Link
          href="/analytics"
          className="flex items-center gap-1 text-[10px] font-bold text-muted transition hover:text-ink"
        >
          Details <ArrowUpRight className="h-3 w-3" />
        </Link>
      }
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[32px] font-extrabold leading-none tracking-tightest text-ink">
            {expenseShare.toFixed(0)}%
          </p>
          <p className="mt-1 text-[10px] font-semibold text-muted">Expenses</p>
        </div>
        <div className="text-right">
          <p className="text-[32px] font-extrabold leading-none tracking-tightest text-ink">
            {incomeShare.toFixed(0)}%
          </p>
          <p className="mt-1 text-[10px] font-semibold text-muted">Income</p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold">
            <span className="text-muted">Expenses</span>
            <Money value={expenses} className="text-ink" />
          </div>
          <Progress value={expenseShare} color="#8FB94E" thickness="lg" label="Expense share of monthly activity" />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold">
            <span className="text-muted">Income</span>
            <Money value={income} className="text-ink" />
          </div>
          <Progress value={incomeShare} color="#F0B67F" thickness="lg" label="Income share of monthly activity" />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between rounded-2xl bg-ink/[0.03] px-3 py-2.5">
        <span className="text-[10px] font-semibold text-muted">Net this month</span>
        <Money
          value={income - expenses}
          signed
          colored
          className="text-xs font-extrabold"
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
      className="h-full"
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
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl bg-ink/[0.03] px-3 py-2.5">
        <div>
          <p className="text-[9px] font-medium text-muted">Avg. income</p>
          <Money value={totalIncome / months} className="mt-0.5 block text-[11px] font-extrabold text-ink" />
        </div>
        <span className="hidden h-6 w-px bg-ink/10 sm:block" />
        <div>
          <p className="text-[9px] font-medium text-muted">Avg. spend</p>
          <Money value={totalExpenses / months} className="mt-0.5 block text-[11px] font-extrabold text-ink" />
        </div>
        <span className="hidden h-6 w-px bg-ink/10 sm:block" />
        <div>
          <p className="text-[9px] font-medium text-muted">Net flow</p>
          <Money value={net} signed colored className="mt-0.5 block text-[11px] font-extrabold" />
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
      className="h-full"
      title="Monthly performance"
      subtitle="Income, spending and net result by month"
      action={
        <div className="flex items-center gap-2">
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
            className="hidden items-center gap-1 text-[10px] font-bold text-muted transition hover:text-ink sm:flex"
          >
            Report <ArrowUpRight className="h-3 w-3" />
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
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-positive/15 px-2.5 py-1 text-[10px] font-bold text-positive">
            {rate.toFixed(0)}% savings rate
          </span>
          <span className="flex items-center gap-1 text-[10px] font-medium text-muted">
            <ArrowLeftRight className="h-3 w-3" /> Best: {best?.label ?? "—"}
          </span>
        </div>
        <Money value={best?.net ?? 0} signed colored className="text-xs font-extrabold" />
      </div>
    </SectionCard>
  );
}
