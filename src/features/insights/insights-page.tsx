"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  LineChart,
  PiggyBank,
  Receipt,
  Repeat,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Gauge } from "@/components/finance/gauge";
import { Money, useMoney } from "@/components/finance/money";
import { useFinanceStore } from "@/store/finance-store";
import {
  averageMonthlyExpenses,
  budgetProgress,
  expensesIn,
  goalProgress,
  goalSaved,
  incomeIn,
  monthRange,
  monthlyFlow,
  monthlyRecurringTotal,
  netWorth,
  portfolioGain,
  portfolioValue,
  savingsRate,
  spendingByCategory,
  totalBalance,
  upcomingBills,
} from "@/lib/selectors";
import { sum, clamp } from "@/lib/utils";
import { DEMO_NOW } from "@/lib/seed";

export function InsightsPage() {
  const accounts = useFinanceStore((state) => state.accounts);
  const transactions = useFinanceStore((state) => state.transactions);
  const budgets = useFinanceStore((state) => state.budgets);
  const goals = useFinanceStore((state) => state.goals);
  const bills = useFinanceStore((state) => state.bills);
  const holdings = useFinanceStore((state) => state.holdings);
  const money = useMoney();

  const range = monthRange(new Date());
  const income = incomeIn(transactions, range);
  const expenses = expensesIn(transactions, range);
  const rate = savingsRate(income, expenses);
  const categories = spendingByCategory(transactions, range);
  const topCategory = categories[0];
  const progress = budgets.map((budget) => ({
    budget,
    ...budgetProgress(budget, transactions),
  }));
  const overBudget = progress.filter((item) => item.over);
  const underBudget = progress.filter((item) => item.percent <= 100);
  const emergency = goals.find((goal) => goal.emergencyFund);
  const emergencyProgress = emergency ? goalProgress(emergency) : null;
  const avgExpenses = averageMonthlyExpenses(transactions, 3);
  const runway = emergencyProgress && avgExpenses > 0 ? emergencyProgress.saved / avgExpenses : 0;
  const totalGoalSaved = sum(goals.map(goalSaved));
  const totalGoalTarget = sum(goals.map((goal) => goal.target));
  const goalOverall = totalGoalTarget > 0 ? (totalGoalSaved / totalGoalTarget) * 100 : 0;
  const flow = monthlyFlow(transactions, 6);
  const bestMonth = [...flow].sort((a, b) => b.net - a.net)[0];
  const portfolio = portfolioValue(holdings);
  const investmentGain = portfolioGain(holdings);
  const unpaid = upcomingBills(bills);
  const nextBillsTotal = sum(unpaid.slice(0, 5).map((bill) => bill.amount));
  const recurring = monthlyRecurringTotal(bills);
  const recurringShare = income > 0 ? (recurring / income) * 100 : 0;
  const net = netWorth(accounts, transactions, holdings);
  const cash = totalBalance(accounts, transactions);

  const savingsScore = clamp((rate / 40) * 100, 0, 100);
  const budgetScore = budgets.length > 0 ? (underBudget.length / budgets.length) * 100 : 0;
  const emergencyScore = clamp((runway / 6) * 100, 0, 100);
  const goalScore = clamp(goalOverall, 0, 100);
  const healthScore = Math.round(
    savingsScore * 0.35 + budgetScore * 0.25 + emergencyScore * 0.25 + goalScore * 0.15,
  );
  const healthLabel =
    healthScore >= 80
      ? "Excellent"
      : healthScore >= 65
        ? "Good"
        : healthScore >= 45
          ? "Fair"
          : "Needs attention";
  const healthVariant =
    healthScore >= 80 ? "positive" : healthScore >= 65 ? "accent" : healthScore >= 45 ? "warning" : "negative";

  const components = [
    { label: "Savings rate", value: savingsScore, raw: `${rate.toFixed(0)}% of income saved`, color: "#8FB94E", weight: "35%" },
    { label: "Budget adherence", value: budgetScore, raw: `${underBudget.length} of ${budgets.length} within limit`, color: "#5F8A76", weight: "25%" },
    { label: "Emergency runway", value: emergencyScore, raw: `${runway.toFixed(1)} months covered`, color: "#D9C56A", weight: "25%" },
    { label: "Goal progress", value: goalScore, raw: `${goalOverall.toFixed(0)}% of targets funded`, color: "#C9A6D8", weight: "15%" },
  ];

  const insights = [
    {
      id: "savings",
      icon: TrendingUp,
      color: "#DFEBCB",
      eyebrow: "Cash flow",
      title: rate >= 20 ? "Savings pace is healthy" : "Room to save more",
      metric: `${rate.toFixed(0)}% savings rate`,
      description: `You kept ${money(Math.max(0, income - expenses), { decimals: false })} of this month's income.`,
      href: "/analytics",
      cta: "Open analytics",
    },
    {
      id: "category",
      icon: Receipt,
      color: "#F6E3D3",
      eyebrow: "Spending",
      title: topCategory ? `${topCategory.category} leads spending` : "No spending yet",
      metric: topCategory ? money(topCategory.value, { decimals: false }) : "—",
      description: topCategory
        ? `That's ${((topCategory.value / Math.max(1, expenses)) * 100).toFixed(0)}% of this month's expenses.`
        : "Record an expense to see where money goes.",
      href: "/expenses",
      cta: "Review expenses",
    },
    {
      id: "budgets",
      icon: AlertTriangle,
      color: overBudget.length ? "#F0DCD6" : "#E8EEC8",
      eyebrow: "Budgets",
      title: overBudget.length ? `${overBudget.length} budgets over limit` : "All budgets on track",
      metric: overBudget.length ? `${overBudget.length} over` : `${budgets.length} healthy`,
      description: overBudget.length
        ? `Start with ${overBudget[0].budget.name} at ${overBudget[0].percent.toFixed(0)}% used.`
        : "Every category is inside its spending limit.",
      href: "/budgets",
      cta: "Manage budgets",
    },
    {
      id: "bills",
      icon: CalendarClock,
      color: "#F3EBCF",
      eyebrow: "Bills",
      title: `${unpaid.length} unpaid commitments`,
      metric: money(nextBillsTotal, { decimals: false }),
      description: "Next five bills combined. Keep due dates in view on the calendar.",
      href: "/bills",
      cta: "View bills",
    },
    {
      id: "emergency",
      icon: ShieldCheck,
      color: "#DDE8D5",
      eyebrow: "Safety net",
      title: emergency ? "Emergency fund is growing" : "No emergency fund yet",
      metric: `${runway.toFixed(1)} mo runway`,
      description: emergencyProgress
        ? `${Math.round(emergencyProgress.percent)}% of target, covering about ${runway.toFixed(1)} months of expenses.`
        : "Create a goal marked as an emergency fund to track runway.",
      href: "/savings",
      cta: "Open savings",
    },
    {
      id: "portfolio",
      icon: LineChart,
      color: "#E8EEC8",
      eyebrow: "Investments",
      title: investmentGain >= 0 ? "Portfolio is above cost" : "Portfolio below cost",
      metric: money(portfolio, { compact: true }),
      description: `Unrealized ${investmentGain >= 0 ? "gain" : "loss"} of ${money(Math.abs(investmentGain), { decimals: false })} on sample holdings.`,
      href: "/investments",
      cta: "Open portfolio",
    },
    {
      id: "subscriptions",
      icon: Repeat,
      color: "#D9E8E2",
      eyebrow: "Recurring",
      title: "Subscription load",
      metric: `${recurringShare.toFixed(0)}% of income`,
      description: `${money(recurring, { decimals: false })} in recurring commitments each month.`,
      href: "/bills",
      cta: "Review subscriptions",
    },
    {
      id: "best",
      icon: PiggyBank,
      color: "#EFDDE4",
      eyebrow: "Momentum",
      title: `${bestMonth?.label ?? "This month"} was your strongest month`,
      metric: bestMonth ? money(bestMonth.net, { decimals: false }) : "—",
      description: "Based on net cash flow across the last six months.",
      href: "/analytics",
      cta: "See the trend",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Financial insights"
        description="Clear, explainable observations computed from your own workspace data."
        breadcrumbs={[{ label: "Insights" }]}
        actions={
          <Link href="/analytics" className="page-action-link">
            Full analytics <ArrowUpRight className="icon-md" />
          </Link>
        }
      />

      <div className="content-grid">
        <SectionCard
          className="insights-health-card"
          title="Financial health"
          subtitle="A transparent score you can trace back to your data"
          action={<Badge variant={healthVariant}>{healthLabel}</Badge>}
        >
          <div className="health-body">
            <div className="health-gauge">
              <Gauge value={healthScore} label="health score" caption={`${healthScore} out of 100`} size={210} />
            </div>
            <div className="health-components">
              {components.map((component) => (
                <div key={component.label}>
                  <div className="health-component-head">
                    <span className="health-component-label">
                      {component.label}
                      <span className="health-component-weight">· weight {component.weight}</span>
                    </span>
                    <span className="health-component-value">{component.value.toFixed(0)}%</span>
                  </div>
                  <Progress value={component.value} color={component.color} thickness="sm" label={`${component.label} score`} />
                  <p className="health-component-note">{component.raw}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="health-note">
            This score is a simple weighted summary of your savings rate, budget adherence,
            emergency runway and goal progress. It is not financial advice.
          </p>
        </SectionCard>

        <div className="insights-snapshot-card">
          <div className="snapshot-head">
            <p className="snapshot-kicker">Financial snapshot</p>
            <Sparkles className="snapshot-icon" />
          </div>
          <p className="snapshot-label">Estimated net worth</p>
          <p className="snapshot-value">
            <Money value={net} />
          </p>
          <div className="snapshot-rows">
            {[
              { label: "Cash accounts", value: cash },
              { label: "Sample portfolio", value: portfolio },
              { label: "Goals saved", value: totalGoalSaved },
            ].map((row) => (
              <div key={row.label} className="snapshot-row">
                <span className="snapshot-row-label">{row.label}</span>
                <Money value={row.value} className="snapshot-row-value" />
              </div>
            ))}
          </div>
          <div className="snapshot-income">
            <p className="snapshot-income-label">
              <Wallet className="icon-xs" /> Monthly income
            </p>
            <Money value={income} className="snapshot-income-value" />
            <p className="snapshot-income-date">
              {DEMO_NOW.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </p>
          </div>
        </div>
      </div>

      <div className="section-heading-row section-heading-row-pushed">
        <h2 className="section-heading">What stands out</h2>
        <span className="section-heading-note">Generated from local data</span>
      </div>

      <div className="insights-grid">
        {insights.map((insight) => (
          <Link key={insight.id} href={insight.href} className="group insight-card">
            <div className="insight-card-head">
              <span className="insight-card-icon" style={{ backgroundColor: insight.color }}>
                <insight.icon className="icon-md" />
              </span>
              <span className="insight-card-eyebrow">{insight.eyebrow}</span>
            </div>
            <p className="insight-card-title">{insight.title}</p>
            <p className="insight-card-metric">{insight.metric}</p>
            <p className="insight-card-text">{insight.description}</p>
            <span className="insight-card-cta">
              {insight.cta}
              <ArrowUpRight className="insight-card-arrow" />
            </span>
          </Link>
        ))}
      </div>

      <div className="insights-note">
        <Target className="insights-note-icon" />
        Insights are computed from your local demo data. No AI service, bank connection or live market
        feed is involved.
      </div>
    </div>
  );
}
