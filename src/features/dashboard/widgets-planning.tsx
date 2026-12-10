"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { subMonths } from "date-fns";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Gem,
  MoreHorizontal,
  Plus,
  Receipt,
  Sparkles,
  Target,
} from "lucide-react";
import { SectionCard } from "@/components/ui/card";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { AccountIcon, IconBubble } from "@/components/finance/icons";
import { Balance, Money, useMoney } from "@/components/finance/money";
import { useFinanceStore } from "@/store/finance-store";
import { DEMO_NOW } from "@/lib/seed";
import { toast } from "@/store/ui-store";
import {
  accountBalance,
  goalProgress,
  monthRange,
  spendingByCategory,
  totalBalance,
} from "@/lib/selectors";
import { CHART_COLORS } from "@/lib/categories";
import { sum } from "@/lib/utils";

const PREMIUM_FEATURES = [
  { icon: Sparkles, title: "Custom dashboards", description: "Arrange and hide every widget your way." },
  { icon: Target, title: "Unlimited goals", description: "Track as many savings goals as you like." },
  { icon: Receipt, title: "Advanced reports", description: "Deeper analytics and exportable statements." },
  { icon: Gem, title: "Priority support", description: "A dedicated channel for your finance questions." },
];

export function PremiumWidget() {
  const [open, setOpen] = useState(false);
  const [activated, setActivated] = useState(false);

  return (
    <>
      <div className="relative flex h-full min-h-[224px] flex-col justify-between overflow-hidden rounded-card bg-dark p-5 text-white shadow-card">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-accent/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-white/[0.04] blur-2xl" />
        <div className="relative flex items-center justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
            <Gem className="h-4 w-4" />
          </span>
          {activated ? (
            <Badge className="bg-white/15 text-white">Demo active</Badge>
          ) : (
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-white/60">
              Finora Premium
            </span>
          )}
        </div>
        <div className="relative mt-6">
          <h3 className="text-lg font-extrabold tracking-tight">More features?</h3>
          <p className="mt-1 max-w-[23ch] text-[11px] leading-5 text-white/55">
            Update your account to premium to get more features.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setOpen(true)}
          className="relative mt-4 w-fit gap-1.5 bg-white text-[#14201A] hover:bg-white/90"
        >
          Go to premium <ArrowUpRight className="h-3.5 w-3.5" />
        </Button>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Finora Premium"
        description="A preview of the premium workspace. No payment is collected in this demo."
        size="sm"
        footer={
          <>
            <Button variant="soft" size="sm" onClick={() => setOpen(false)}>
              Not now
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setActivated(true);
                setOpen(false);
                toast.success("Premium demo enabled", "This is a local preview for the session.");
              }}
            >
              <Check className="h-3.5 w-3.5" /> Activate demo
            </Button>
          </>
        }
      >
        <div className="space-y-2.5">
          {PREMIUM_FEATURES.map((feature) => (
            <div key={feature.title} className="flex items-start gap-3 rounded-2xl bg-ink/[0.03] p-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent/25 text-accent-strong dark:text-accent">
                <feature.icon className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="text-[11px] font-bold text-ink">{feature.title}</p>
                <p className="mt-0.5 text-[10px] leading-4 text-muted">{feature.description}</p>
              </div>
            </div>
          ))}
          <p className="pt-1 text-center text-[9px] font-medium text-muted">
            Demo only · no card or payment details are requested.
          </p>
        </div>
      </Modal>
    </>
  );
}

export function GoalsWidget() {
  const goals = useFinanceStore((state) => state.goals);
  const top = goals.slice(0, 3);

  return (
    <SectionCard
      className="h-full"
      title="Financial goals"
      subtitle="What you're building toward"
      action={
        <Link
          href="/savings?new=1"
          aria-label="Create a goal"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-ink/[0.05] text-muted transition hover:bg-ink/10 hover:text-ink"
        >
          <Plus className="h-3.5 w-3.5" />
        </Link>
      }
    >
      {top.length === 0 ? (
        <EmptyState icon={Target} title="No goals yet" description="Create a goal to start saving." compact />
      ) : (
        <div className="space-y-4">
          {top.map((goal) => {
            const progress = goalProgress(goal);
            return (
              <Link key={goal.id} href="/savings" className="group block">
                <div className="flex items-center gap-2.5">
                  <IconBubble icon={goal.icon} color={goal.color} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-bold text-ink group-hover:underline">
                      {goal.name}
                    </p>
                    <p className="mt-0.5 text-[9px] font-medium text-muted">
                      {progress.percent.toFixed(0)}% funded
                    </p>
                  </div>
                  <div className="text-right">
                    <Money value={progress.saved} className="block text-[10px] font-extrabold text-ink" />
                    <span className="text-[8px] font-medium text-muted">
                      of <Money value={goal.target} compact />
                    </span>
                  </div>
                </div>
                <Progress value={progress.percent} color={goal.color} thickness="sm" className="mt-2" label={`${goal.name} funding progress`} />
              </Link>
            );
          })}
        </div>
      )}
      <Link
        href="/savings"
        className="mt-5 flex items-center justify-center gap-1 rounded-2xl bg-ink/[0.03] py-2 text-[10px] font-bold text-muted transition hover:bg-ink/[0.06] hover:text-ink"
      >
        View all goals <ChevronRight className="h-3 w-3" />
      </Link>
    </SectionCard>
  );
}

export function SpendingWidget() {
  const router = useRouter();
  const transactions = useFinanceStore((state) => state.transactions);
  const money = useMoney();
  const [previous, setPrevious] = useState(false);
  const anchor = previous ? subMonths(DEMO_NOW, 1) : DEMO_NOW;
  const range = monthRange(anchor);
  const categories = spendingByCategory(transactions, range);
  const total = sum(categories.map((item) => item.value));
  const rest = categories.slice(4);
  const chartData =
    categories.length > 5
      ? [
          ...categories.slice(0, 4).map((item, index) => ({
            ...item,
            fill: CHART_COLORS[index],
          })),
          {
            category: "Other categories",
            value: sum(rest.map((item) => item.value)),
            fill: "#D6D8CE",
          },
        ]
      : categories.map((item, index) => ({ ...item, fill: CHART_COLORS[index % CHART_COLORS.length] }));
  const chartTotal = chartData.reduce((sumValue, entry) => sumValue + entry.value, 0);
  let cumulative = 0;
  const donutStops = chartData.map((entry) => {
    const start = cumulative;
    cumulative += chartTotal > 0 ? (entry.value / chartTotal) * 100 : 0;
    return `${entry.fill} ${start}% ${cumulative}%`;
  });

  return (
    <SectionCard
      className="h-full"
      title="Spending breakdown"
      subtitle={previous ? "Last month" : "This month"}
      action={
        <Dropdown
          label="Spending period"
          trigger={<MoreHorizontal className="h-4 w-4" />}
          triggerClassName="h-8 w-8 text-muted hover:bg-ink/5 hover:text-ink"
          contentClassName="w-40"
        >
          <DropdownItem onSelect={() => setPrevious(false)}>This month</DropdownItem>
          <DropdownItem onSelect={() => setPrevious(true)}>Last month</DropdownItem>
          <DropdownSeparator />
          <DropdownItem onSelect={() => router.push("/analytics")}>
            Full analytics
          </DropdownItem>
        </Dropdown>
      }
    >
      {chartData.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No spending yet"
          description="Spending will appear here once transactions are recorded."
          compact
        />
      ) : (
        <>
          <div className="spending-donut-wrap">
            <div
              className="spending-donut"
              role="img"
              aria-label={`Spending by category: ${chartData
                .map((entry) => `${entry.category} ${money(entry.value)}`)
                .join(", ")}`}
              style={{
                background:
                  donutStops.length > 0
                    ? `conic-gradient(${donutStops.join(", ")})`
                    : "rgb(var(--ink) / 0.08)",
              }}
            >
              <div className="spending-donut-hole">
                <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
                  Spent
                </span>
                <span className="money mt-0.5 text-sm font-extrabold text-ink">
                  {money(total, { compact: true })}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
            {chartData.slice(0, 4).map((entry) => (
              <div key={entry.category} className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: entry.fill }} />
                <span className="min-w-0 flex-1 truncate text-[9px] font-medium text-muted">
                  {entry.category}
                </span>
                <span className="money text-[9px] font-bold text-ink">
                  {money(entry.value, { compact: true })}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </SectionCard>
  );
}

export function AccountsWidget() {
  const accounts = useFinanceStore((state) => state.accounts);
  const transactions = useFinanceStore((state) => state.transactions);
  const total = totalBalance(accounts, transactions);

  return (
    <SectionCard
      className="h-full"
      title="Accounts"
      subtitle={`${accounts.length} accounts · net cash`}
      action={
        <Link
          href="/accounts"
          className="text-[10px] font-bold text-muted transition hover:text-ink"
        >
          Manage
        </Link>
      }
    >
      <div className="mb-1 flex items-end justify-between rounded-2xl bg-ink/[0.03] px-3 py-2.5">
        <span className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
          Total balance
        </span>
        <Balance value={total} className="text-sm font-extrabold text-ink" />
      </div>
      <div className="mt-1 space-y-0.5">
        {accounts.map((account) => (
          <Link
            key={account.id}
            href={`/accounts/detail?id=${account.id}`}
            className="group flex items-center gap-2.5 rounded-2xl px-1.5 py-2 transition hover:bg-ink/[0.03]"
          >
            <AccountIcon type={account.type} color={account.color} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10.5px] font-bold text-ink">{account.name}</p>
              <p className="truncate text-[8.5px] font-medium text-muted">
                {account.institution} · ••{account.last4}
              </p>
            </div>
            <Balance
              value={accountBalance(account, transactions)}
              className="text-[10px] font-extrabold text-ink"
            />
            <ChevronRight className="h-3 w-3 text-muted/50 transition group-hover:translate-x-0.5 group-hover:text-muted" />
          </Link>
        ))}
      </div>
    </SectionCard>
  );
}

export function QuickWidget() {
  const actions = [
    { label: "Add transaction", href: "/transactions?new=1", icon: Plus, color: "#DDE8D5" },
    { label: "Transfer money", href: "/accounts/transfers", icon: ArrowLeftRight, color: "#E8EEC8" },
    { label: "Pay a bill", href: "/bills?filter=unpaid", icon: Receipt, color: "#F6E3D3" },
    { label: "New goal", href: "/savings?new=1", icon: Target, color: "#EFDDE4" },
  ];

  return (
    <SectionCard className="h-full" title="Quick actions" subtitle="Shortcuts for common tasks">
      <div className="grid grid-cols-2 gap-2">
        {actions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className="group flex flex-col justify-between gap-3 rounded-2xl bg-ink/[0.03] p-3 transition hover:bg-accent/15"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl text-[#14201A]"
              style={{ backgroundColor: action.color }}
            >
              <action.icon className="h-3.5 w-3.5" />
            </span>
            <span className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-bold text-ink">{action.label}</span>
              <ArrowUpRight className="h-3 w-3 text-muted opacity-0 transition group-hover:opacity-100" />
            </span>
          </Link>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between rounded-2xl bg-sand/30 px-3 py-2.5">
        <div>
          <p className="text-[10px] font-bold text-ink">This month's pace</p>
          <p className="text-[9px] text-ink/75">You're saving at a healthy rate.</p>
        </div>
        <ArrowUpRight className="h-4 w-4 text-ink/40" />
      </div>
    </SectionCard>
  );
}
