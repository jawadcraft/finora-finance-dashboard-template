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
      <div className="premium-card">
        <div className="premium-glow premium-glow-accent" />
        <div className="premium-glow premium-glow-soft" />
        <div className="premium-head">
          <span className="premium-icon">
            <Gem />
          </span>
          {activated ? (
            <Badge className="premium-badge">Demo active</Badge>
          ) : (
            <span className="premium-kicker">Finora Premium</span>
          )}
        </div>
        <div className="premium-body">
          <h3 className="premium-title">More features?</h3>
          <p className="premium-text">
            Update your account to premium to get more features.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setOpen(true)}
          className="premium-cta"
        >
          Go to premium <ArrowUpRight className="icon-sm" />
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
              <Check className="icon-sm" /> Activate demo
            </Button>
          </>
        }
      >
        <div className="premium-modal-list">
          {PREMIUM_FEATURES.map((feature) => (
            <div key={feature.title} className="premium-feature">
              <span className="premium-feature-icon">
                <feature.icon />
              </span>
              <div>
                <p className="premium-feature-title">{feature.title}</p>
                <p className="premium-feature-text">{feature.description}</p>
              </div>
            </div>
          ))}
          <p className="premium-modal-note">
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
      className="widget-fill"
      title="Financial goals"
      subtitle="What you're building toward"
      action={
        <Link href="/savings?new=1" aria-label="Create a goal" className="goal-add-link">
          <Plus className="icon-sm" />
        </Link>
      }
    >
      {top.length === 0 ? (
        <EmptyState icon={Target} title="No goals yet" description="Create a goal to start saving." compact />
      ) : (
        <div className="goal-list">
          {top.map((goal) => {
            const progress = goalProgress(goal);
            return (
              <Link key={goal.id} href="/savings" className="group goal-row">
                <div className="goal-row-head">
                  <IconBubble icon={goal.icon} color={goal.color} size="sm" />
                  <div className="goal-row-copy">
                    <p className="goal-row-title">{goal.name}</p>
                    <p className="goal-row-meta">{progress.percent.toFixed(0)}% funded</p>
                  </div>
                  <div className="goal-row-amount">
                    <Money value={progress.saved} className="goal-row-saved" />
                    <span className="goal-row-target">
                      of <Money value={goal.target} compact />
                    </span>
                  </div>
                </div>
                <Progress value={progress.percent} color={goal.color} thickness="sm" className="goal-progress" label={`${goal.name} funding progress`} />
              </Link>
            );
          })}
        </div>
      )}
      <Link href="/savings" className="goal-view-all">
        View all goals <ChevronRight className="icon-xs" />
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
      className="widget-fill"
      title="Spending breakdown"
      subtitle={previous ? "Last month" : "This month"}
      action={
        <Dropdown
          label="Spending period"
          trigger={<MoreHorizontal className="icon-md" />}
          triggerClassName="widget-menu-trigger"
          contentClassName="dropdown-panel-compact"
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
                <span className="donut-label">Spent</span>
                <span className="donut-value">{money(total, { compact: true })}</span>
              </div>
            </div>
          </div>
          <div className="spending-legend">
            {chartData.slice(0, 4).map((entry) => (
              <div key={entry.category} className="spending-legend-item">
                <span className="spending-legend-dot" style={{ backgroundColor: entry.fill }} />
                <span className="spending-legend-label">{entry.category}</span>
                <span className="spending-legend-value">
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
      className="widget-fill"
      title="Accounts"
      subtitle={`${accounts.length} accounts · net cash`}
      action={
        <Link href="/accounts" className="section-link-plain">
          Manage
        </Link>
      }
    >
      <div className="accounts-total">
        <span className="accounts-total-label">Total balance</span>
        <Balance value={total} className="accounts-total-value" />
      </div>
      <div className="accounts-list">
        {accounts.map((account) => (
          <Link
            key={account.id}
            href={`/accounts/detail?id=${account.id}`}
            className="group account-row"
          >
            <AccountIcon type={account.type} color={account.color} size="sm" />
            <div className="account-row-copy">
              <p className="account-row-name">{account.name}</p>
              <p className="account-row-meta">
                {account.institution} · ••{account.last4}
              </p>
            </div>
            <Balance
              value={accountBalance(account, transactions)}
              className="account-row-balance"
            />
            <ChevronRight className="account-row-chevron" />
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
    <SectionCard className="widget-fill" title="Quick actions" subtitle="Shortcuts for common tasks">
      <div className="quick-grid">
        {actions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className="group quick-action"
          >
            <span
              className="quick-action-icon"
              style={{ backgroundColor: action.color }}
            >
              <action.icon className="icon-sm" />
            </span>
            <span className="quick-action-foot">
              <span className="quick-action-label">{action.label}</span>
              <ArrowUpRight className="quick-action-arrow" />
            </span>
          </Link>
        ))}
      </div>
      <div className="quick-pace">
        <div>
          <p className="quick-pace-title">This month's pace</p>
          <p className="text-[9px] text-ink/75">You're saving at a healthy rate.</p>
        </div>
        <ArrowUpRight className="quick-pace-arrow" />
      </div>
    </SectionCard>
  );
}
