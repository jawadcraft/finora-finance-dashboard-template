"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Layers,
  LineChart,
  Pencil,
  Percent,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/finance/stat-card";
import { Money, useMoney } from "@/components/finance/money";
import { ChartTooltip } from "@/components/finance/chart-tooltip";
import { Drawer } from "@/components/ui/drawer";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { HoldingForm } from "./holding-form";
import { buildSeries } from "./chart-data";
import { ASSET_LABELS } from "./constants";

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="fin-flex fin-items-center fin-justify-between fin-gap-3 fin-border-b fin-border-ink-0-06 fin-py-2-5 fin-last-border-0">
      <span className="fin-text-10px fin-font-semibold fin-uppercase fin-tracking-0-08em fin-text-muted">{label}</span>
      <span className="fin-text-right fin-text-11px fin-font-semibold fin-text-ink">{children}</span>
    </div>
  );
}

export function InvestmentDetailPage({ holdingId }: { holdingId: string }) {
  const router = useRouter();
  const holdings = useFinanceStore((state) => state.holdings);
  const deleteHolding = useFinanceStore((state) => state.deleteHolding);
  const formatDate = useDateFormatter();
  const money = useMoney();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const holding = holdings.find((item) => item.id === holdingId);
  if (!holding) {
    return (
      <div>
        <PageHeader title="Asset not found" breadcrumbs={[{ label: "Investments", href: "/investments" }, { label: "Not found" }]} />
        <EmptyState
          icon={LineChart}
          title="This holding doesn't exist"
          description="It may have been removed from your portfolio."
          action={
            <Button size="sm" onClick={() => router.push("/investments")}>
              Back to investments
            </Button>
          }
          className="fin-bg-surface"
        />
      </div>
    );
  }

  const value = holding.shares * holding.price;
  const cost = holding.shares * holding.avgCost;
  const pl = value - cost;
  const plPercent = cost > 0 ? (pl / cost) * 100 : 0;
  const positive = pl >= 0;
  const seed =
    [...holding.symbol].reduce((total, character) => total + character.charCodeAt(0), 0) + 13;
  const history = buildSeries({
    start: holding.avgCost || holding.price * 0.9,
    end: holding.price,
    months: 6,
    seed,
    wobble: 0.06,
  });

  return (
    <div>
      <PageHeader
        title={holding.name}
        description={`${holding.symbol} · ${holding.sector} · ${ASSET_LABELS[holding.assetType] ?? holding.assetType}`}
        breadcrumbs={[{ label: "Investments", href: "/investments" }, { label: holding.symbol }]}
        actions={
          <>
            <Button variant="soft" size="md" onClick={() => setEditOpen(true)} className="fin-gap-1-5">
              <Pencil className="fin-h-4 fin-w-4" /> Edit holding
            </Button>
            <Button variant="outline" size="md" onClick={() => setDeleteOpen(true)} className="fin-gap-1-5 fin-text-negative fin-hover-border-negative-30 fin-hover-bg-negative-5">
              <Trash2 className="fin-h-4 fin-w-4" /> Remove
            </Button>
          </>
        }
      />

      <div className="fin-mb-4 fin-grid fin-grid-cols-1 fin-gap-3 fin-sm-grid-cols-2 fin-xl-grid-cols-4">
        <StatCard label="Market value" value={<Money value={value} />} hint={`${holding.shares} shares`} icon={Wallet} />
        <StatCard
          label="Unrealized P/L"
          value={<Money value={pl} signed colored />}
          hint={`${plPercent >= 0 ? "+" : ""}${plPercent.toFixed(1)}% return`}
          icon={positive ? TrendingUp : TrendingDown}
          accent={positive ? "rgb(var(--positive) / 0.2)" : "rgb(var(--negative) / 0.15)"}
        />
        <StatCard label="Cost basis" value={<Money value={cost} />} hint={`Avg cost ${money(holding.avgCost)}`} icon={Layers} />
        <StatCard
          label="Current price"
          value={<Money value={holding.price} />}
          hint="Sample price, not live"
          icon={Percent}
          accent="rgb(var(--sand))"
        />
      </div>

      <div className="fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <SectionCard
          className="fin-xl-col-span-8"
          title="Price history"
          subtitle="Illustrative sample path between cost and current price"
          action={<Badge variant={positive ? "positive" : "negative"}>{ASSET_LABELS[holding.assetType] ?? holding.assetType}</Badge>}
        >
          <div className="fin-h-280px">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart accessibilityLayer data={history} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="asset-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={positive ? "#5F8A76" : "#D98E7A"} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={positive ? "#5F8A76" : "#D98E7A"} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgb(var(--ink) / 0.06)" strokeDasharray="3 4" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "rgb(var(--muted))", fontWeight: 600 }} dy={8} />
                <YAxis hide />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: "rgb(var(--ink) / 0.1)" }} />
                <ReferenceLine y={holding.avgCost} stroke="rgb(var(--muted))" strokeDasharray="4 4" strokeOpacity={0.5} />
                <Area
                  type="monotone"
                  dataKey="value"
                  name={holding.symbol}
                  stroke={positive ? "#5F8A76" : "#D98E7A"}
                  strokeWidth={2.4}
                  fill="url(#asset-fill)"
                  activeDot={{ r: 4, strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="fin-mt-2 fin-text-9px fin-text-muted">
            Dashed line marks your average cost. History is generated for the demo; no live market feed is connected.
          </p>
        </SectionCard>

        <SectionCard className="fin-xl-col-span-4" title="Position details" subtitle="Everything recorded for this holding">
          <div>
            <DetailRow label="Ticker">{holding.symbol}</DetailRow>
            <DetailRow label="Asset type">{ASSET_LABELS[holding.assetType] ?? holding.assetType}</DetailRow>
            <DetailRow label="Sector">{holding.sector}</DetailRow>
            <DetailRow label="Shares">{holding.shares}</DetailRow>
            <DetailRow label="Average cost"><Money value={holding.avgCost} /></DetailRow>
            <DetailRow label="Current price"><Money value={holding.price} /></DetailRow>
            <DetailRow label="Market value"><Money value={value} /></DetailRow>
            <DetailRow label="Updated">{formatDate(holding.updatedAt)}</DetailRow>
          </div>
          <div className="fin-mt-4 fin-rounded-2xl fin-bg-ink-0-03 fin-p-3 fin-text-10px fin-leading-5 fin-text-muted">
            This is a manually tracked demo position. Finora does not connect to a brokerage or
            fetch live quotes. Edit the holding to update its sample price.
          </div>
        </SectionCard>
      </div>

      <Drawer open={editOpen} onClose={() => setEditOpen(false)} title="Edit holding" description="Update shares, cost basis or the sample price.">
        <HoldingForm key={holding.id} holding={holding} onSaved={() => setEditOpen(false)} onCancel={() => setEditOpen(false)} />
      </Drawer>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Remove ${holding.symbol}?`}
        description="The holding leaves your portfolio and allocation. Cash accounts are unaffected."
        confirmLabel="Remove holding"
        onConfirm={() => {
          deleteHolding(holding.id);
          toast.success("Holding removed");
          router.push("/investments");
        }}
      />
    </div>
  );
}
