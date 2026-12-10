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
        <div className="holding-asset">
          <span className="holding-symbol-bubble">
            {holding.symbol.slice(0, 3)}
          </span>
          <div className="holding-copy">
            <p className="holding-symbol">{holding.symbol}</p>
            <p className="holding-name">{holding.name}</p>
          </div>
        </div>
      ),
    },
    {
      id: "type",
      header: "Type",
      sortValue: (holding) => holding.assetType,
      cell: (holding) => <Badge variant="neutral">{ASSET_LABELS[holding.assetType] ?? holding.assetType}</Badge>,
      headerClassName: "col-sm-up",
      className: "col-sm-up",
    },
    {
      id: "shares",
      header: "Shares",
      align: "right",
      sortValue: (holding) => holding.shares,
      cell: (holding) => <span className="table-money">{holding.shares}</span>,
      headerClassName: "col-md-up",
      className: "col-md-up",
    },
    {
      id: "price",
      header: "Price",
      align: "right",
      sortValue: (holding) => holding.price,
      cell: (holding) => <Money value={holding.price} className="table-price" />,
      headerClassName: "col-lg-up",
      className: "col-lg-up",
    },
    {
      id: "value",
      header: "Value",
      align: "right",
      sortValue: (holding) => holding.shares * holding.price,
      cell: (holding) => (
        <Money value={holding.shares * holding.price} className="table-value" />
      ),
    },
    {
      id: "pl",
      header: "P/L",
      align: "right",
      sortValue: (holding) => (holding.price - holding.avgCost) * holding.shares,
      cell: (holding) => {
        const pl = (holding.price - holding.avgCost) * holding.shares;
        return <Money value={pl} signed colored className="table-pl" />;
      },
    },
    {
      id: "actions",
      header: "",
      cell: (holding) => (
        <div onClick={(event) => event.stopPropagation()}>
          <Dropdown
            label={`Actions for ${holding.symbol}`}
            trigger={<MoreHorizontal className="icon-sm" />}
            triggerClassName="widget-menu-trigger widget-menu-trigger-sm"
            contentClassName="dropdown-panel-narrow"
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
            className="btn-tight"
          >
            <Plus className="icon-md" /> Add holding
          </Button>
        }
      />

      <div className="stat-grid">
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

      <div className="content-grid">
        <SectionCard
          className="investments-performance-card"
          title="Portfolio performance"
          subtitle="Illustrative path from cost basis to current value"
          action={
            <Badge variant={positive ? "positive" : "negative"}>
              {positive ? "+" : ""}
              {gainPercent.toFixed(1)}%
            </Badge>
          }
        >
          <div className="portfolio-chart">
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
          <p className="chart-note">
            Dashed line marks invested cost. This is an illustrative history, not live market data.
          </p>
        </SectionCard>

        <SectionCard className="investments-allocation-card" title="Asset allocation" subtitle="By market value">
          {allocation.length === 0 ? (
            <EmptyState icon={LineChart} title="No holdings" description="Add a holding to see allocation." compact />
          ) : (
            <>
              <div className="allocation-donut">
                <div aria-hidden className="allocation-chart">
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
                <div className="allocation-center">
                  <span className="allocation-center-label">Portfolio</span>
                  <Money value={value} compact className="allocation-center-value" />
                </div>
              </div>
              <div className="allocation-legend">
                {allocation.map((entry) => (
                  <div key={entry.type} className="allocation-legend-item">
                    <span className="allocation-legend-dot" style={{ backgroundColor: entry.fill }} />
                    <span className="allocation-legend-label">{entry.label}</span>
                    <span className="allocation-legend-value">
                      {((entry.value / Math.max(1, value)) * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </SectionCard>
      </div>

      <div className="content-grid content-grid-spaced">
        <SectionCard
          className="investments-holdings-card"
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
            emptyTitle="No holdings in this group"
            emptyDescription="Add a holding or choose another asset type."
            emptyAction={
              <Button size="sm" onClick={() => setFormOpen(true)}>
                <Plus className="icon-sm" /> Add holding
              </Button>
            }
            className="data-table-borderless"
          />
        </SectionCard>

        <SectionCard
          className="investments-watchlist-card"
          title="Watchlist"
          subtitle="Tickers to keep an eye on"
          action={
            <button
              type="button"
              onClick={() => setWatchOpen(true)}
              aria-label="Add to watchlist"
              className="watchlist-add"
            >
              <Plus className="icon-sm" />
            </button>
          }
        >
          {watchlist.length === 0 ? (
            <EmptyState icon={Star} title="Watchlist is empty" description="Add a ticker to follow it." compact />
          ) : (
            <div className="watchlist-list">
              {watchlist.map((item) => (
                <div key={item.id} className="group list-row">
                  <span className="watchlist-symbol-bubble">
                    {item.symbol.slice(0, 3)}
                  </span>
                  <div className="watchlist-copy">
                    <p className="watchlist-symbol">{item.symbol}</p>
                    <p className="watchlist-name">{item.name}</p>
                  </div>
                  <div className="watchlist-amount">
                    <Money value={item.price} className="watchlist-price" />
                    <span className={`watchlist-change ${item.changePct >= 0 ? "text-positive" : "text-negative"}`}>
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
                    className="watchlist-remove"
                  >
                    <X className="icon-xs" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <p className="watchlist-note">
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
              <Star className="icon-sm" /> Add ticker
            </Button>
          </>
        }
      >
        <div className="form-grid-stack">
          <div className="form-grid-2">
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
