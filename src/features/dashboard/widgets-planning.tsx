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
      <div className="fin-relative fin-flex fin-h-full fin-min-h-224px fin-flex-col fin-justify-between fin-overflow-hidden fin-rounded-card fin-bg-dark fin-p-5 fin-text-white fin-shadow-card">
        <div className="fin-pointer-events-none fin-absolute fin-neg-right-12 fin-neg-top-12 fin-h-40 fin-w-40 fin-rounded-full fin-bg-accent-20 fin-blur-2xl" />
        <div className="fin-pointer-events-none fin-absolute fin-neg-bottom-16 fin-neg-left-10 fin-h-44 fin-w-44 fin-rounded-full fin-bg-white-0-04 fin-blur-2xl" />
        <div className="fin-relative fin-flex fin-items-center fin-justify-between fin-gap-2">
          <span className="fin-flex fin-h-10 fin-w-10 fin-items-center fin-justify-center fin-rounded-full fin-bg-white-10">
            <Gem className="fin-h-4 fin-w-4" />
          </span>
          {activated ? (
            <Badge className="fin-bg-white-15 fin-text-white">Demo active</Badge>
          ) : (
            <span className="fin-text-8px fin-font-bold fin-uppercase fin-tracking-0-2em fin-text-white-60">
              Finora Premium
            </span>
          )}
        </div>
        <div className="fin-relative fin-mt-6">
          <h3 className="fin-text-lg fin-font-extrabold fin-tracking-tight">More features?</h3>
          <p className="fin-mt-1 fin-max-w-23ch fin-text-11px fin-leading-5 fin-text-white-55">
            Update your account to premium to get more features.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setOpen(true)}
          className="fin-relative fin-mt-4 fin-w-fit fin-gap-1-5 fin-bg-white fin-text-14201a fin-hover-bg-white-90"
        >
          Go to premium <ArrowUpRight className="fin-h-3-5 fin-w-3-5" />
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
              <Check className="fin-h-3-5 fin-w-3-5" /> Activate demo
            </Button>
          </>
        }
      >
        <div className="fin-space-y-2-5">
          {PREMIUM_FEATURES.map((feature) => (
            <div key={feature.title} className="fin-flex fin-items-start fin-gap-3 fin-rounded-2xl fin-bg-ink-0-03 fin-p-3">
              <span className="fin-flex fin-h-8 fin-w-8 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl fin-bg-accent-25 fin-text-accent-strong fin-dark-text-accent">
                <feature.icon className="fin-h-3-5 fin-w-3-5" />
              </span>
              <div>
                <p className="fin-text-11px fin-font-bold fin-text-ink">{feature.title}</p>
                <p className="fin-mt-0-5 fin-text-10px fin-leading-4 fin-text-muted">{feature.description}</p>
              </div>
            </div>
          ))}
          <p className="fin-pt-1 fin-text-center fin-text-9px fin-font-medium fin-text-muted">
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
      className="fin-h-full"
      title="Financial goals"
      subtitle="What you're building toward"
      action={
        <Link
          href="/savings?new=1"
          aria-label="Create a goal"
          className="fin-flex fin-h-8 fin-w-8 fin-items-center fin-justify-center fin-rounded-full fin-bg-ink-0-05 fin-text-muted fin-transition fin-hover-bg-ink-10 fin-hover-text-ink"
        >
          <Plus className="fin-h-3-5 fin-w-3-5" />
        </Link>
      }
    >
      {top.length === 0 ? (
        <EmptyState icon={Target} title="No goals yet" description="Create a goal to start saving." compact />
      ) : (
        <div className="fin-space-y-4">
          {top.map((goal) => {
            const progress = goalProgress(goal);
            return (
              <Link key={goal.id} href="/savings" className="fin-group fin-block">
                <div className="fin-flex fin-items-center fin-gap-2-5">
                  <IconBubble icon={goal.icon} color={goal.color} size="sm" />
                  <div className="fin-min-w-0 fin-flex-1">
                    <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink fin-group-hover-underline">
                      {goal.name}
                    </p>
                    <p className="fin-mt-0-5 fin-text-9px fin-font-medium fin-text-muted">
                      {progress.percent.toFixed(0)}% funded
                    </p>
                  </div>
                  <div className="fin-text-right">
                    <Money value={progress.saved} className="fin-block fin-text-10px fin-font-extrabold fin-text-ink" />
                    <span className="fin-text-8px fin-font-medium fin-text-muted">
                      of <Money value={goal.target} compact />
                    </span>
                  </div>
                </div>
                <Progress value={progress.percent} color={goal.color} thickness="sm" className="fin-mt-2" label={`${goal.name} funding progress`} />
              </Link>
            );
          })}
        </div>
      )}
      <Link
        href="/savings"
        className="fin-mt-5 fin-flex fin-items-center fin-justify-center fin-gap-1 fin-rounded-2xl fin-bg-ink-0-03 fin-py-2 fin-text-10px fin-font-bold fin-text-muted fin-transition fin-hover-bg-ink-0-06 fin-hover-text-ink"
      >
        View all goals <ChevronRight className="fin-h-3 fin-w-3" />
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
      className="fin-h-full"
      title="Spending breakdown"
      subtitle={previous ? "Last month" : "This month"}
      action={
        <Dropdown
          label="Spending period"
          trigger={<MoreHorizontal className="fin-h-4 fin-w-4" />}
          triggerClassName="fin-h-8 fin-w-8 fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink"
          contentClassName="fin-w-40"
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
                <span className="fin-text-9px fin-font-semibold fin-uppercase fin-tracking-0-1em fin-text-muted">
                  Spent
                </span>
                <span className="fin-money fin-mt-0-5 fin-text-sm fin-font-extrabold fin-text-ink">
                  {money(total, { compact: true })}
                </span>
              </div>
            </div>
          </div>
          <div className="fin-mt-2 fin-grid fin-grid-cols-2 fin-gap-x-3 fin-gap-y-1-5">
            {chartData.slice(0, 4).map((entry) => (
              <div key={entry.category} className="fin-flex fin-items-center fin-gap-1-5">
                <span className="fin-h-1-5 fin-w-1-5 fin-shrink-0 fin-rounded-full" style={{ backgroundColor: entry.fill }} />
                <span className="fin-min-w-0 fin-flex-1 fin-truncate fin-text-9px fin-font-medium fin-text-muted">
                  {entry.category}
                </span>
                <span className="fin-money fin-text-9px fin-font-bold fin-text-ink">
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
      className="fin-h-full"
      title="Accounts"
      subtitle={`${accounts.length} accounts · net cash`}
      action={
        <Link
          href="/accounts"
          className="fin-text-10px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink"
        >
          Manage
        </Link>
      }
    >
      <div className="fin-mb-1 fin-flex fin-items-end fin-justify-between fin-rounded-2xl fin-bg-ink-0-03 fin-px-3 fin-py-2-5">
        <span className="fin-text-9px fin-font-semibold fin-uppercase fin-tracking-0-1em fin-text-muted">
          Total balance
        </span>
        <Balance value={total} className="fin-text-sm fin-font-extrabold fin-text-ink" />
      </div>
      <div className="fin-mt-1 fin-space-y-0-5">
        {accounts.map((account) => (
          <Link
            key={account.id}
            href={`/accounts/detail?id=${account.id}`}
            className="fin-group fin-flex fin-items-center fin-gap-2-5 fin-rounded-2xl fin-px-1-5 fin-py-2 fin-transition fin-hover-bg-ink-0-03"
          >
            <AccountIcon type={account.type} color={account.color} size="sm" />
            <div className="fin-min-w-0 fin-flex-1">
              <p className="fin-truncate fin-text-10-5px fin-font-bold fin-text-ink">{account.name}</p>
              <p className="fin-truncate fin-text-8-5px fin-font-medium fin-text-muted">
                {account.institution} · ••{account.last4}
              </p>
            </div>
            <Balance
              value={accountBalance(account, transactions)}
              className="fin-text-10px fin-font-extrabold fin-text-ink"
            />
            <ChevronRight className="fin-h-3 fin-w-3 fin-text-muted-50 fin-transition fin-group-hover-translate-x-0-5 fin-group-hover-text-muted" />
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
    <SectionCard className="fin-h-full" title="Quick actions" subtitle="Shortcuts for common tasks">
      <div className="fin-grid fin-grid-cols-2 fin-gap-2">
        {actions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className="fin-group fin-flex fin-flex-col fin-justify-between fin-gap-3 fin-rounded-2xl fin-bg-ink-0-03 fin-p-3 fin-transition fin-hover-bg-accent-15"
          >
            <span
              className="fin-flex fin-h-8 fin-w-8 fin-items-center fin-justify-center fin-rounded-xl fin-text-14201a"
              style={{ backgroundColor: action.color }}
            >
              <action.icon className="fin-h-3-5 fin-w-3-5" />
            </span>
            <span className="fin-flex fin-items-center fin-justify-between fin-gap-1">
              <span className="fin-text-10px fin-font-bold fin-text-ink">{action.label}</span>
              <ArrowUpRight className="fin-h-3 fin-w-3 fin-text-muted fin-opacity-0 fin-transition fin-group-hover-opacity-100" />
            </span>
          </Link>
        ))}
      </div>
      <div className="fin-mt-3 fin-flex fin-items-center fin-justify-between fin-rounded-2xl fin-bg-sand-30 fin-px-3 fin-py-2-5">
        <div>
          <p className="fin-text-10px fin-font-bold fin-text-ink">This month's pace</p>
          <p className="text-[9px] text-ink/75">You're saving at a healthy rate.</p>
        </div>
        <ArrowUpRight className="fin-h-4 fin-w-4 fin-text-ink-40" />
      </div>
    </SectionCard>
  );
}
