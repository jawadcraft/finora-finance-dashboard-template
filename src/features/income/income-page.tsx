"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { endOfMonth, format, startOfMonth, subMonths } from "date-fns";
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
  ArrowDownLeft,
  ArrowUpRight,
  Briefcase,
  Building2,
  CalendarClock,
  CircleEllipsis,
  Laptop,
  MoreHorizontal,
  Pencil,
  Plus,
  Repeat,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/finance/stat-card";
import { Money, useMoney } from "@/components/finance/money";
import { ChartTooltip } from "@/components/finance/chart-tooltip";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Drawer } from "@/components/ui/drawer";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import {
  incomeByCategory,
  incomeIn,
  monthRange,
  monthlyFlow,
  percentChange,
} from "@/lib/selectors";
import { CHART_COLORS } from "@/lib/categories";
import { sum } from "@/lib/utils";
import type { IncomeSource, Transaction } from "@/lib/types";
import { IncomeSourceForm } from "./income-source-form";

const SOURCE_ICONS = {
  salary: Briefcase,
  freelance: Laptop,
  dividends: TrendingUp,
  rental: Building2,
  other: CircleEllipsis,
};

function monthlyAmount(source: IncomeSource) {
  if (source.frequency === "monthly") return source.amount;
  if (source.frequency === "biweekly") return source.amount * 2.17;
  if (source.frequency === "quarterly") return source.amount / 3;
  return source.amount / 12;
}

export function IncomePage() {
  const router = useRouter();
  const sources = useFinanceStore((state) => state.incomeSources);
  const accounts = useFinanceStore((state) => state.accounts);
  const transactions = useFinanceStore((state) => state.transactions);
  const receiveIncome = useFinanceStore((state) => state.receiveIncome);
  const updateSource = useFinanceStore((state) => state.updateIncomeSource);
  const deleteSource = useFinanceStore((state) => state.deleteIncomeSource);
  const formatDate = useDateFormatter();
  const money = useMoney();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IncomeSource | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<IncomeSource | null>(null);

  const currentRange = monthRange(new Date());
  const previousRange = monthRange(subMonths(new Date(), 1));
  const income = incomeIn(transactions, currentRange);
  const previousIncome = incomeIn(transactions, previousRange);
  const activeSources = sources.filter((source) => source.active);
  const recurring = sum(activeSources.map(monthlyAmount));
  const nextSource = [...activeSources].sort(
    (a, b) => new Date(a.nextDate).getTime() - new Date(b.nextDate).getTime(),
  )[0];
  const flow = monthlyFlow(transactions, 6);
  const average = sum(flow.map((item) => item.income)) / 6;
  const best = [...flow].sort((a, b) => b.income - a.income)[0];

  const mixRange = {
    start: startOfMonth(subMonths(new Date(), 5)),
    end: endOfMonth(new Date()),
  };
  const mix = incomeByCategory(transactions, mixRange);
  const totalMix = sum(mix.map((item) => item.value));
  const chartMix = mix.slice(0, 5).map((item, index) => ({
    ...item,
    fill: CHART_COLORS[index % CHART_COLORS.length],
  }));

  const history = useMemo(
    () =>
      transactions
        .filter((transaction) => transaction.type === "income")
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [transactions],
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
      header: "Income",
      sortValue: (transaction) => transaction.description.toLowerCase(),
      cell: (transaction) => (
        <div className="table-copy">
          <p className="table-title">{transaction.description}</p>
          <p className="table-meta">{transaction.category}</p>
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
        <Money value={transaction.amount} signed className="table-amount-positive" />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Income"
        description="Salary, freelance work, dividends and rent. Track sources and see what lands when."
        breadcrumbs={[{ label: "Income" }]}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="btn-tight"
          >
            <Plus className="icon-md" /> Add income source
          </Button>
        }
      />

      <div className="stat-grid">
        <StatCard
          label="Income this month"
          value={<Money value={income} />}
          change={percentChange(income, previousIncome)}
          icon={ArrowDownLeft}
          spark={flow.map((item) => item.income)}
        />
        <StatCard
          label="Recurring monthly"
          value={<Money value={recurring} />}
          hint={`${activeSources.length} active sources`}
          icon={Repeat}
          accent="rgb(var(--positive) / 0.2)"
        />
        <StatCard
          label="6-month average"
          value={<Money value={average} />}
          hint={`Best: ${best?.label ?? "—"} · ${best ? money(best.income, { decimals: false }) : "—"}`}
          icon={TrendingUp}
        />
        <StatCard
          label="Sources"
          value={sources.length}
          hint={`${sources.length - activeSources.length} paused`}
          icon={Wallet}
          accent="rgb(var(--sand))"
        />
      </div>

      <div className="section-heading-row">
        <h2 className="section-heading">Income sources</h2>
        <span className="section-heading-note">Next deposits at a glance</span>
      </div>

      <div className="income-grid">
        {sources.map((source) => {
          const Icon = SOURCE_ICONS[source.type];
          const { id: _id, ...sourceInput } = source;
          return (
            <Card key={source.id} className="income-card">
              <div className="income-card-head">
                <span
                  className="income-source-icon"
                  style={{ backgroundColor: source.color }}
                >
                  <Icon className="icon-md" />
                </span>
                <Dropdown
                  label={`Actions for ${source.name}`}
                  trigger={<MoreHorizontal className="icon-md" />}
                  triggerClassName="widget-menu-trigger"
                  contentClassName="dropdown-panel-medium"
                >
                  <DropdownItem
                    icon={Pencil}
                    onSelect={() => {
                      setEditing(source);
                      setFormOpen(true);
                    }}
                  >
                    Edit source
                  </DropdownItem>
                  <DropdownItem
                    icon={ArrowDownLeft}
                    disabled={!source.active}
                    onSelect={() => {
                      receiveIncome(source.id);
                      toast.success("Income recorded", `${source.name} was added to your ledger.`);
                    }}
                  >
                    Record income
                  </DropdownItem>
                  <DropdownItem
                    icon={Repeat}
                    onSelect={() => {
                      updateSource(source.id, { ...sourceInput, active: !source.active });
                      toast.success(source.active ? "Source paused" : "Source resumed");
                    }}
                  >
                    {source.active ? "Pause source" : "Resume source"}
                  </DropdownItem>
                  <DropdownSeparator />
                  <DropdownItem icon={Trash2} destructive onSelect={() => setDeleteTarget(source)}>
                    Delete source
                  </DropdownItem>
                </Dropdown>
              </div>

              <p className="income-source-name">{source.name}</p>
              <p className="income-source-meta">
                {source.type} · {source.frequency}
              </p>
              <p className="income-source-amount">
                <Money value={source.amount} />
              </p>
              <p className="income-source-next">
                Next {formatDate(source.nextDate)} · {accountName(source.accountId)}
              </p>

              <div className="income-source-foot">
                <Badge variant={source.active ? "positive" : "neutral"} dot>
                  {source.active ? "Active" : "Paused"}
                </Badge>
                <Button
                  variant="soft"
                  size="sm"
                  disabled={!source.active}
                  onClick={() => {
                    receiveIncome(source.id);
                    toast.success("Income recorded", `${source.name} was added to your ledger.`);
                  }}
                >
                  Record
                </Button>
              </div>
            </Card>
          );
        })}

        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="income-add-card"
        >
          <span className="income-add-icon">
            <Plus className="icon-md" />
          </span>
          <span className="income-add-title">Add income source</span>
          <span className="income-add-hint">Salary, freelance, dividends or rent</span>
        </button>

        <Card className="income-rhythm-card">
          <div className="income-rhythm-head">
            <span className="income-rhythm-icon">
              <CalendarClock className="icon-md" />
            </span>
            <Badge variant="accent">Recurring</Badge>
          </div>
          <div>
            <p className="income-rhythm-title">Monthly income rhythm</p>
            <p className="income-rhythm-text">
              {nextSource
                ? `Next deposit: ${nextSource.name} on ${formatDate(nextSource.nextDate)}.`
                : "No active income sources yet."}
            </p>
          </div>
          <div className="income-rhythm-value">
            <Money value={recurring} className="income-rhythm-amount" />
            <p className="income-rhythm-caption">normalized monthly income</p>
          </div>
        </Card>
      </div>

      <div className="income-charts">
        <SectionCard className="income-trend-card" title="Income trend" subtitle="What you earned over the last six months">
          <div className="income-trend-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart accessibilityLayer data={flow} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 9, fill: "rgb(var(--muted))", fontWeight: 600 }}
                  dy={8}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgb(var(--ink) / 0.03)" }} />
                <Bar dataKey="income" name="Income" fill="#8FB94E" radius={[6, 6, 6, 6]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="income-month-grid">
            {flow.slice(-4).map((item) => (
              <div key={item.key} className="income-month-card">
                <p className="income-month-label">{format(new Date(`${item.key}-02`), "MMMM")}</p>
                <Money value={item.income} className="income-month-value" />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard className="income-mix-card" title="Income mix" subtitle="Where income came from">
          {chartMix.length === 0 ? (
            <EmptyState icon={TrendingUp} title="No income recorded" description="Record income to see the mix." compact />
          ) : (
            <>
              <div className="income-mix-body">
                <div className="income-mix-donut">
                  <div aria-hidden className="income-mix-chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Tooltip content={<ChartTooltip hideLabel />} />
                        <Pie rootTabIndex={-1} data={chartMix} dataKey="value" nameKey="category" innerRadius={52} outerRadius={76} paddingAngle={3} stroke="none">
                          {chartMix.map((entry) => (
                            <Cell key={entry.category} fill={entry.fill} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="income-mix-center">
                    <span className="income-mix-center-label">Total</span>
                    <span className="income-mix-center-value">
                      {money(totalMix, { compact: true })}
                    </span>
                  </div>
                </div>
                <div className="income-mix-legend">
                  {chartMix.map((entry) => (
                    <div key={entry.category} className="income-mix-legend-item">
                      <span className="income-mix-legend-dot" style={{ backgroundColor: entry.fill }} />
                      <span className="income-mix-legend-label">{entry.category}</span>
                      <Money value={entry.value} compact className="income-mix-legend-value" />
                    </div>
                  ))}
                </div>
              </div>
              <p className="income-mix-note">
                Diversified income is healthy. Your largest source is{" "}
                <span className="income-mix-note-strong">{mix[0]?.category ?? "not recorded yet"}</span>.
              </p>
            </>
          )}
        </SectionCard>
      </div>

      <SectionCard
        className="section-card-spaced"
        title="Income history"
        subtitle={`${history.length} income transactions`}
        action={
          <button
            type="button"
            onClick={() => router.push("/transactions?type=income")}
            className="section-link"
          >
            Open ledger <ArrowUpRight className="icon-xs" />
          </button>
        }
      >
        <DataTable
          data={history}
          columns={columns}
          getRowId={(transaction) => transaction.id}
          initialSort={{ id: "date", direction: "desc" }}
          pageSize={8}
          onRowClick={(transaction) => router.push(`/transactions?q=${encodeURIComponent(transaction.description)}`)}
          emptyTitle="No income yet"
          emptyDescription="Record income from a source to build your history."
          className="data-table-borderless"
        />
      </SectionCard>

      <Drawer
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit income source" : "Add income source"}
        description="Track recurring income and record deposits in one click."
      >
        <IncomeSourceForm
          key={editing?.id ?? "new"}
          source={editing}
          onSaved={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onCancel={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name ?? "source"}?`}
        description="Past income transactions stay in your ledger. The recurring source is removed."
        confirmLabel="Delete source"
        onConfirm={() => {
          if (deleteTarget) {
            deleteSource(deleteTarget.id);
            toast.success("Income source deleted");
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
