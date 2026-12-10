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
        <span className="table-date">{formatDate(transaction.date)}</span>
      ),
    },
    {
      id: "description",
      header: "Expense",
      sortValue: (transaction) => transaction.description.toLowerCase(),
      cell: (transaction) => (
        <div className="txn-desc">
          <CategoryIcon category={transaction.category} size="sm" />
          <div className="txn-desc-copy">
            <p className="table-title">{transaction.description}</p>
            <p className="table-meta">{transaction.category}</p>
          </div>
        </div>
      ),
    },
    {
      id: "account",
      header: "Account",
      sortValue: (transaction) => accountName(transaction.accountId),
      cell: (transaction) => (
        <span className="table-muted">{accountName(transaction.accountId)}</span>
      ),
      headerClassName: "col-md-up",
      className: "col-md-up",
    },
    {
      id: "amount",
      header: "Amount",
      align: "right",
      sortValue: (transaction) => transaction.amount,
      cell: (transaction) => (
        <Money value={-transaction.amount} className="table-amount money-ink" />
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
            <Button variant="soft" size="md" onClick={() => router.push("/bills")} className="btn-tight">
              <Receipt className="icon-md" /> Bills & subscriptions
            </Button>
            <Button onClick={() => router.push("/transactions?new=1")} className="btn-tight">
              <ArrowUpRight className="icon-md" /> Add expense
            </Button>
          </>
        }
      />

      <div className="stat-grid">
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

      <div className="content-grid">
        <SectionCard className="expenses-main-card" title="Spending by category" subtitle="This month, live from your transactions">
          {categories.length === 0 ? (
            <EmptyState icon={ShoppingBag} title="No spending yet" description="Add an expense to see the breakdown." compact />
          ) : (
            <div className="category-split">
              <div className="category-donut">
                <div aria-hidden className="category-donut-chart">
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
                <div className="category-donut-center">
                  <span className="category-donut-label">Spent</span>
                  <Money value={totalCategories} compact className="category-donut-value" />
                </div>
              </div>
              <div className="category-legend">
                {chartCategories.slice(0, 5).map((entry) => (
                  <div key={entry.category} className="category-legend-item">
                    <span className="category-legend-dot" style={{ backgroundColor: entry.fill }} />
                    <span className="category-legend-label">{entry.category}</span>
                    <Money value={entry.value} className="category-legend-value" />
                    <span className="category-legend-percent">
                      {((entry.value / Math.max(1, totalCategories)) * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </SectionCard>

        <SectionCard
          className="expenses-side-card"
          title="Bills & subscriptions"
          subtitle="Upcoming commitments"
          action={
            <Link href="/bills" className="section-link-plain">
              Manage
            </Link>
          }
        >
          {upcoming.length === 0 ? (
            <EmptyState icon={Receipt} title="No upcoming bills" description="Everything is paid." compact />
          ) : (
            <div className="bill-mini-list">
              {upcoming.map((bill) => {
                const status = billStatus(bill);
                return (
                  <Link key={bill.id} href="/bills" className="list-row">
                    <span className="bill-mini-icon" style={{ backgroundColor: bill.color }}>
                      {bill.kind === "subscription" ? <Repeat className="icon-sm" /> : <Receipt className="icon-sm" />}
                    </span>
                    <div className="bill-mini-copy">
                      <p className="bill-mini-name">{bill.name}</p>
                      <p className="bill-mini-date">{formatDate(bill.dueDate)}</p>
                    </div>
                    <div className="bill-mini-amount">
                      <Money value={bill.amount} className="bill-mini-money" />
                      <Badge variant={status === "overdue" ? "negative" : status === "due-soon" ? "warning" : "neutral"}>
                        {status === "due-soon" ? "soon" : status}
                      </Badge>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
          <div className="bill-mini-recurring">
            <span className="bill-mini-recurring-label">
              <CalendarClock className="icon-xs" /> Monthly recurring
            </span>
            <Money value={recurring} className="bill-mini-recurring-value" />
          </div>
        </SectionCard>
      </div>

      <div className="content-grid content-grid-spaced">
        <SectionCard className="expenses-main-card" title="Spending trend" subtitle="Six months of expenses">
          <div className="expense-trend-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart accessibilityLayer data={flow} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "rgb(var(--muted))", fontWeight: 600 }} dy={8} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgb(var(--ink) / 0.03)" }} />
                <Bar dataKey="expenses" name="Expenses" fill="#F0B67F" radius={[6, 6, 6, 6]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard className="expenses-side-card" title="Top merchants" subtitle="Where most money went">
          {merchants.length === 0 ? (
            <EmptyState icon={Store} title="No merchants yet" description="Expenses will show up here." compact />
          ) : (
            <div className="merchant-list">
              {merchants.map((merchant, index) => (
                <div key={merchant.name} className="merchant-row">
                  <span className="merchant-rank">
                    {index + 1}
                  </span>
                  <div className="merchant-copy">
                    <p className="merchant-name">{merchant.name}</p>
                    <p className="merchant-count">{merchant.count} transactions</p>
                  </div>
                  <Money value={merchant.total} className="merchant-total" />
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard
        className="section-card-spaced"
        title="Expense report"
        subtitle={`${expenseTransactions.length} expense transactions`}
        action={
          <div className="expense-report-tools">
            <Select value={category} onChange={(event) => setCategory(event.target.value)} className="expense-report-select">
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
              className="btn-tight"
            >
              <Download className="icon-sm" /> CSV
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
          className="data-table-borderless"
        />
      </SectionCard>
    </div>
  );
}
