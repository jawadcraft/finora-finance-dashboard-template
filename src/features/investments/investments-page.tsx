"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import {
  Eye,
  LineChart,
  MoreHorizontal,
  Pencil,
  Plus,
  Star,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs } from "@/components/ui/tabs";
import { StatCard } from "@/components/finance/stat-card";
import { Money } from "@/components/finance/money";
import { ChartTooltip } from "@/components/finance/chart-tooltip";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Drawer } from "@/components/ui/drawer";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input } from "@/components/ui/input";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import {
  portfolioAllocation,
  portfolioCost,
  portfolioGain,
  portfolioValue,
} from "@/lib/selectors";
import type { Holding } from "@/lib/types";
import { HoldingForm } from "./holding-form";
import { buildSeries } from "./chart-data";
import { ASSET_COLORS, ASSET_COLORS_FALLBACK, ASSET_LABELS } from "./constants";

export function InvestmentsPage() {
  const router = useRouter();
  const holdings = useFinanceStore((state) => state.holdings);
  const watchlist = useFinanceStore((state) => state.watchlist);
  const deleteHolding = useFinanceStore((state) => state.deleteHolding);
  const addWatch = useFinanceStore((state) => state.addWatchItem);
  const removeWatch = useFinanceStore((state) => state.removeWatchItem);
  const [tab, setTab] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Holding | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Holding | null>(null);
  const [watchOpen, setWatchOpen] = useState(false);
  const [watchSymbol, setWatchSymbol] = useState("");
  const [watchName, setWatchName] = useState("");
  const [watchPrice, setWatchPrice] = useState("");
  const [watchChange, setWatchChange] = useState("");

  const value = portfolioValue(holdings);
  const cost = portfolioCost(holdings);
  const gain = portfolioGain(holdings);
  const gainPercent = cost > 0 ? (gain / cost) * 100 : 0;
  const allocation = portfolioAllocation(holdings).map((item, index) => ({
    ...item,
    label: ASSET_LABELS[item.type] ?? item.type,
    fill: ASSET_COLORS[item.type] ?? ASSET_COLORS_FALLBACK[index % ASSET_COLORS_FALLBACK.length],
  }));
  const history = useMemo(
    () =>
      buildSeries({
        start: cost || value * 0.85 || 1,
        end: value || 1,
        months: 6,
        seed: 19,
        wobble: 0.05,
      }),
    [cost, value],
  );
  const filtered = tab === "all" ? holdings : holdings.filter((holding) => holding.assetType === tab);
  const positive = gain >= 0;

  const columns: DataTableColumn<Holding>[] = [
    {
      id: "asset",
      header: "Asset",
      sortValue: (holding) => holding.symbol,
      cell: (holding) => (
        <div className="fin-flex fin-items-center fin-gap-2-5">
          <span className="fin-flex fin-h-8 fin-w-8 fin-items-center fin-justify-center fin-rounded-xl fin-bg-ink-0-05 fin-text-9px fin-font-extrabold fin-text-ink">
            {holding.symbol.slice(0, 3)}
          </span>
          <div className="fin-min-w-0">
            <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">{holding.symbol}</p>
            <p className="fin-max-w-150px fin-truncate fin-text-9px fin-text-muted">{holding.name}</p>
          </div>
        </div>
      ),
    },
    {
      id: "type",
      header: "Type",
      sortValue: (holding) => holding.assetType,
      cell: (holding) => <Badge variant="neutral">{ASSET_LABELS[holding.assetType] ?? holding.assetType}</Badge>,
      headerClassName: "fin-hidden fin-sm-table-cell",
      className: "fin-hidden fin-sm-table-cell",
    },
    {
      id: "shares",
      header: "Shares",
      align: "right",
      sortValue: (holding) => holding.shares,
      cell: (holding) => <span className="fin-money fin-text-10px fin-font-semibold fin-text-muted">{holding.shares}</span>,
      headerClassName: "fin-hidden fin-md-table-cell",
      className: "fin-hidden fin-md-table-cell",
    },
    {
      id: "price",
      header: "Price",
      align: "right",
      sortValue: (holding) => holding.price,
      cell: (holding) => <Money value={holding.price} className="fin-text-10px fin-font-semibold fin-text-ink" />,
      headerClassName: "fin-hidden fin-lg-table-cell",
      className: "fin-hidden fin-lg-table-cell",
    },
    {
      id: "value",
      header: "Value",
      align: "right",
      sortValue: (holding) => holding.shares * holding.price,
      cell: (holding) => (
        <Money value={holding.shares * holding.price} className="fin-text-10px fin-font-extrabold fin-text-ink" />
      ),
    },
    {
      id: "pl",
      header: "P/L",
      align: "right",
      sortValue: (holding) => (holding.price - holding.avgCost) * holding.shares,
      cell: (holding) => {
        const pl = (holding.price - holding.avgCost) * holding.shares;
        return <Money value={pl} signed colored className="fin-text-10px fin-font-extrabold" />;
      },
    },
    {
      id: "actions",
      header: "",
      cell: (holding) => (
        <div onClick={(event) => event.stopPropagation()}>
          <Dropdown
            label={`Actions for ${holding.symbol}`}
            trigger={<MoreHorizontal className="fin-h-3-5 fin-w-3-5" />}
            triggerClassName="fin-h-7 fin-w-7 fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink"
            contentClassName="fin-w-44"
          >
            <DropdownItem icon={Eye} onSelect={() => router.push(`/investments/detail?id=${holding.id}`)}>
              View asset
            </DropdownItem>
            <DropdownItem
              icon={Pencil}
              onSelect={() => {
                setEditing(holding);
                setFormOpen(true);
              }}
            >
              Edit holding
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem icon={Trash2} destructive onSelect={() => setDeleteTarget(holding)}>
              Remove holding
            </DropdownItem>
          </Dropdown>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Investments"
        description="Your portfolio, allocation and watchlist. Market prices are sample data you control."
        breadcrumbs={[{ label: "Investments" }]}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="fin-gap-1-5"
          >
            <Plus className="fin-h-4 fin-w-4" /> Add holding
          </Button>
        }
      />

      <div className="fin-mb-4 fin-grid fin-grid-cols-1 fin-gap-3 fin-sm-grid-cols-2 fin-xl-grid-cols-4">
        <StatCard label="Portfolio value" value={<Money value={value} />} hint={`${holdings.length} holdings`} icon={Wallet} />
        <StatCard
          label="Unrealized gain"
          value={<Money value={gain} signed colored />}
          hint={`${gainPercent >= 0 ? "+" : ""}${gainPercent.toFixed(1)}% vs cost`}
          icon={positive ? TrendingUp : TrendingDown}
          accent={positive ? "rgb(var(--positive) / 0.2)" : "rgb(var(--negative) / 0.15)"}
        />
        <StatCard label="Invested cost" value={<Money value={cost} />} hint="Average cost × shares" icon={LineChart} />
        <StatCard
          label="Watchlist"
          value={watchlist.length}
          hint="Sample tickers you follow"
          icon={Star}
          accent="rgb(var(--sand))"
        />
      </div>

      <div className="fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <SectionCard
          className="fin-xl-col-span-8"
          title="Portfolio performance"
          subtitle="Illustrative path from cost basis to current value"
          action={
            <Badge variant={positive ? "positive" : "negative"}>
              {positive ? "+" : ""}
              {gainPercent.toFixed(1)}%
            </Badge>
          }
        >
          <div className="fin-h-250px">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart accessibilityLayer data={history} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="portfolio-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8FB94E" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#8FB94E" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgb(var(--ink) / 0.06)" strokeDasharray="3 4" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "rgb(var(--muted))", fontWeight: 600 }} dy={8} />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: "rgb(var(--ink) / 0.1)" }} />
                <ReferenceLine y={cost} stroke="rgb(var(--muted))" strokeDasharray="4 4" strokeOpacity={0.5} />
                <Area type="monotone" dataKey="value" name="Portfolio" stroke="#8FB94E" strokeWidth={2.4} fill="url(#portfolio-fill)" activeDot={{ r: 4, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="fin-mt-2 fin-text-9px fin-text-muted">
            Dashed line marks invested cost. This is an illustrative history, not live market data.
          </p>
        </SectionCard>

        <SectionCard className="fin-xl-col-span-4" title="Asset allocation" subtitle="By market value">
          {allocation.length === 0 ? (
            <EmptyState icon={LineChart} title="No holdings" description="Add a holding to see allocation." compact />
          ) : (
            <>
              <div className="fin-relative fin-h-170px">
                <div aria-hidden className="fin-h-full fin-w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Tooltip content={<ChartTooltip hideLabel />} />
                      <Pie rootTabIndex={-1} data={allocation} dataKey="value" nameKey="label" innerRadius={52} outerRadius={76} paddingAngle={3} stroke="none">
                        {allocation.map((entry) => (
                          <Cell key={entry.type} fill={entry.fill} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="fin-pointer-events-none fin-absolute fin-inset-0 fin-flex fin-flex-col fin-items-center fin-justify-center">
                  <span className="fin-text-9px fin-text-muted">Portfolio</span>
                  <Money value={value} compact className="fin-text-xs fin-font-extrabold fin-text-ink" />
                </div>
              </div>
              <div className="fin-mt-2 fin-space-y-1-5">
                {allocation.map((entry) => (
                  <div key={entry.type} className="fin-flex fin-items-center fin-gap-2">
                    <span className="fin-h-1-5 fin-w-1-5 fin-rounded-full" style={{ backgroundColor: entry.fill }} />
                    <span className="fin-min-w-0 fin-flex-1 fin-text-9px fin-font-medium fin-text-muted">{entry.label}</span>
                    <span className="fin-text-9px fin-font-bold fin-text-ink">
                      {((entry.value / Math.max(1, value)) * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </SectionCard>
      </div>

      <div className="fin-mt-4 fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <SectionCard
          className="fin-xl-col-span-8"
          title="Holdings"
          subtitle={`${filtered.length} positions shown`}
          action={
            <Tabs
              items={[
                { value: "all", label: "All" },
                { value: "stock", label: "Stocks" },
                { value: "etf", label: "ETFs" },
                { value: "crypto", label: "Crypto" },
              ]}
              value={tab}
              onValueChange={setTab}
              size="sm"
            />
          }
        >
          <DataTable
            data={filtered}
            columns={columns}
            getRowId={(holding) => holding.id}
            initialSort={{ id: "value", direction: "desc" }}
            pageSize={8}
            onRowClick={(holding) => router.push(`/investments/detail?id=${holding.id}`)}
            emptyTitle="No holdings in this fin-group"
            emptyDescription="Add a holding or choose another asset type."
            emptyAction={
              <Button size="sm" onClick={() => setFormOpen(true)}>
                <Plus className="fin-h-3-5 fin-w-3-5" /> Add holding
              </Button>
            }
            className="fin-border-0"
          />
        </SectionCard>

        <SectionCard
          className="fin-xl-col-span-4"
          title="Watchlist"
          subtitle="Tickers to keep an eye on"
          action={
            <button
              type="button"
              onClick={() => setWatchOpen(true)}
              aria-label="Add to watchlist"
              className="fin-flex fin-h-8 fin-w-8 fin-items-center fin-justify-center fin-rounded-full fin-bg-ink-0-05 fin-text-muted fin-transition fin-hover-bg-ink-10 fin-hover-text-ink"
            >
              <Plus className="fin-h-3-5 fin-w-3-5" />
            </button>
          }
        >
          {watchlist.length === 0 ? (
            <EmptyState icon={Star} title="Watchlist is empty" description="Add a ticker to follow it." compact />
          ) : (
            <div className="fin-space-y-1">
              {watchlist.map((item) => (
                <div key={item.id} className="fin-group fin-flex fin-items-center fin-gap-2-5 fin-rounded-2xl fin-px-1-5 fin-py-2-5 fin-transition fin-hover-bg-ink-0-03">
                  <span className="fin-flex fin-h-8 fin-w-8 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl fin-bg-ink-0-05 fin-text-8px fin-font-extrabold fin-text-ink">
                    {item.symbol.slice(0, 3)}
                  </span>
                  <div className="fin-min-w-0 fin-flex-1">
                    <p className="fin-truncate fin-text-10px fin-font-bold fin-text-ink">{item.symbol}</p>
                    <p className="fin-truncate fin-text-8px fin-text-muted">{item.name}</p>
                  </div>
                  <div className="fin-text-right">
                    <Money value={item.price} className="fin-block fin-text-10px fin-font-extrabold fin-text-ink" />
                    <span className={`fin-text-8px fin-font-bold ${item.changePct >= 0 ? "text-positive" : "text-negative"}`}>
                      {item.changePct >= 0 ? "+" : ""}
                      {item.changePct.toFixed(1)}%
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removeWatch(item.id);
                      toast.success(`${item.symbol} removed from watchlist`);
                    }}
                    aria-label={`Remove ${item.symbol}`}
                    className="fin-rounded-full fin-p-1 fin-text-muted fin-opacity-0 fin-transition fin-hover-bg-negative-10 fin-hover-text-negative fin-group-hover-opacity-100"
                  >
                    <X className="fin-h-3 fin-w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <p className="fin-mt-3 fin-rounded-2xl fin-bg-ink-0-03 fin-px-3 fin-py-2 fin-text-9px fin-leading-4 fin-text-muted">
            Watchlist prices are sample values. No live market feed is connected.
          </p>
        </SectionCard>
      </div>

      <Drawer
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit holding" : "Add holding"}
        description="Track shares, cost basis and a sample current price."
      >
        <HoldingForm
          key={editing?.id ?? "new"}
          holding={editing}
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
        title={`Remove ${deleteTarget?.symbol ?? "holding"}?`}
        description="This holding is removed from your portfolio and allocation. It does not affect your cash accounts."
        confirmLabel="Remove holding"
        onConfirm={() => {
          if (deleteTarget) {
            deleteHolding(deleteTarget.id);
            toast.success("Holding removed");
            setDeleteTarget(null);
          }
        }}
      />

      <Modal
        open={watchOpen}
        onClose={() => setWatchOpen(false)}
        title="Add to watchlist"
        description="Sample ticker data for your demo workspace."
        size="sm"
        footer={
          <>
            <Button variant="soft" size="sm" onClick={() => setWatchOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (!watchSymbol.trim() || !watchName.trim() || !(Number(watchPrice) > 0)) {
                  toast.error("Missing details", "Ticker, name and a positive price are required.");
                  return;
                }
                addWatch({
                  symbol: watchSymbol.trim().toUpperCase(),
                  name: watchName.trim(),
                  price: Number(watchPrice),
                  changePct: Number(watchChange) || 0,
                });
                toast.success("Added to watchlist");
                setWatchOpen(false);
                setWatchSymbol("");
                setWatchName("");
                setWatchPrice("");
                setWatchChange("");
              }}
            >
              <Star className="fin-h-3-5 fin-w-3-5" /> Add ticker
            </Button>
          </>
        }
      >
        <div className="fin-grid fin-gap-3">
          <div className="fin-grid fin-grid-cols-2 fin-gap-3">
            <Field label="Ticker">
              <Input value={watchSymbol} onChange={(event) => setWatchSymbol(event.target.value)} placeholder="TSLA" />
            </Field>
            <Field label="Price">
              <Input type="number" min="0" step="0.01" value={watchPrice} onChange={(event) => setWatchPrice(event.target.value)} placeholder="0.00" />
            </Field>
          </div>
          <Field label="Name">
            <Input value={watchName} onChange={(event) => setWatchName(event.target.value)} placeholder="Tesla Inc." />
          </Field>
          <Field label="Change % (optional)">
            <Input type="number" step="0.1" value={watchChange} onChange={(event) => setWatchChange(event.target.value)} placeholder="0.0" />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
