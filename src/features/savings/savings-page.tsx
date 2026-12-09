"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { endOfMonth, format, parseISO, startOfMonth, subMonths } from "date-fns";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CalendarClock,
  MoreHorizontal,
  Pencil,
  PiggyBank,
  Plus,
  ShieldCheck,
  Target,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/finance/stat-card";
import { ProgressRing } from "@/components/finance/progress-ring";
import { IconBubble, AccountIcon } from "@/components/finance/icons";
import { Balance, Money, useMoney } from "@/components/finance/money";
import { ChartTooltip } from "@/components/finance/chart-tooltip";
import { Drawer } from "@/components/ui/drawer";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import {
  accountBalance,
  averageMonthlyExpenses,
  goalProgress,
  goalSaved,
} from "@/lib/selectors";
import { sum } from "@/lib/utils";
import type { Goal, GoalContribution } from "@/lib/types";
import { GoalForm } from "./goal-form";
import { ContributionForm } from "./contribution-form";

interface ContributionTarget {
  goalId: string;
  contribution: GoalContribution;
}

export function SavingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const goals = useFinanceStore((state) => state.goals);
  const accounts = useFinanceStore((state) => state.accounts);
  const transactions = useFinanceStore((state) => state.transactions);
  const deleteGoal = useFinanceStore((state) => state.deleteGoal);
  const deleteContribution = useFinanceStore((state) => state.deleteGoalContribution);
  const money = useMoney();
  const [goalFormOpen, setGoalFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [contributionGoal, setContributionGoal] = useState<Goal | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Goal | null>(null);
  const [contributionTarget, setContributionTarget] = useState<ContributionTarget | null>(null);

  useEffect(() => {
    if (searchParams.get("new")) {
      setEditingGoal(null);
      setGoalFormOpen(true);
      router.replace("/savings");
    }
  }, [searchParams, router]);

  const totalSaved = sum(goals.map((goal) => goalSaved(goal)));
  const totalTarget = sum(goals.map((goal) => goal.target));
  const overall = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;
  const completed = goals.filter((goal) => goalSaved(goal) >= goal.target).length;
  const emergency = goals.find((goal) => goal.emergencyFund);
  const emergencyProgress = emergency ? goalProgress(emergency) : null;
  const averageExpenses = averageMonthlyExpenses(transactions, 3);
  const runway =
    emergencyProgress && averageExpenses > 0 ? emergencyProgress.saved / averageExpenses : 0;

  const savingsAccounts = accounts.filter((account) => account.type === "savings");
  const savingsTotal = sum(savingsAccounts.map((account) => accountBalance(account, transactions)));

  const allContributions = goals.flatMap((goal) =>
    goal.contributions.map((contribution) => ({
      ...contribution,
      goalId: goal.id,
      goalName: goal.name,
      goalColor: goal.color,
      goalIcon: goal.icon,
    })),
  );
  const growth = Array.from({ length: 6 }, (_, index) => {
    const month = subMonths(startOfMonth(new Date()), 5 - index);
    const cutoff = endOfMonth(month);
    return {
      label: format(month, "MMM"),
      value: allContributions
        .filter((contribution) => parseISO(contribution.date) <= cutoff)
        .reduce((total, contribution) => total + contribution.amount, 0),
    };
  });
  const recentContributions = [...allContributions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  const openContribution = (goal: Goal) => setContributionGoal(goal);

  return (
    <div>
      <PageHeader
        title="Savings & goals"
        description="Earmark money, watch progress grow and keep your safety net in view."
        breadcrumbs={[{ label: "Savings & goals" }]}
        actions={
          <Button
            onClick={() => {
              setEditingGoal(null);
              setGoalFormOpen(true);
            }}
            className="gap-1.5"
          >
            <Plus className="h-4 w-4" /> Add goal
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total saved" value={<Money value={totalSaved} />} hint={`${goals.length} goals`} icon={PiggyBank} />
        <StatCard label="Overall progress" value={`${overall.toFixed(0)}%`} hint={`of ${money(totalTarget, { compact: true })} target`} icon={TrendingUp} accent="rgb(var(--positive) / 0.2)" />
        <StatCard label="Goals completed" value={completed} hint={`${goals.length - completed} still in progress`} icon={Target} />
        <StatCard label="Savings accounts" value={<Balance value={savingsTotal} />} hint={`${savingsAccounts.length} accounts`} icon={Wallet} accent="rgb(var(--sand))" />
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <SectionCard
          className="xl:col-span-7"
          title="Emergency fund"
          subtitle="Your safety net and how long it could cover you"
          action={<Badge variant="accent">Priority</Badge>}
        >
          {emergency && emergencyProgress ? (
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <ProgressRing
                value={emergencyProgress.percent}
                size={124}
                strokeWidth={9}
                color={emergency.color}
                label={<span className="text-sm font-extrabold">{emergencyProgress.percent.toFixed(0)}%</span>}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[26px] font-extrabold leading-none tracking-tightest text-ink">
                  <Money value={emergencyProgress.saved} />
                </p>
                <p className="mt-1.5 text-[10px] text-muted">
                  of <Money value={emergency.target} /> target · <Money value={emergencyProgress.remaining} /> to go
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge variant="positive">
                    <ShieldCheck className="h-3 w-3" /> {runway.toFixed(1)} months runway
                  </Badge>
                  <Badge variant="neutral">{emergency.contributions.length} contributions</Badge>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Button size="sm" onClick={() => openContribution(emergency)}>
                    <Plus className="h-3.5 w-3.5" /> Contribute
                  </Button>
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      setEditingGoal(emergency);
                      setGoalFormOpen(true);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={ShieldCheck}
              title="No emergency fund yet"
              description="Create a goal and mark it as your emergency fund to track runway here."
              action={
                <Button size="sm" onClick={() => setGoalFormOpen(true)}>
                  Create emergency fund
                </Button>
              }
              compact
            />
          )}
        </SectionCard>

        <SectionCard className="xl:col-span-5" title="Savings growth" subtitle="Cumulative goal contributions">
          <div className="h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart accessibilityLayer data={growth} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="savings-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5F8A76" stopOpacity={0.42} />
                    <stop offset="100%" stopColor="#5F8A76" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgb(var(--ink) / 0.06)" strokeDasharray="3 4" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "rgb(var(--muted))", fontWeight: 600 }} dy={8} />
                <YAxis hide />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: "rgb(var(--ink) / 0.1)" }} />
                <Area type="monotone" dataKey="value" name="Saved" stroke="#5F8A76" strokeWidth={2.4} fill="url(#savings-fill)" activeDot={{ r: 4, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-2xl bg-ink/[0.03] px-3 py-2.5">
            <span className="flex items-center gap-1.5 text-[9px] font-semibold text-muted">
              <CalendarClock className="h-3 w-3" /> Average monthly expenses
            </span>
            <Money value={averageExpenses} className="text-[10px] font-extrabold text-ink" />
          </div>
        </SectionCard>
      </div>

      <div className="mb-3 mt-6 flex items-center justify-between gap-2">
        <h2 className="text-sm font-extrabold text-ink">Your goals</h2>
        <button
          type="button"
          onClick={() => {
            setEditingGoal(null);
            setGoalFormOpen(true);
          }}
          className="flex items-center gap-1 text-[10px] font-bold text-muted transition hover:text-ink"
        >
          <Plus className="h-3 w-3" /> New goal
        </button>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals yet"
          description="Create your first savings goal and start contributing."
          action={
            <Button size="sm" onClick={() => setGoalFormOpen(true)}>
              Create a goal
            </Button>
          }
          className="bg-surface"
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {goals.map((goal) => {
            const progress = goalProgress(goal);
            return (
              <Card key={goal.id} className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <IconBubble icon={goal.icon} color={goal.color} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-extrabold text-ink">{goal.name}</p>
                      <p className="mt-0.5 text-[9px] text-muted">
                        Due {format(parseISO(goal.deadline), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                  <Dropdown
                    label={`Actions for ${goal.name}`}
                    trigger={<MoreHorizontal className="h-4 w-4" />}
                    triggerClassName="h-8 w-8 text-muted hover:bg-ink/5 hover:text-ink"
                    contentClassName="w-44"
                  >
                    <DropdownItem icon={Pencil} onSelect={() => { setEditingGoal(goal); setGoalFormOpen(true); }}>
                      Edit goal
                    </DropdownItem>
                    <DropdownItem icon={Plus} onSelect={() => openContribution(goal)}>
                      Add contribution
                    </DropdownItem>
                    <DropdownSeparator />
                    <DropdownItem icon={Trash2} destructive onSelect={() => setDeleteTarget(goal)}>
                      Delete goal
                    </DropdownItem>
                  </Dropdown>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <ProgressRing
                    value={progress.percent}
                    size={60}
                    strokeWidth={6}
                    color={goal.color}
                    label={<span className="text-[10px] font-extrabold">{progress.percent.toFixed(0)}%</span>}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-end justify-between gap-2">
                      <Money value={progress.saved} className="text-base font-extrabold text-ink" />
                      <span className="text-[8px] text-muted">of <Money value={goal.target} compact /></span>
                    </div>
                    <Progress value={progress.percent} color={goal.color} thickness="sm" className="mt-2" label={`${goal.name} funding progress`} />
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[8px] text-muted"><Money value={progress.remaining} compact /> to go</span>
                      <Badge variant={progress.complete ? "positive" : progress.percent >= 75 ? "warning" : "neutral"}>
                        {progress.complete ? "Complete" : progress.percent >= 75 ? "Almost" : "In progress"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <Button variant="soft" size="sm" className="mt-4 w-full gap-1.5" onClick={() => openContribution(goal)}>
                  <Plus className="h-3.5 w-3.5" /> Contribute
                </Button>
              </Card>
            );
          })}
        </div>
      )}

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <SectionCard className="xl:col-span-7" title="Recent contributions" subtitle="Latest progress across all goals">
          {recentContributions.length === 0 ? (
            <EmptyState icon={PiggyBank} title="No contributions yet" description="Add money to a goal to start." compact />
          ) : (
            <div className="divide-y divide-ink/[0.05]">
              {recentContributions.map((contribution) => (
                <div key={contribution.id} className="flex items-center gap-2.5 py-2.5">
                  <IconBubble icon={contribution.goalIcon} color={contribution.goalColor} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-bold text-ink">{contribution.goalName}</p>
                    <p className="truncate text-[9px] text-muted">
                      {format(parseISO(contribution.date), "MMM d, yyyy")}
                      {contribution.note ? ` · ${contribution.note}` : ""}
                    </p>
                  </div>
                  <Money value={contribution.amount} className="text-[11px] font-extrabold text-positive" />
                  <button
                    type="button"
                    onClick={() => setContributionTarget({ goalId: contribution.goalId, contribution })}
                    aria-label="Remove contribution"
                    className="rounded-full p-1 text-muted transition hover:bg-negative/10 hover:text-negative"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          className="xl:col-span-5"
          title="Savings accounts"
          subtitle="Cash set aside outside your goals"
          action={
            <Link href="/accounts" className="text-[10px] font-bold text-muted transition hover:text-ink">
              Manage
            </Link>
          }
        >
          {savingsAccounts.length === 0 ? (
            <EmptyState icon={Wallet} title="No savings accounts" description="Add one from Accounts." compact />
          ) : (
            <div className="space-y-1">
              {savingsAccounts.map((account) => (
                <Link key={account.id} href={`/accounts/detail?id=${account.id}`} className="flex items-center gap-2.5 rounded-2xl px-1.5 py-2.5 transition hover:bg-ink/[0.03]">
                  <AccountIcon type={account.type} color={account.color} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-bold text-ink">{account.name}</p>
                    <p className="text-[9px] text-muted">{account.institution} · ••{account.last4}</p>
                  </div>
                  <Balance value={accountBalance(account, transactions)} className="text-[10px] font-extrabold text-ink" />
                </Link>
              ))}
              <div className="mt-2 flex items-center justify-between rounded-2xl bg-ink/[0.03] px-3 py-2.5">
                <span className="text-[9px] font-semibold text-muted">Total set aside</span>
                <Balance value={savingsTotal} className="text-[11px] font-extrabold text-ink" />
              </div>
            </div>
          )}
        </SectionCard>
      </div>

      <Drawer
        open={goalFormOpen}
        onClose={() => {
          setGoalFormOpen(false);
          setEditingGoal(null);
        }}
        title={editingGoal ? "Edit goal" : "Create a goal"}
        description="Give it a target, a deadline and a purpose."
      >
        <GoalForm
          key={editingGoal?.id ?? "new"}
          goal={editingGoal}
          onSaved={() => {
            setGoalFormOpen(false);
            setEditingGoal(null);
          }}
          onCancel={() => {
            setGoalFormOpen(false);
            setEditingGoal(null);
          }}
        />
      </Drawer>

      <Drawer
        open={Boolean(contributionGoal)}
        onClose={() => setContributionGoal(null)}
        title="Add contribution"
        description="Record progress toward this goal."
      >
        {contributionGoal ? (
          <ContributionForm
            goal={contributionGoal}
            onSaved={() => setContributionGoal(null)}
            onCancel={() => setContributionGoal(null)}
          />
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name ?? "goal"}?`}
        description="Its contribution history is removed too. Account balances are not affected."
        confirmLabel="Delete goal"
        onConfirm={() => {
          if (deleteTarget) {
            deleteGoal(deleteTarget.id);
            toast.success("Goal deleted");
            setDeleteTarget(null);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(contributionTarget)}
        onOpenChange={(open) => !open && setContributionTarget(null)}
        title="Remove this contribution?"
        description="Your goal progress will be recalculated. Account balances are not affected."
        confirmLabel="Remove contribution"
        onConfirm={() => {
          if (contributionTarget) {
            deleteContribution(contributionTarget.goalId, contributionTarget.contribution.id);
            toast.success("Contribution removed");
            setContributionTarget(null);
          }
        }}
      />
    </div>
  );
}
