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
        <span className="fin-whitespace-nowrap fin-text-10px fin-font-semibold fin-text-muted">
          {formatDate(transaction.date)}
        </span>
      ),
    },
    {
      id: "description",
      header: "Income",
      sortValue: (transaction) => transaction.description.toLowerCase(),
      cell: (transaction) => (
        <div className="fin-min-w-0">
          <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">{transaction.description}</p>
          <p className="fin-truncate fin-text-9px fin-text-muted">{transaction.category}</p>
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
        <Money value={transaction.amount} signed className="fin-text-11px fin-font-extrabold fin-text-positive" />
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
            className="fin-gap-1-5"
          >
            <Plus className="fin-h-4 fin-w-4" /> Add income source
          </Button>
        }
      />

      <div className="fin-mb-4 fin-grid fin-grid-cols-1 fin-gap-3 fin-sm-grid-cols-2 fin-xl-grid-cols-4">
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

      <div className="fin-mb-4 fin-flex fin-items-center fin-justify-between fin-gap-2">
        <h2 className="fin-text-sm fin-font-extrabold fin-text-ink">Income sources</h2>
        <span className="fin-text-10px fin-text-muted">Next deposits at a glance</span>
      </div>

      <div className="fin-grid fin-grid-cols-1 fin-gap-3 fin-md-grid-cols-2 fin-xl-grid-cols-3">
        {sources.map((source) => {
          const Icon = SOURCE_ICONS[source.type];
          const { id: _id, ...sourceInput } = source;
          return (
            <Card key={source.id} className="fin-p-5">
              <div className="fin-flex fin-items-start fin-justify-between">
                <span
                  className="fin-flex fin-h-10 fin-w-10 fin-items-center fin-justify-center fin-rounded-2xl fin-text-14201a"
                  style={{ backgroundColor: source.color }}
                >
                  <Icon className="fin-h-4 fin-w-4" />
                </span>
                <Dropdown
                  label={`Actions for ${source.name}`}
                  trigger={<MoreHorizontal className="fin-h-4 fin-w-4" />}
                  triggerClassName="fin-h-8 fin-w-8 fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink"
                  contentClassName="fin-w-48"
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

              <p className="fin-mt-4 fin-truncate fin-text-12px fin-font-extrabold fin-text-ink">{source.name}</p>
              <p className="fin-mt-0-5 fin-text-9px fin-font-medium fin-capitalize fin-text-muted">
                {source.type} · {source.frequency}
              </p>
              <p className="fin-mt-3 fin-text-xl fin-font-extrabold fin-tracking-tight fin-text-ink">
                <Money value={source.amount} />
              </p>
              <p className="fin-mt-1 fin-text-9px fin-text-muted">
                Next {formatDate(source.nextDate)} · {accountName(source.accountId)}
              </p>

              <div className="fin-mt-4 fin-flex fin-items-center fin-justify-between fin-gap-2">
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
          className="fin-flex fin-min-h-210px fin-flex-col fin-items-center fin-justify-center fin-gap-2 fin-rounded-card fin-border fin-border-dashed fin-border-ink-15 fin-bg-surface-50 fin-text-muted fin-transition fin-hover-border-accent-strong-50 fin-hover-bg-accent-0-04 fin-hover-text-ink"
        >
          <span className="fin-flex fin-h-10 fin-w-10 fin-items-center fin-justify-center fin-rounded-full fin-bg-ink-0-04">
            <Plus className="fin-h-4 fin-w-4" />
          </span>
          <span className="fin-text-11px fin-font-bold">Add income source</span>
          <span className="fin-text-9px">Salary, freelance, dividends or rent</span>
        </button>

        <Card className="fin-flex fin-min-h-210px fin-flex-col fin-justify-between fin-p-5">
          <div className="fin-flex fin-items-start fin-justify-between">
            <span className="fin-flex fin-h-10 fin-w-10 fin-items-center fin-justify-center fin-rounded-2xl fin-bg-accent fin-text-14201a">
              <CalendarClock className="fin-h-4 fin-w-4" />
            </span>
            <Badge variant="accent">Recurring</Badge>
          </div>
          <div>
            <p className="fin-text-12px fin-font-extrabold fin-text-ink">Monthly income rhythm</p>
            <p className="fin-mt-1 fin-text-9px fin-leading-4 fin-text-muted">
              {nextSource
                ? `Next deposit: ${nextSource.name} on ${formatDate(nextSource.nextDate)}.`
                : "No active income sources yet."}
            </p>
          </div>
          <div className="fin-mt-3">
            <Money value={recurring} className="fin-text-xl fin-font-extrabold fin-text-ink" />
            <p className="fin-text-9px fin-text-muted">normalized monthly income</p>
          </div>
        </Card>
      </div>

      <div className="fin-mt-4 fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <SectionCard className="fin-xl-col-span-7" title="Income trend" subtitle="What you earned over the last six months">
          <div className="fin-h-250px">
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
          <div className="fin-mt-3 fin-grid fin-grid-cols-2 fin-gap-2 fin-sm-grid-cols-4">
            {flow.slice(-4).map((item) => (
              <div key={item.key} className="fin-rounded-2xl fin-bg-ink-0-03 fin-px-3 fin-py-2">
                <p className="fin-text-9px fin-font-medium fin-text-muted">{format(new Date(`${item.key}-02`), "MMMM")}</p>
                <Money value={item.income} className="fin-mt-0-5 fin-block fin-text-11px fin-font-extrabold fin-text-ink" />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard className="fin-xl-col-span-5" title="Income mix" subtitle="Where income came from">
          {chartMix.length === 0 ? (
            <EmptyState icon={TrendingUp} title="No income recorded" description="Record income to see the mix." compact />
          ) : (
            <>
              <div className="fin-flex fin-items-center fin-gap-4">
                <div className="fin-relative fin-h-170px fin-w-170px fin-shrink-0">
                  <div aria-hidden className="fin-h-full fin-w-full">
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
                  <div className="fin-pointer-events-none fin-absolute fin-inset-0 fin-flex fin-flex-col fin-items-center fin-justify-center">
                    <span className="fin-text-9px fin-text-muted">Total</span>
                    <span className="fin-money fin-text-xs fin-font-extrabold fin-text-ink">
                      {money(totalMix, { compact: true })}
                    </span>
                  </div>
                </div>
                <div className="fin-min-w-0 fin-flex-1 fin-space-y-2">
                  {chartMix.map((entry) => (
                    <div key={entry.category} className="fin-flex fin-items-center fin-gap-2">
                      <span className="fin-h-1-5 fin-w-1-5 fin-shrink-0 fin-rounded-full" style={{ backgroundColor: entry.fill }} />
                      <span className="fin-min-w-0 fin-flex-1 fin-truncate fin-text-9px fin-font-medium fin-text-muted">{entry.category}</span>
                      <Money value={entry.value} compact className="fin-text-9px fin-font-bold fin-text-ink" />
                    </div>
                  ))}
                </div>
              </div>
              <p className="fin-mt-4 fin-rounded-2xl fin-bg-positive-10 fin-px-3 fin-py-2 fin-text-9px fin-leading-4 fin-text-muted">
                Diversified income is healthy. Your largest source is{" "}
                <span className="fin-font-bold fin-text-ink">{mix[0]?.category ?? "not recorded yet"}</span>.
              </p>
            </>
          )}
        </SectionCard>
      </div>

      <SectionCard
        className="fin-mt-4"
        title="Income history"
        subtitle={`${history.length} income transactions`}
        action={
          <button
            type="button"
            onClick={() => router.push("/transactions?type=income")}
            className="fin-flex fin-items-center fin-gap-1 fin-text-10px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink"
          >
            Open ledger <ArrowUpRight className="fin-h-3 fin-w-3" />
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
          className="fin-border-0"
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
