"use client";

import { useMemo, useState } from "react";
import {
  differenceInCalendarDays,
  differenceInCalendarMonths,
  endOfDay,
  format,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
} from "date-fns";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  FileText,
  Landmark,
  PieChart as PieIcon,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { StatCard } from "@/components/finance/stat-card";
import { Money, useMoney } from "@/components/finance/money";
import { ChartTooltip } from "@/components/finance/chart-tooltip";
import { Select, Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import {
  balanceSeries,
  expensesIn,
  incomeIn,
  monthlyFlow,
  netWorth,
  percentChange,
  portfolioValue,
  savingsRate,
  spendingByCategory,
  type DateRange,
  type MonthlyFlow,
} from "@/lib/selectors";
import { CHART_COLORS } from "@/lib/categories";
import { downloadFile, sum } from "@/lib/utils";
import { toCsv } from "@/lib/csv";

type Preset = "30d" | "month" | "3m" | "6m" | "year" | "all" | "custom";

const PRESETS: { value: Preset; label: string }[] = [
  { value: "30d", label: "Last 30 days" },
  { value: "month", label: "This month" },
  { value: "3m", label: "Last 3 months" },
  { value: "6m", label: "Last 6 months" },
  { value: "year", label: "This year" },
  { value: "all", label: "All time" },
  { value: "custom", label: "Custom range" },
];

type MonthRow = MonthlyFlow & { savings: number };

export function AnalyticsPage() {
  const transactions = useFinanceStore((state) => state.transactions);
  const accounts = useFinanceStore((state) => state.accounts);
  const holdings = useFinanceStore((state) => state.holdings);
  const recordActivity = useFinanceStore((state) => state.recordActivity);
  const money = useMoney();
  const now = useMemo(() => new Date(), []);
  const [preset, setPreset] = useState<Preset>("6m");
  const [customStart, setCustomStart] = useState(format(subMonths(now, 6), "yyyy-MM-dd"));
  const [customEnd, setCustomEnd] = useState(format(now, "yyyy-MM-dd"));

  const range: DateRange = useMemo(() => {
    const end = endOfDay(now);
    if (preset === "30d") return { start: startOfDay(subDays(now, 29)), end };
    if (preset === "month") return { start: startOfMonth(now), end };
    if (preset === "3m") return { start: startOfMonth(subMonths(now, 2)), end };
    if (preset === "6m") return { start: startOfMonth(subMonths(now, 5)), end };
    if (preset === "year") return { start: startOfYear(now), end };
    if (preset === "custom") {
      return {
        start: startOfDay(parseISO(customStart)),
        end: endOfDay(parseISO(customEnd)),
      };
    }
    const earliest = transactions.reduce(
      (min, transaction) =>
        parseISO(transaction.date) < min ? parseISO(transaction.date) : min,
      now,
    );
    return { start: startOfDay(earliest), end };
  }, [preset, customStart, customEnd, transactions, now]);

  const spanDays = Math.max(1, differenceInCalendarDays(range.end, range.start) + 1);
  const previousRange: DateRange = {
    start: startOfDay(subDays(range.start, spanDays)),
    end: endOfDay(subDays(range.start, 1)),
  };

  const income = incomeIn(transactions, range);
  const expenses = expensesIn(transactions, range);
  const previousIncome = incomeIn(transactions, previousRange);
  const previousExpenses = expensesIn(transactions, previousRange);
  const net = income - expenses;
  const previousNet = previousIncome - previousExpenses;
  const rate = savingsRate(income, expenses);

  const monthsSpan = Math.min(
    12,
    Math.max(1, differenceInCalendarMonths(range.end, range.start) + 1),
  );
  const flow = monthlyFlow(transactions, monthsSpan, range.end).filter(
    (month) =>
      month.key >= format(range.start, "yyyy-MM") && month.key <= format(range.end, "yyyy-MM"),
  );
  const monthRows: MonthRow[] = flow.map((month) => ({
    ...month,
    savings: month.income > 0 ? ((month.income - month.expenses) / month.income) * 100 : 0,
  }));

  const categories = spendingByCategory(transactions, range);
  const totalSpent = sum(categories.map((category) => category.value));
  const chartCategories = categories.slice(0, 6).map((category, index) => ({
    ...category,
    fill: CHART_COLORS[index % CHART_COLORS.length],
  }));

  const netSeries = balanceSeries(accounts, transactions, monthsSpan, range.end).map((point) => ({
    ...point,
    value: point.value + portfolioValue(holdings),
  }));
  const currentNetWorth = netWorth(accounts, transactions, holdings);

  const columns: DataTableColumn<MonthRow>[] = [
    {
      id: "month",
      header: "Month",
      sortValue: (row) => row.key,
      cell: (row) => <span className="table-month">{row.label}</span>,
    },
    {
      id: "income",
      header: "Income",
      align: "right",
      sortValue: (row) => row.income,
      cell: (row) => <Money value={row.income} className="table-figure" />,
    },
    {
      id: "expenses",
      header: "Expenses",
      align: "right",
      sortValue: (row) => row.expenses,
      cell: (row) => <Money value={row.expenses} className="table-figure" />,
    },
    {
      id: "net",
      header: "Net",
      align: "right",
      sortValue: (row) => row.net,
      cell: (row) => <Money value={row.net} signed colored className="table-net" />,
    },
    {
      id: "savings",
      header: "Savings rate",
      align: "right",
      sortValue: (row) => row.savings,
      cell: (row) => (
        <Badge variant={row.savings >= 20 ? "positive" : row.savings >= 0 ? "warning" : "negative"}>
          {row.savings.toFixed(0)}%
        </Badge>
      ),
    },
  ];

  const exportCsv = () => {
    const rows: unknown[][] = [
      ["Finora analytics report"],
      ["Range", format(range.start, "yyyy-MM-dd"), format(range.end, "yyyy-MM-dd")],
      [],
      ["Month", "Income", "Expenses", "Net", "Savings rate"],
      ...monthRows.map((row) => [
        row.key,
        row.income.toFixed(2),
        row.expenses.toFixed(2),
        row.net.toFixed(2),
        row.savings.toFixed(1),
      ]),
      [],
      ["Category", "Spent"],
      ...categories.map((category) => [category.category, category.value.toFixed(2)]),
    ];
    downloadFile(
      `finora-analytics-${format(now, "yyyy-MM-dd")}.csv`,
      toCsv(rows),
      "text/csv",
    );
    recordActivity("exported", "Analytics", "Downloaded an analytics report");
    toast.success("Report exported", "Your CSV is ready.");
  };

  const exportPdf = () => {
    recordActivity("exported", "Analytics", "Printed an analytics report");
    toast.info("Opening print view", "Choose “Save as PDF” in the dialog.");
    window.setTimeout(() => window.print(), 250);
  };

  return (
    <div>
      <PageHeader
        title="Analytics & reports"
        description="Performance, cash flow and spending trends across any period you choose."
        breadcrumbs={[{ label: "Analytics" }]}
        actions={
          <Dropdown
            label="Download report"
            trigger={
              <>
                <Download className="icon-sm" /> Export report
              </>
            }
            triggerClassName="export-trigger"
            contentClassName="dropdown-panel-wide"
          >
            <DropdownItem icon={FileText} onSelect={exportCsv}>
              Monthly summary CSV
            </DropdownItem>
            <DropdownItem icon={FileText} onSelect={exportPdf}>
              PDF / print report
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem icon={PieIcon} onSelect={() => setPreset("year")}>
              Switch to this year
            </DropdownItem>
          </Dropdown>
        }
      />

      <div className="analytics-range-bar">
        <span className="analytics-range-label">Date range</span>
        <Select
          value={preset}
          onChange={(event) => setPreset(event.target.value as Preset)}
          className="analytics-range-select"
        >
          {PRESETS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </Select>
        {preset === "custom" ? (
          <div className="analytics-custom-range">
            <Input
              type="date"
              value={customStart}
              onChange={(event) => setCustomStart(event.target.value)}
              className="analytics-date-input"
            />
            <span className="analytics-range-sep">to</span>
            <Input
              type="date"
              value={customEnd}
              onChange={(event) => setCustomEnd(event.target.value)}
              className="analytics-date-input"
            />
          </div>
        ) : null}
        <span className="analytics-range-value">
          {format(range.start, "MMM d, yyyy")} – {format(range.end, "MMM d, yyyy")}
        </span>
      </div>

      <div className="stat-grid">
        <StatCard
          label="Income"
          value={<Money value={income} />}
          change={percentChange(income, previousIncome)}
          icon={ArrowDownLeft}
          spark={flow.map((month) => month.income)}
        />
        <StatCard
          label="Expenses"
          value={<Money value={expenses} />}
          change={percentChange(expenses, previousExpenses)}
          icon={ArrowUpRight}
          spark={flow.map((month) => month.expenses)}
          sparkColor="var(--sand)"
        />
        <StatCard
          label="Net result"
          value={<Money value={net} signed colored />}
          change={percentChange(net, previousNet)}
          icon={Wallet}
          spark={flow.map((month) => month.net)}
        />
        <StatCard
          label="Savings rate"
          value={`${rate.toFixed(0)}%`}
          hint={`Net worth ${money(currentNetWorth, { compact: true })}`}
          icon={TrendingUp}
          accent="rgb(var(--positive) / 0.2)"
        />
      </div>

      <div className="content-grid">
        <SectionCard className="analytics-card-wide" title="Income vs expenses" subtitle="Monthly comparison for the selected range">
          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart accessibilityLayer data={flow} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barGap={3}>
                <CartesianGrid vertical={false} stroke="rgb(var(--ink) / 0.06)" strokeDasharray="3 4" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "rgb(var(--muted))", fontWeight: 600 }} dy={8} />
                <YAxis hide />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgb(var(--ink) / 0.03)" }} />
                <Bar dataKey="income" name="Income" fill="#8FB94E" radius={[5, 5, 5, 5]} maxBarSize={20} />
                <Bar dataKey="expenses" name="Expenses" fill="#F0B67F" radius={[5, 5, 5, 5]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard className="analytics-card-side" title="Category breakdown" subtitle="Where spending went in this range">
          {chartCategories.length === 0 ? (
            <p className="analytics-empty">No spending in this range.</p>
          ) : (
            <div className="analytics-split">
              <div className="analytics-donut">
                <div aria-hidden className="analytics-donut-chart">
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
                <div className="analytics-donut-center">
                  <span className="analytics-donut-label">Spent</span>
                  <Money value={totalSpent} compact className="analytics-donut-value" />
                </div>
              </div>
              <div className="analytics-legend">
                {chartCategories.slice(0, 5).map((entry) => (
                  <div key={entry.category} className="analytics-legend-item">
                    <span className="analytics-legend-dot" style={{ backgroundColor: entry.fill }} />
                    <span className="analytics-legend-label">{entry.category}</span>
                    <Money value={entry.value} compact className="analytics-legend-value" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </SectionCard>
      </div>

      <div className="content-grid content-grid-spaced">
        <SectionCard className="analytics-card-wide" title="Net worth" subtitle="Cash accounts plus current portfolio value">
          <div className="net-worth-summary">
            <div>
              <p className="net-worth-value">
                <Money value={currentNetWorth} />
              </p>
              <p className="net-worth-hint">Assets minus liabilities, including sample holdings</p>
            </div>
            <Badge variant="positive">6-month view</Badge>
          </div>
          <div className="net-worth-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart accessibilityLayer data={netSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="networth-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8FB94E" stopOpacity={0.42} />
                    <stop offset="100%" stopColor="#8FB94E" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgb(var(--ink) / 0.06)" strokeDasharray="3 4" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "rgb(var(--muted))", fontWeight: 600 }} dy={8} />
                <YAxis hide />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: "rgb(var(--ink) / 0.1)" }} />
                <Area type="monotone" dataKey="value" name="Net worth" stroke="#8FB94E" strokeWidth={2.4} fill="url(#networth-fill)" activeDot={{ r: 4, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard className="analytics-card-side" title="Cash flow" subtitle="Net movement month by month">
          <div className="analytics-chart-short">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart accessibilityLayer data={flow} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="cashflow-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5F8A76" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#5F8A76" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgb(var(--ink) / 0.06)" strokeDasharray="3 4" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "rgb(var(--muted))", fontWeight: 600 }} dy={8} />
                <YAxis hide />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: "rgb(var(--ink) / 0.1)" }} />
                <Area type="monotone" dataKey="net" name="Net cash flow" stroke="#5F8A76" strokeWidth={2.4} fill="url(#cashflow-fill)" activeDot={{ r: 4, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="analytics-net-row">
            <span className="analytics-net-label">Net for range</span>
            <Money value={net} signed colored className="analytics-net-value" />
          </div>
        </SectionCard>
      </div>

      <SectionCard className="section-card-spaced" title="Monthly comparison" subtitle="Every month in the selected range">
        <DataTable
          data={monthRows}
          columns={columns}
          getRowId={(row) => row.key}
          initialSort={{ id: "month", direction: "desc" }}
          pageSize={12}
          emptyTitle="No months in range"
          emptyDescription="Choose a wider date range."
          className="data-table-borderless"
        />
      </SectionCard>

      <div className="analytics-facts">
        {[
          { icon: Landmark, label: "Accounts", value: accounts.length, hint: "Connected in this workspace" },
          { icon: Wallet, label: "Portfolio value", value: money(portfolioValue(holdings), { compact: true }), hint: "Sample holdings, no live feed" },
          { icon: TrendingUp, label: "Savings rate", value: `${rate.toFixed(0)}%`, hint: "For the selected range" },
          { icon: PieIcon, label: "Categories tracked", value: categories.length, hint: "With spending in range" },
        ].map((item) => (
          <div key={item.label} className="analytics-fact">
            <span className="analytics-fact-icon">
              <item.icon className="icon-md" />
            </span>
            <div className="analytics-fact-copy">
              <p className="analytics-fact-label">{item.label}</p>
              <p className="analytics-fact-value">{item.value}</p>
              <p className="analytics-fact-hint">{item.hint}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
