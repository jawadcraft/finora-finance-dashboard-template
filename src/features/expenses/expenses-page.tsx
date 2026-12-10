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
        <span className="fin-whitespace-nowrap fin-text-10px fin-font-semibold fin-text-muted">
          {formatDate(transaction.date)}
        </span>
      ),
    },
    {
      id: "description",
      header: "Expense",
      sortValue: (transaction) => transaction.description.toLowerCase(),
      cell: (transaction) => (
        <div className="fin-flex fin-min-w-0 fin-items-center fin-gap-2-5">
          <CategoryIcon category={transaction.category} size="sm" />
          <div className="fin-min-w-0">
            <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">{transaction.description}</p>
            <p className="fin-truncate fin-text-9px fin-text-muted">{transaction.category}</p>
          </div>
        </div>
      ),
    },
    {
      id: "account",
      header: "Account",
      sortValue: (transaction) => accountName(transaction.accountId),
      cell: (transaction) => (
        <span className="fin-whitespace-nowrap fin-text-10px fin-font-medium fin-text-muted">
          {accountName(transaction.accountId)}
        </span>
      ),
      headerClassName: "fin-hidden fin-md-table-cell",
      className: "fin-hidden fin-md-table-cell",
    },
    {
      id: "amount",
      header: "Amount",
      align: "right",
      sortValue: (transaction) => transaction.amount,
      cell: (transaction) => (
        <Money value={-transaction.amount} className="fin-text-11px fin-font-extrabold fin-text-ink" />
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
            <Button variant="soft" size="md" onClick={() => router.push("/bills")} className="fin-gap-1-5">
              <Receipt className="fin-h-4 fin-w-4" /> Bills & subscriptions
            </Button>
            <Button onClick={() => router.push("/transactions?new=1")} className="fin-gap-1-5">
              <ArrowUpRight className="fin-h-4 fin-w-4" /> Add expense
            </Button>
          </>
        }
      />

      <div className="fin-mb-4 fin-grid fin-grid-cols-1 fin-gap-3 fin-sm-grid-cols-2 fin-xl-grid-cols-4">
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

      <div className="fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <SectionCard className="fin-xl-col-span-7" title="Spending by category" subtitle="This month, live from your transactions">
          {categories.length === 0 ? (
            <EmptyState icon={ShoppingBag} title="No spending yet" description="Add an expense to see the breakdown." compact />
          ) : (
            <div className="fin-flex fin-flex-col fin-items-center fin-gap-5 fin-sm-flex-row">
              <div className="fin-relative fin-h-190px fin-w-190px fin-shrink-0">
                <div aria-hidden className="fin-h-full fin-w-full">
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
                <div className="fin-pointer-events-none fin-absolute fin-inset-0 fin-flex fin-flex-col fin-items-center fin-justify-center">
                  <span className="fin-text-9px fin-text-muted">Spent</span>
                  <Money value={totalCategories} compact className="fin-text-sm fin-font-extrabold fin-text-ink" />
                </div>
              </div>
              <div className="fin-min-w-0 fin-flex-1 fin-space-y-2-5">
                {chartCategories.slice(0, 5).map((entry) => (
                  <div key={entry.category} className="fin-flex fin-items-center fin-gap-2">
                    <span className="fin-h-1-5 fin-w-1-5 fin-shrink-0 fin-rounded-full" style={{ backgroundColor: entry.fill }} />
                    <span className="fin-min-w-0 fin-flex-1 fin-truncate fin-text-10px fin-font-medium fin-text-muted">{entry.category}</span>
                    <Money value={entry.value} className="fin-text-10px fin-font-bold fin-text-ink" />
                    <span className="fin-w-8 fin-text-right fin-text-9px fin-text-muted">
                      {((entry.value / Math.max(1, totalCategories)) * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </SectionCard>

        <SectionCard
          className="fin-xl-col-span-5"
          title="Bills & subscriptions"
          subtitle="Upcoming commitments"
          action={
            <Link href="/bills" className="fin-text-10px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink">
              Manage
            </Link>
          }
        >
          {upcoming.length === 0 ? (
            <EmptyState icon={Receipt} title="No upcoming bills" description="Everything is paid." compact />
          ) : (
            <div className="fin-space-y-1">
              {upcoming.map((bill) => {
                const status = billStatus(bill);
                return (
                  <Link key={bill.id} href="/bills" className="fin-flex fin-items-center fin-gap-2-5 fin-rounded-2xl fin-px-1-5 fin-py-2-5 fin-transition fin-hover-bg-ink-0-03">
                    <span className="fin-flex fin-h-9 fin-w-9 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl fin-text-14201a" style={{ backgroundColor: bill.color }}>
                      {bill.kind === "subscription" ? <Repeat className="fin-h-3-5 fin-w-3-5" /> : <Receipt className="fin-h-3-5 fin-w-3-5" />}
                    </span>
                    <div className="fin-min-w-0 fin-flex-1">
                      <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">{bill.name}</p>
                      <p className="fin-text-9px fin-text-muted">{formatDate(bill.dueDate)}</p>
                    </div>
                    <div className="fin-text-right">
                      <Money value={bill.amount} className="fin-block fin-text-10px fin-font-extrabold fin-text-ink" />
                      <Badge variant={status === "overdue" ? "negative" : status === "due-soon" ? "warning" : "neutral"}>
                        {status === "due-soon" ? "soon" : status}
                      </Badge>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
          <div className="fin-mt-3 fin-flex fin-items-center fin-justify-between fin-rounded-2xl fin-bg-ink-0-03 fin-px-3 fin-py-2-5">
            <span className="fin-flex fin-items-center fin-gap-1-5 fin-text-9px fin-font-semibold fin-text-muted">
              <CalendarClock className="fin-h-3 fin-w-3" /> Monthly recurring
            </span>
            <Money value={recurring} className="fin-text-10px fin-font-extrabold fin-text-ink" />
          </div>
        </SectionCard>
      </div>

      <div className="fin-mt-4 fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <SectionCard className="fin-xl-col-span-7" title="Spending trend" subtitle="Six months of expenses">
          <div className="fin-h-240px">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart accessibilityLayer data={flow} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "rgb(var(--muted))", fontWeight: 600 }} dy={8} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgb(var(--ink) / 0.03)" }} />
                <Bar dataKey="expenses" name="Expenses" fill="#F0B67F" radius={[6, 6, 6, 6]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard className="fin-xl-col-span-5" title="Top merchants" subtitle="Where most money went">
          {merchants.length === 0 ? (
            <EmptyState icon={Store} title="No merchants yet" description="Expenses will show up here." compact />
          ) : (
            <div className="fin-space-y-3">
              {merchants.map((merchant, index) => (
                <div key={merchant.name} className="fin-flex fin-items-center fin-gap-2-5">
                  <span className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-lg fin-bg-ink-0-04 fin-text-9px fin-font-extrabold fin-text-muted">
                    {index + 1}
                  </span>
                  <div className="fin-min-w-0 fin-flex-1">
                    <p className="fin-truncate fin-text-10px fin-font-bold fin-text-ink">{merchant.name}</p>
                    <p className="fin-text-8px fin-text-muted">{merchant.count} transactions</p>
                  </div>
                  <Money value={merchant.total} className="fin-text-10px fin-font-extrabold fin-text-ink" />
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard
        className="fin-mt-4"
        title="Expense report"
        subtitle={`${expenseTransactions.length} expense transactions`}
        action={
          <div className="fin-flex fin-items-center fin-gap-2">
            <Select value={category} onChange={(event) => setCategory(event.target.value)} className="fin-h-8 fin-w-36 fin-rounded-full fin-py-0 fin-text-10px">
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
              className="fin-gap-1-5"
            >
              <Download className="fin-h-3-5 fin-w-3-5" /> CSV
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
          className="fin-border-0"
        />
      </SectionCard>
    </div>
  );
}
