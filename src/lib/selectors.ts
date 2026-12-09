import {
  differenceInCalendarDays,
  endOfMonth,
  endOfYear,
  format,
  isAfter,
  isWithinInterval,
  parseISO,
  startOfMonth,
  startOfYear,
  subMonths,
} from "date-fns";
import type {
  Account,
  Bill,
  Budget,
  Goal,
  Holding,
  Transaction,
} from "./types";
import { getCategory } from "./categories";

export interface DateRange {
  start: Date;
  end: Date;
}

export function toDate(value: string | Date) {
  return typeof value === "string" ? parseISO(value) : value;
}

export function accountBalance(
  account: Account,
  transactions: Transaction[],
  options: { includePending?: boolean } = {},
) {
  const { includePending = true } = options;
  return transactions.reduce((balance, transaction) => {
    if (!includePending && transaction.status === "pending") return balance;
    let next = balance;
    if (transaction.accountId === account.id) {
      next += transaction.type === "income" ? transaction.amount : -transaction.amount;
    }
    if (transaction.type === "transfer" && transaction.toAccountId === account.id) {
      next += transaction.amount;
    }
    return next;
  }, account.openingBalance);
}

export function transactionAmountForAccount(transaction: Transaction, accountId: string) {
  if (transaction.type === "transfer") {
    if (transaction.accountId === accountId) return -transaction.amount;
    if (transaction.toAccountId === accountId) return transaction.amount;
    return 0;
  }
  if (transaction.accountId !== accountId) return 0;
  return transaction.type === "income" ? transaction.amount : -transaction.amount;
}

export function totalBalance(accounts: Account[], transactions: Transaction[]) {
  return accounts.reduce((total, account) => total + accountBalance(account, transactions), 0);
}

export function portfolioCost(holdings: Holding[]) {
  return holdings.reduce((total, holding) => total + holding.shares * holding.avgCost, 0);
}

export function portfolioValue(holdings: Holding[]) {
  return holdings.reduce((total, holding) => total + holding.shares * holding.price, 0);
}

export function portfolioGain(holdings: Holding[]) {
  return portfolioValue(holdings) - portfolioCost(holdings);
}

export function netWorth(
  accounts: Account[],
  transactions: Transaction[],
  holdings: Holding[],
) {
  return totalBalance(accounts, transactions) + portfolioValue(holdings);
}

export function inRange(transaction: Transaction, range?: DateRange) {
  if (!range) return true;
  const date = toDate(transaction.date);
  return isWithinInterval(date, { start: range.start, end: range.end });
}

export function monthRange(anchor: Date): DateRange {
  return { start: startOfMonth(anchor), end: endOfMonth(anchor) };
}

export function yearRange(anchor: Date): DateRange {
  return { start: startOfYear(anchor), end: endOfYear(anchor) };
}

export function incomeIn(transactions: Transaction[], range?: DateRange) {
  return transactions
    .filter((t) => t.type === "income" && inRange(t, range))
    .reduce((total, t) => total + t.amount, 0);
}

export function expensesIn(transactions: Transaction[], range?: DateRange) {
  return transactions
    .filter((t) => t.type === "expense" && inRange(t, range))
    .reduce((total, t) => total + t.amount, 0);
}

export function savingsRate(income: number, expenses: number) {
  if (income <= 0) return 0;
  return Math.max(0, Math.min(100, ((income - expenses) / income) * 100));
}

export interface MonthlyFlow {
  key: string;
  label: string;
  income: number;
  expenses: number;
  net: number;
}

export function monthlyFlow(
  transactions: Transaction[],
  count = 6,
  anchor: Date = new Date(),
): MonthlyFlow[] {
  return Array.from({ length: count }, (_, index) => {
    const month = subMonths(startOfMonth(anchor), count - 1 - index);
    const range = monthRange(month);
    const income = incomeIn(transactions, range);
    const expenses = expensesIn(transactions, range);
    return {
      key: format(month, "yyyy-MM"),
      label: format(month, "MMM"),
      income,
      expenses,
      net: income - expenses,
    };
  });
}

export function balanceSeries(
  accounts: Account[],
  transactions: Transaction[],
  count = 6,
  anchor: Date = new Date(),
) {
  const opening = accounts.reduce((total, account) => total + account.openingBalance, 0);
  return Array.from({ length: count }, (_, index) => {
    const month = subMonths(startOfMonth(anchor), count - 1 - index);
    const cutoff = endOfMonth(month);
    const net = transactions
      .filter((t) => !isAfter(toDate(t.date), cutoff))
      .reduce((total, t) => {
        if (t.type === "income") return total + t.amount;
        if (t.type === "expense") return total - t.amount;
        return total;
      }, 0);
    return { label: format(month, "MMM"), value: opening + net };
  });
}

export function spendingByCategory(transactions: Transaction[], range?: DateRange) {
  const totals = new Map<string, number>();
  transactions
    .filter((t) => t.type === "expense" && inRange(t, range))
    .forEach((t) => totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount));
  return [...totals.entries()]
    .map(([category, value]) => ({
      category,
      value,
      color: getCategory(category).color,
    }))
    .sort((a, b) => b.value - a.value);
}

export function incomeByCategory(transactions: Transaction[], range?: DateRange) {
  const totals = new Map<string, number>();
  transactions
    .filter((t) => t.type === "income" && inRange(t, range))
    .forEach((t) => totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount));
  return [...totals.entries()]
    .map(([category, value]) => ({
      category,
      value,
      color: getCategory(category).color,
    }))
    .sort((a, b) => b.value - a.value);
}

export function topMerchants(transactions: Transaction[], limit = 5) {
  const totals = new Map<string, { name: string; total: number; count: number }>();
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      const name = t.merchant ?? t.description;
      const existing = totals.get(name) ?? { name, total: 0, count: 0 };
      existing.total += t.amount;
      existing.count += 1;
      totals.set(name, existing);
    });
  return [...totals.values()].sort((a, b) => b.total - a.total).slice(0, limit);
}

export function budgetSpent(budget: Budget, transactions: Transaction[], anchor: Date = new Date()) {
  const range = budget.period === "yearly" ? yearRange(anchor) : monthRange(anchor);
  return transactions
    .filter(
      (t) =>
        t.type === "expense" && t.category === budget.category && inRange(t, range),
    )
    .reduce((total, t) => total + t.amount, 0);
}

export function budgetProgress(budget: Budget, transactions: Transaction[], anchor?: Date) {
  const spent = budgetSpent(budget, transactions, anchor);
  const percent = budget.limit > 0 ? (spent / budget.limit) * 100 : 0;
  return {
    spent,
    remaining: budget.limit - spent,
    percent,
    over: spent > budget.limit,
  };
}

export function goalSaved(goal: Goal) {
  return goal.contributions.reduce((total, contribution) => total + contribution.amount, 0);
}

export function goalProgress(goal: Goal) {
  const saved = goalSaved(goal);
  const percent = goal.target > 0 ? (saved / goal.target) * 100 : 0;
  return {
    saved,
    remaining: Math.max(0, goal.target - saved),
    percent: Math.min(100, percent),
    complete: saved >= goal.target,
  };
}

export type BillStatus = "paid" | "overdue" | "due-soon" | "upcoming";

export function billStatus(bill: Bill, now: Date = new Date()): BillStatus {
  if (bill.paidAt) return "paid";
  const days = differenceInCalendarDays(toDate(bill.dueDate), now);
  if (days < 0) return "overdue";
  if (days <= 7) return "due-soon";
  return "upcoming";
}

export function daysUntil(value: string | Date, now: Date = new Date()) {
  return Math.ceil((toDate(value).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function upcomingBills(bills: Bill[]) {
  return bills
    .filter((bill) => !bill.paidAt)
    .sort((a, b) => toDate(a.dueDate).getTime() - toDate(b.dueDate).getTime());
}

export function monthlyRecurringTotal(bills: Bill[]) {
  return bills.reduce((total, bill) => {
    if (bill.frequency === "monthly") return total + bill.amount;
    if (bill.frequency === "yearly") return total + bill.amount / 12;
    if (bill.frequency === "weekly") return total + bill.amount * 4.33;
    return total;
  }, 0);
}

export function portfolioAllocation(holdings: Holding[]) {
  const totals = new Map<string, number>();
  holdings.forEach((holding) => {
    totals.set(holding.assetType, (totals.get(holding.assetType) ?? 0) + holding.shares * holding.price);
  });
  return [...totals.entries()]
    .map(([type, value]) => ({ type, value }))
    .sort((a, b) => b.value - a.value);
}

export function accountTransactions(transactions: Transaction[], accountId: string) {
  return transactions
    .filter((t) => t.accountId === accountId || t.toAccountId === accountId)
    .sort((a, b) => toDate(b.date).getTime() - toDate(a.date).getTime());
}

export function percentChange(current: number, previous: number) {
  if (previous === 0) return current === 0 ? 0 : 100;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function percent(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(100, (part / total) * 100));
}

export function averageMonthlyExpenses(transactions: Transaction[], months = 3, anchor: Date = new Date()) {
  const complete = Array.from({ length: months }, (_, index) =>
    expensesIn(transactions, monthRange(subMonths(startOfMonth(anchor), index + 1))),
  );
  const total = complete.reduce((sum, value) => sum + value, 0);
  return total / Math.max(1, months);
}

export function nextOccurrence(date: Date, frequency: "monthly" | "biweekly" | "quarterly" | "yearly") {
  const next = new Date(date);
  if (frequency === "monthly") next.setMonth(next.getMonth() + 1);
  if (frequency === "biweekly") next.setDate(next.getDate() + 14);
  if (frequency === "quarterly") next.setMonth(next.getMonth() + 3);
  if (frequency === "yearly") next.setFullYear(next.getFullYear() + 1);
  return next;
}
