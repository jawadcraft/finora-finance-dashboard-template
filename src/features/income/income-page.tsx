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
        <span className="whitespace-nowrap text-[10px] font-semibold text-muted">
          {formatDate(transaction.date)}
        </span>
      ),
    },
    {
      id: "description",
      header: "Income",
      sortValue: (transaction) => transaction.description.toLowerCase(),
      cell: (transaction) => (
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold text-ink">{transaction.description}</p>
          <p className="truncate text-[9px] text-muted">{transaction.category}</p>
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
        <Money value={transaction.amount} signed className="text-[11px] font-extrabold text-positive" />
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
            className="gap-1.5"
          >
            <Plus className="h-4 w-4" /> Add income source
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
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

      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-sm font-extrabold text-ink">Income sources</h2>
        <span className="text-[10px] text-muted">Next deposits at a glance</span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {sources.map((source) => {
          const Icon = SOURCE_ICONS[source.type];
          const { id: _id, ...sourceInput } = source;
          return (
            <Card key={source.id} className="p-5">
              <div className="flex items-start justify-between">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-2xl text-[#14201A]"
                  style={{ backgroundColor: source.color }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <Dropdown
                  label={`Actions for ${source.name}`}
                  trigger={<MoreHorizontal className="h-4 w-4" />}
                  triggerClassName="h-8 w-8 text-muted hover:bg-ink/5 hover:text-ink"
                  contentClassName="w-48"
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

              <p className="mt-4 truncate text-[12px] font-extrabold text-ink">{source.name}</p>
              <p className="mt-0.5 text-[9px] font-medium capitalize text-muted">
                {source.type} · {source.frequency}
              </p>
              <p className="mt-3 text-xl font-extrabold tracking-tight text-ink">
                <Money value={source.amount} />
              </p>
              <p className="mt-1 text-[9px] text-muted">
                Next {formatDate(source.nextDate)} · {accountName(source.accountId)}
              </p>

              <div className="mt-4 flex items-center justify-between gap-2">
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
          className="flex min-h-[210px] flex-col items-center justify-center gap-2 rounded-card border border-dashed border-ink/15 bg-surface/50 text-muted transition hover:border-accent-strong/50 hover:bg-accent/[0.04] hover:text-ink"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/[0.04]">
            <Plus className="h-4 w-4" />
          </span>
          <span className="text-[11px] font-bold">Add income source</span>
          <span className="text-[9px]">Salary, freelance, dividends or rent</span>
        </button>

        <Card className="flex min-h-[210px] flex-col justify-between p-5">
          <div className="flex items-start justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-[#14201A]">
              <CalendarClock className="h-4 w-4" />
            </span>
            <Badge variant="accent">Recurring</Badge>
          </div>
          <div>
            <p className="text-[12px] font-extrabold text-ink">Monthly income rhythm</p>
            <p className="mt-1 text-[9px] leading-4 text-muted">
              {nextSource
                ? `Next deposit: ${nextSource.name} on ${formatDate(nextSource.nextDate)}.`
                : "No active income sources yet."}
            </p>
          </div>
          <div className="mt-3">
            <Money value={recurring} className="text-xl font-extrabold text-ink" />
            <p className="text-[9px] text-muted">normalized monthly income</p>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <SectionCard className="xl:col-span-7" title="Income trend" subtitle="What you earned over the last six months">
          <div className="h-[250px]">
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
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {flow.slice(-4).map((item) => (
              <div key={item.key} className="rounded-2xl bg-ink/[0.03] px-3 py-2">
                <p className="text-[9px] font-medium text-muted">{format(new Date(`${item.key}-02`), "MMMM")}</p>
                <Money value={item.income} className="mt-0.5 block text-[11px] font-extrabold text-ink" />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard className="xl:col-span-5" title="Income mix" subtitle="Where income came from">
          {chartMix.length === 0 ? (
            <EmptyState icon={TrendingUp} title="No income recorded" description="Record income to see the mix." compact />
          ) : (
            <>
              <div className="flex items-center gap-4">
                <div className="relative h-[170px] w-[170px] shrink-0">
                  <div aria-hidden className="h-full w-full">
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
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[9px] text-muted">Total</span>
                    <span className="money text-xs font-extrabold text-ink">
                      {money(totalMix, { compact: true })}
                    </span>
                  </div>
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  {chartMix.map((entry) => (
                    <div key={entry.category} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: entry.fill }} />
                      <span className="min-w-0 flex-1 truncate text-[9px] font-medium text-muted">{entry.category}</span>
                      <Money value={entry.value} compact className="text-[9px] font-bold text-ink" />
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-4 rounded-2xl bg-positive/10 px-3 py-2 text-[9px] leading-4 text-muted">
                Diversified income is healthy. Your largest source is{" "}
                <span className="font-bold text-ink">{mix[0]?.category ?? "not recorded yet"}</span>.
              </p>
            </>
          )}
        </SectionCard>
      </div>

      <SectionCard
        className="mt-4"
        title="Income history"
        subtitle={`${history.length} income transactions`}
        action={
          <button
            type="button"
            onClick={() => router.push("/transactions?type=income")}
            className="flex items-center gap-1 text-[10px] font-bold text-muted transition hover:text-ink"
          >
            Open ledger <ArrowUpRight className="h-3 w-3" />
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
          className="border-0"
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
