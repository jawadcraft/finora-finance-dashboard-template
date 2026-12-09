"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format, subMonths } from "date-fns";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import {
  ArrowUpRight,
  CalendarClock,
  Download,
  Receipt,
  Repeat,
  ShoppingBag,
  Store,
  TrendingDown,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/input";
import { StatCard } from "@/components/finance/stat-card";
import { CategoryIcon } from "@/components/finance/icons";
import { Money } from "@/components/finance/money";
import { ChartTooltip } from "@/components/finance/chart-tooltip";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import {
  averageMonthlyExpenses,
  billStatus,
  expensesIn,
  monthRange,
  monthlyFlow,
  monthlyRecurringTotal,
  percentChange,
  spendingByCategory,
  topMerchants,
  upcomingBills,
} from "@/lib/selectors";
import { CHART_COLORS } from "@/lib/categories";
import { downloadFile, sum } from "@/lib/utils";
import { transactionsToCsv } from "@/lib/csv";
import type { Transaction } from "@/lib/types";

export function ExpensesPage() {
  const router = useRouter();
  const transactions = useFinanceStore((state) => state.transactions);
  const accounts = useFinanceStore((state) => state.accounts);
  const bills = useFinanceStore((state) => state.bills);
  const recordActivity = useFinanceStore((state) => state.recordActivity);
  const formatDate = useDateFormatter();
  const [category, setCategory] = useState("all");

  const range = monthRange(new Date());
  const previous = monthRange(subMonths(new Date(), 1));
  const expenses = expensesIn(transactions, range);
  const previousExpenses = expensesIn(transactions, previous);
  const average = averageMonthlyExpenses(transactions, 6);
  const recurring = monthlyRecurringTotal(bills);
  const categories = spendingByCategory(transactions, range);
  const totalCategories = sum(categories.map((item) => item.value));
  const chartCategories = categories.slice(0, 6).map((item, index) => ({
    ...item,
    fill: CHART_COLORS[index % CHART_COLORS.length],
  }));
  const flow = monthlyFlow(transactions, 6);
  const merchants = topMerchants(transactions, 5);
  const upcoming = upcomingBills(bills).slice(0, 4);

  const expenseTransactions = useMemo(
    () =>
      transactions
        .filter((transaction) => transaction.type === "expense")
        .filter((transaction) => category === "all" || transaction.category === category)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [transactions, category],
  );

  const accountName = (id: string) =>
    accounts.find((account) => account.id === id)?.name ?? "Account";

  const columns: DataTableColumn<Transaction>[] = [
    {
      id: "date",
      header: "Date",
      sortValue: (transaction) => new Date(transaction.date).getTime(),
      cell: (transaction) => (
        <span className="whitespace-nowrap text-[10px] font-semibold text-muted">
          {formatDate(transaction.date)}
        </span>
      ),
    },
    {
      id: "description",
      header: "Expense",
      sortValue: (transaction) => transaction.description.toLowerCase(),
      cell: (transaction) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <CategoryIcon category={transaction.category} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold text-ink">{transaction.description}</p>
            <p className="truncate text-[9px] text-muted">{transaction.category}</p>
          </div>
        </div>
      ),
    },
    {
      id: "account",
      header: "Account",
      sortValue: (transaction) => accountName(transaction.accountId),
      cell: (transaction) => (
        <span className="whitespace-nowrap text-[10px] font-medium text-muted">
          {accountName(transaction.accountId)}
        </span>
      ),
      headerClassName: "hidden md:table-cell",
      className: "hidden md:table-cell",
    },
    {
      id: "amount",
      header: "Amount",
      align: "right",
      sortValue: (transaction) => transaction.amount,
      cell: (transaction) => (
        <Money value={-transaction.amount} className="text-[11px] font-extrabold text-ink" />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Expenses"
        description="Where your money goes, what repeats, and what to review next."
        breadcrumbs={[{ label: "Expenses" }]}
        actions={
          <>
            <Button variant="soft" size="md" onClick={() => router.push("/bills")} className="gap-1.5">
              <Receipt className="h-4 w-4" /> Bills & subscriptions
            </Button>
            <Button onClick={() => router.push("/transactions?new=1")} className="gap-1.5">
              <ArrowUpRight className="h-4 w-4" /> Add expense
            </Button>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Expenses this month"
          value={<Money value={expenses} />}
          change={percentChange(expenses, previousExpenses)}
          icon={ArrowUpRight}
          spark={flow.map((item) => item.expenses)}
          sparkColor="var(--sand)"
        />
        <StatCard label="6-month average" value={<Money value={average} />} hint="Monthly spend" icon={TrendingDown} />
        <StatCard label="Recurring commitments" value={<Money value={recurring} />} hint={`${bills.length} bills & subscriptions`} icon={Repeat} />
        <StatCard
          label="Top category"
          value={categories[0]?.category ?? "—"}
          hint={categories[0] ? `${((categories[0].value / Math.max(1, totalCategories)) * 100).toFixed(0)}% of this month` : "No spending yet"}
          icon={ShoppingBag}
          accent="rgb(var(--sand))"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <SectionCard className="xl:col-span-7" title="Spending by category" subtitle="This month, live from your transactions">
          {categories.length === 0 ? (
            <EmptyState icon={ShoppingBag} title="No spending yet" description="Add an expense to see the breakdown." compact />
          ) : (
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <div className="relative h-[190px] w-[190px] shrink-0">
                <div aria-hidden className="h-full w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Tooltip content={<ChartTooltip hideLabel />} />
                      <Pie rootTabIndex={-1} data={chartCategories} dataKey="value" nameKey="category" innerRadius={58} outerRadius={85} paddingAngle={3} stroke="none">
                        {chartCategories.map((entry) => (
                          <Cell key={entry.category} fill={entry.fill} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[9px] text-muted">Spent</span>
                  <Money value={totalCategories} compact className="text-sm font-extrabold text-ink" />
                </div>
              </div>
              <div className="min-w-0 flex-1 space-y-2.5">
                {chartCategories.slice(0, 5).map((entry) => (
                  <div key={entry.category} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: entry.fill }} />
                    <span className="min-w-0 flex-1 truncate text-[10px] font-medium text-muted">{entry.category}</span>
                    <Money value={entry.value} className="text-[10px] font-bold text-ink" />
                    <span className="w-8 text-right text-[9px] text-muted">
                      {((entry.value / Math.max(1, totalCategories)) * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </SectionCard>

        <SectionCard
          className="xl:col-span-5"
          title="Bills & subscriptions"
          subtitle="Upcoming commitments"
          action={
            <Link href="/bills" className="text-[10px] font-bold text-muted transition hover:text-ink">
              Manage
            </Link>
          }
        >
          {upcoming.length === 0 ? (
            <EmptyState icon={Receipt} title="No upcoming bills" description="Everything is paid." compact />
          ) : (
            <div className="space-y-1">
              {upcoming.map((bill) => {
                const status = billStatus(bill);
                return (
                  <Link key={bill.id} href="/bills" className="flex items-center gap-2.5 rounded-2xl px-1.5 py-2.5 transition hover:bg-ink/[0.03]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#14201A]" style={{ backgroundColor: bill.color }}>
                      {bill.kind === "subscription" ? <Repeat className="h-3.5 w-3.5" /> : <Receipt className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold text-ink">{bill.name}</p>
                      <p className="text-[9px] text-muted">{formatDate(bill.dueDate)}</p>
                    </div>
                    <div className="text-right">
                      <Money value={bill.amount} className="block text-[10px] font-extrabold text-ink" />
                      <Badge variant={status === "overdue" ? "negative" : status === "due-soon" ? "warning" : "neutral"}>
                        {status === "due-soon" ? "soon" : status}
                      </Badge>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
          <div className="mt-3 flex items-center justify-between rounded-2xl bg-ink/[0.03] px-3 py-2.5">
            <span className="flex items-center gap-1.5 text-[9px] font-semibold text-muted">
              <CalendarClock className="h-3 w-3" /> Monthly recurring
            </span>
            <Money value={recurring} className="text-[10px] font-extrabold text-ink" />
          </div>
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <SectionCard className="xl:col-span-7" title="Spending trend" subtitle="Six months of expenses">
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart accessibilityLayer data={flow} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "rgb(var(--muted))", fontWeight: 600 }} dy={8} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgb(var(--ink) / 0.03)" }} />
                <Bar dataKey="expenses" name="Expenses" fill="#F0B67F" radius={[6, 6, 6, 6]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard className="xl:col-span-5" title="Top merchants" subtitle="Where most money went">
          {merchants.length === 0 ? (
            <EmptyState icon={Store} title="No merchants yet" description="Expenses will show up here." compact />
          ) : (
            <div className="space-y-3">
              {merchants.map((merchant, index) => (
                <div key={merchant.name} className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink/[0.04] text-[9px] font-extrabold text-muted">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10px] font-bold text-ink">{merchant.name}</p>
                    <p className="text-[8px] text-muted">{merchant.count} transactions</p>
                  </div>
                  <Money value={merchant.total} className="text-[10px] font-extrabold text-ink" />
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard
        className="mt-4"
        title="Expense report"
        subtitle={`${expenseTransactions.length} expense transactions`}
        action={
          <div className="flex items-center gap-2">
            <Select value={category} onChange={(event) => setCategory(event.target.value)} className="h-8 w-36 rounded-full py-0 text-[10px]">
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item.category} value={item.category}>
                  {item.category}
                </option>
              ))}
            </Select>
            <Button
              variant="soft"
              size="sm"
              onClick={() => {
                downloadFile(
                  `finora-expenses-${format(new Date(), "yyyy-MM-dd")}.csv`,
                  transactionsToCsv(expenseTransactions, accounts),
                  "text/csv",
                );
                recordActivity("exported", "Expenses", `Exported ${expenseTransactions.length} expenses`);
                toast.success("Expense report exported");
              }}
              className="gap-1.5"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </Button>
          </div>
        }
      >
        <DataTable
          data={expenseTransactions}
          columns={columns}
          getRowId={(transaction) => transaction.id}
          initialSort={{ id: "date", direction: "desc" }}
          pageSize={8}
          onRowClick={(transaction) => router.push(`/transactions?q=${encodeURIComponent(transaction.description)}`)}
          emptyTitle="No expenses match"
          emptyDescription="Try another category or add an expense."
          className="border-0"
        />
      </SectionCard>
    </div>
  );
}
