import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addMonths, addWeeks, addYears, parseISO } from "date-fns";
import { createSeedData, type SeedData } from "@/lib/seed";
import { uid } from "@/lib/utils";
import type {
  Account,
  ActivityAction,
  ActivityEntry,
  AppNotification,
  Bill,
  Budget,
  Goal,
  GoalContribution,
  Holding,
  IncomeSource,
  Preferences,
  Profile,
  Transaction,
  TransactionInput,
  TransferInput,
  WatchItem,
} from "@/lib/types";

type AccountInput = Omit<Account, "id" | "createdAt">;
type BudgetInput = Omit<Budget, "id" | "createdAt">;
type BillInput = Omit<Bill, "id" | "createdAt">;
type GoalInput = Omit<Goal, "id" | "createdAt">;
type HoldingInput = Omit<Holding, "id" | "updatedAt">;
type IncomeSourceInput = Omit<IncomeSource, "id">;

function activityEntry(
  action: ActivityAction,
  entity: string,
  detail: string,
  entityId?: string,
): ActivityEntry {
  return {
    id: uid("act"),
    action,
    entity,
    entityId,
    detail,
    createdAt: new Date().toISOString(),
  };
}

function withActivity(
  activity: ActivityEntry[],
  entry: ActivityEntry,
): ActivityEntry[] {
  return [entry, ...activity].slice(0, 150);
}

export interface FinanceState extends SeedData {
  addTransaction: (input: TransactionInput) => Transaction;
  updateTransaction: (id: string, input: TransactionInput) => void;
  deleteTransaction: (id: string) => void;
  bulkDeleteTransactions: (ids: string[]) => void;
  bulkCategorizeTransactions: (ids: string[], category: string) => void;
  importTransactions: (inputs: TransactionInput[]) => number;

  addAccount: (input: AccountInput) => Account;
  updateAccount: (id: string, input: AccountInput) => void;
  deleteAccount: (id: string) => boolean;
  transfer: (input: TransferInput) => Transaction | null;

  addBudget: (input: BudgetInput) => void;
  updateBudget: (id: string, input: BudgetInput) => void;
  deleteBudget: (id: string) => void;

  addGoal: (input: GoalInput) => void;
  updateGoal: (id: string, input: GoalInput) => void;
  deleteGoal: (id: string) => void;
  contributeToGoal: (id: string, contribution: Omit<GoalContribution, "id">) => void;
  deleteGoalContribution: (goalId: string, contributionId: string) => void;

  addBill: (input: BillInput) => void;
  updateBill: (id: string, input: BillInput) => void;
  deleteBill: (id: string) => void;
  payBill: (id: string) => void;
  unpayBill: (id: string) => void;
  toggleBillReminder: (id: string) => void;

  addHolding: (input: HoldingInput) => void;
  updateHolding: (id: string, input: HoldingInput) => void;
  deleteHolding: (id: string) => void;
  addWatchItem: (input: Omit<WatchItem, "id">) => void;
  removeWatchItem: (id: string) => void;

  addIncomeSource: (input: IncomeSourceInput) => void;
  updateIncomeSource: (id: string, input: IncomeSourceInput) => void;
  deleteIncomeSource: (id: string) => void;
  receiveIncome: (id: string) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  pushNotification: (input: Omit<AppNotification, "id" | "createdAt" | "read">) => void;

  setPreferences: (preferences: Partial<Preferences>) => void;
  setProfile: (profile: Partial<Profile>) => void;
  recordActivity: (action: ActivityAction, entity: string, detail: string) => void;
  resetDemoData: () => void;
}

const seed = createSeedData();

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      ...seed,

      addTransaction: (input) => {
        const transaction: Transaction = {
          ...input,
          id: uid("tx"),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          transactions: [transaction, ...state.transactions],
          activity: withActivity(
            state.activity,
            activityEntry("created", "Transaction", `Added “${input.description}”`, transaction.id),
          ),
        }));
        return transaction;
      },

      updateTransaction: (id, input) => {
        set((state) => ({
          transactions: state.transactions.map((transaction) =>
            transaction.id === id ? { ...transaction, ...input } : transaction,
          ),
          activity: withActivity(
            state.activity,
            activityEntry("updated", "Transaction", `Updated “${input.description}”`, id),
          ),
        }));
      },

      deleteTransaction: (id) => {
        const existing = get().transactions.find((transaction) => transaction.id === id);
        set((state) => ({
          transactions: state.transactions.filter((transaction) => transaction.id !== id),
          activity: withActivity(
            state.activity,
            activityEntry("deleted", "Transaction", `Deleted “${existing?.description ?? "transaction"}”`, id),
          ),
        }));
      },

      bulkDeleteTransactions: (ids) => {
        const idSet = new Set(ids);
        set((state) => ({
          transactions: state.transactions.filter((transaction) => !idSet.has(transaction.id)),
          activity: withActivity(
            state.activity,
            activityEntry("deleted", "Transactions", `Deleted ${ids.length} transactions`),
          ),
        }));
      },

      bulkCategorizeTransactions: (ids, category) => {
        const idSet = new Set(ids);
        set((state) => ({
          transactions: state.transactions.map((transaction) =>
            idSet.has(transaction.id)
              ? { ...transaction, category, subcategory: undefined }
              : transaction,
          ),
          activity: withActivity(
            state.activity,
            activityEntry("updated", "Transactions", `Categorized ${ids.length} transactions as ${category}`),
          ),
        }));
      },

      importTransactions: (inputs) => {
        const imported = inputs.map<Transaction>((input, index) => ({
          ...input,
          id: uid(`import-${index}`),
          createdAt: new Date().toISOString(),
        }));
        set((state) => ({
          transactions: [...imported, ...state.transactions],
          activity: withActivity(
            state.activity,
            activityEntry("imported", "Transactions", `Imported ${imported.length} transactions from CSV`),
          ),
        }));
        return imported.length;
      },

      addAccount: (input) => {
        const account: Account = {
          ...input,
          id: uid("acc"),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          accounts: [...state.accounts, account],
          activity: withActivity(
            state.activity,
            activityEntry("created", "Account", `Added account “${input.name}”`, account.id),
          ),
        }));
        return account;
      },

      updateAccount: (id, input) => {
        set((state) => ({
          accounts: state.accounts.map((account) =>
            account.id === id ? { ...account, ...input } : account,
          ),
          activity: withActivity(
            state.activity,
            activityEntry("updated", "Account", `Updated account “${input.name}”`, id),
          ),
        }));
      },

      deleteAccount: (id) => {
        const state = get();
        if (state.accounts.length <= 1) return false;
        const target = state.accounts.find((account) => account.id === id);
        const fallback = state.accounts.find((account) => account.id !== id);
        set((current) => ({
          accounts: current.accounts.filter((account) => account.id !== id),
          transactions: current.transactions.filter(
            (transaction) => transaction.accountId !== id && transaction.toAccountId !== id,
          ),
          bills: current.bills.map((bill) =>
            bill.accountId === id && fallback ? { ...bill, accountId: fallback.id } : bill,
          ),
          goals: current.goals.map((goal) => ({
            ...goal,
            contributions: goal.contributions.map((contribution) =>
              contribution.accountId === id ? { ...contribution, accountId: undefined } : contribution,
            ),
          })),
          activity: withActivity(
            current.activity,
            activityEntry("deleted", "Account", `Deleted account “${target?.name ?? "account"}” and its transactions`),
          ),
        }));
        return true;
      },

      transfer: (input) => {
        const state = get();
        const from = state.accounts.find((account) => account.id === input.fromAccountId);
        const to = state.accounts.find((account) => account.id === input.toAccountId);
        if (!from || !to || from.id === to.id || input.amount <= 0) return null;
        const transaction: Transaction = {
          id: uid("tx"),
          description:
            input.description?.trim() || `Transfer · ${from.name} → ${to.name}`,
          date: input.date,
          amount: input.amount,
          type: "transfer",
          category: "Transfer",
          subcategory: "Between accounts",
          accountId: from.id,
          toAccountId: to.id,
          status: input.status ?? "cleared",
          notes: input.notes,
          createdAt: new Date().toISOString(),
        };
        set((current) => ({
          transactions: [transaction, ...current.transactions],
          activity: withActivity(
            current.activity,
            activityEntry(
              "created",
              "Transfer",
              `Transferred money from ${from.name} to ${to.name}`,
              transaction.id,
            ),
          ),
        }));
        return transaction;
      },

      addBudget: (input) => {
        const budget: Budget = { ...input, id: uid("budget"), createdAt: new Date().toISOString() };
        set((state) => ({
          budgets: [...state.budgets, budget],
          activity: withActivity(
            state.activity,
            activityEntry("created", "Budget", `Created ${input.name} budget`, budget.id),
          ),
        }));
      },

      updateBudget: (id, input) => {
        set((state) => ({
          budgets: state.budgets.map((budget) =>
            budget.id === id ? { ...budget, ...input } : budget,
          ),
          activity: withActivity(
            state.activity,
            activityEntry("updated", "Budget", `Updated ${input.name} budget`, id),
          ),
        }));
      },

      deleteBudget: (id) => {
        const existing = get().budgets.find((budget) => budget.id === id);
        set((state) => ({
          budgets: state.budgets.filter((budget) => budget.id !== id),
          activity: withActivity(
            state.activity,
            activityEntry("deleted", "Budget", `Deleted ${existing?.name ?? "budget"} budget`, id),
          ),
        }));
      },

      addGoal: (input) => {
        const goal: Goal = { ...input, id: uid("goal"), createdAt: new Date().toISOString() };
        set((state) => ({
          goals: [...state.goals, goal],
          activity: withActivity(
            state.activity,
            activityEntry("created", "Goal", `Created “${input.name}” goal`, goal.id),
          ),
        }));
      },

      updateGoal: (id, input) => {
        set((state) => ({
          goals: state.goals.map((goal) => (goal.id === id ? { ...goal, ...input } : goal)),
          activity: withActivity(
            state.activity,
            activityEntry("updated", "Goal", `Updated “${input.name}” goal`, id),
          ),
        }));
      },

      deleteGoal: (id) => {
        const existing = get().goals.find((goal) => goal.id === id);
        set((state) => ({
          goals: state.goals.filter((goal) => goal.id !== id),
          activity: withActivity(
            state.activity,
            activityEntry("deleted", "Goal", `Deleted “${existing?.name ?? "goal"}” goal`, id),
          ),
        }));
      },

      contributeToGoal: (id, contribution) => {
        const entry: GoalContribution = { ...contribution, id: uid("gc") };
        const goal = get().goals.find((item) => item.id === id);
        set((state) => ({
          goals: state.goals.map((item) =>
            item.id === id ? { ...item, contributions: [entry, ...item.contributions] } : item,
          ),
          activity: withActivity(
            state.activity,
            activityEntry(
              "contributed",
              "Goal",
              `Contributed to “${goal?.name ?? "goal"}”`,
              id,
            ),
          ),
        }));
      },

      deleteGoalContribution: (goalId, contributionId) => {
        set((state) => ({
          goals: state.goals.map((goal) =>
            goal.id === goalId
              ? {
                  ...goal,
                  contributions: goal.contributions.filter(
                    (contribution) => contribution.id !== contributionId,
                  ),
                }
              : goal,
          ),
          activity: withActivity(
            state.activity,
            activityEntry("deleted", "Goal contribution", `Removed a goal contribution`, goalId),
          ),
        }));
      },

      addBill: (input) => {
        const bill: Bill = { ...input, id: uid("bill"), createdAt: new Date().toISOString() };
        set((state) => ({
          bills: [...state.bills, bill],
          activity: withActivity(
            state.activity,
            activityEntry("created", "Bill", `Added “${input.name}”`, bill.id),
          ),
        }));
      },

      updateBill: (id, input) => {
        set((state) => ({
          bills: state.bills.map((bill) => (bill.id === id ? { ...bill, ...input } : bill)),
          activity: withActivity(
            state.activity,
            activityEntry("updated", "Bill", `Updated “${input.name}”`, id),
          ),
        }));
      },

      deleteBill: (id) => {
        const existing = get().bills.find((bill) => bill.id === id);
        set((state) => ({
          bills: state.bills.filter((bill) => bill.id !== id),
          activity: withActivity(
            state.activity,
            activityEntry("deleted", "Bill", `Deleted “${existing?.name ?? "bill"}”`, id),
          ),
        }));
      },

      payBill: (id) => {
        const bill = get().bills.find((item) => item.id === id);
        if (!bill || bill.paidAt) return;
        const transaction: Transaction = {
          id: uid("tx"),
          description: `${bill.name} payment`,
          merchant: bill.name,
          date: new Date().toISOString(),
          amount: bill.amount,
          type: "expense",
          category: bill.category,
          accountId: bill.accountId,
          status: "cleared",
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          transactions: [transaction, ...state.transactions],
          bills: state.bills.map((item) =>
            item.id === id
              ? { ...item, paidAt: transaction.date, paidTransactionId: transaction.id }
              : item,
          ),
          activity: withActivity(
            state.activity,
            activityEntry("paid", "Bill", `Paid “${bill.name}”`, id),
          ),
        }));
      },

      unpayBill: (id) => {
        const bill = get().bills.find((item) => item.id === id);
        if (!bill) return;
        set((state) => ({
          bills: state.bills.map((item) =>
            item.id === id
              ? { ...item, paidAt: undefined, paidTransactionId: undefined }
              : item,
          ),
          transactions: bill.paidTransactionId
            ? state.transactions.filter(
                (transaction) => transaction.id !== bill.paidTransactionId,
              )
            : state.transactions,
          activity: withActivity(
            state.activity,
            activityEntry("updated", "Bill", `Marked “${bill.name}” unpaid`, id),
          ),
        }));
      },

      toggleBillReminder: (id) => {
        set((state) => ({
          bills: state.bills.map((bill) =>
            bill.id === id ? { ...bill, reminders: !bill.reminders } : bill,
          ),
        }));
      },

      addHolding: (input) => {
        const holding: Holding = {
          ...input,
          id: uid("hold"),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({
          holdings: [...state.holdings, holding],
          activity: withActivity(
            state.activity,
            activityEntry("created", "Holding", `Added ${input.symbol} to the portfolio`, holding.id),
          ),
        }));
      },

      updateHolding: (id, input) => {
        set((state) => ({
          holdings: state.holdings.map((holding) =>
            holding.id === id
              ? { ...holding, ...input, updatedAt: new Date().toISOString() }
              : holding,
          ),
          activity: withActivity(
            state.activity,
            activityEntry("updated", "Holding", `Updated ${input.symbol}`, id),
          ),
        }));
      },

      deleteHolding: (id) => {
        const holding = get().holdings.find((item) => item.id === id);
        set((state) => ({
          holdings: state.holdings.filter((item) => item.id !== id),
          activity: withActivity(
            state.activity,
            activityEntry("deleted", "Holding", `Removed ${holding?.symbol ?? "holding"}`, id),
          ),
        }));
      },

      addWatchItem: (input) => {
        const item: WatchItem = { ...input, id: uid("watch") };
        set((state) => ({ watchlist: [...state.watchlist, item] }));
      },

      removeWatchItem: (id) => {
        set((state) => ({ watchlist: state.watchlist.filter((item) => item.id !== id) }));
      },

      addIncomeSource: (input) => {
        const source: IncomeSource = { ...input, id: uid("income") };
        set((state) => ({
          incomeSources: [...state.incomeSources, source],
          activity: withActivity(
            state.activity,
            activityEntry("created", "Income source", `Added “${input.name}”`, source.id),
          ),
        }));
      },

      updateIncomeSource: (id, input) => {
        set((state) => ({
          incomeSources: state.incomeSources.map((source) =>
            source.id === id ? { ...source, ...input } : source,
          ),
          activity: withActivity(
            state.activity,
            activityEntry("updated", "Income source", `Updated “${input.name}”`, id),
          ),
        }));
      },

      deleteIncomeSource: (id) => {
        const source = get().incomeSources.find((item) => item.id === id);
        set((state) => ({
          incomeSources: state.incomeSources.filter((item) => item.id !== id),
          activity: withActivity(
            state.activity,
            activityEntry("deleted", "Income source", `Deleted “${source?.name ?? "source"}”`, id),
          ),
        }));
      },

      receiveIncome: (id) => {
        const source = get().incomeSources.find((item) => item.id === id);
        if (!source) return;
        const category =
          source.type === "salary"
            ? "Salary"
            : source.type === "freelance"
              ? "Freelance"
              : source.type === "dividends"
                ? "Dividends"
                : source.type === "rental"
                  ? "Rental"
                  : "Other income";
        const transaction: Transaction = {
          id: uid("tx"),
          description: `${source.name} received`,
          merchant: source.name,
          date: new Date().toISOString(),
          amount: source.amount,
          type: "income",
          category,
          accountId: source.accountId,
          status: "cleared",
          recurring: true,
          createdAt: new Date().toISOString(),
        };
        const nextDate =
          source.frequency === "monthly"
            ? addMonths(parseISO(source.nextDate), 1)
            : source.frequency === "biweekly"
              ? addWeeks(parseISO(source.nextDate), 2)
              : source.frequency === "quarterly"
                ? addMonths(parseISO(source.nextDate), 3)
                : addYears(parseISO(source.nextDate), 1);
        set((state) => ({
          transactions: [transaction, ...state.transactions],
          incomeSources: state.incomeSources.map((item) =>
            item.id === id ? { ...item, nextDate: nextDate.toISOString() } : item,
          ),
          activity: withActivity(
            state.activity,
            activityEntry("created", "Income", `Received ${source.name}`, transaction.id),
          ),
        }));
      },

      markNotificationRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.id === id ? { ...notification, read: true } : notification,
          ),
        }));
      },

      markAllNotificationsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((notification) => ({
            ...notification,
            read: true,
          })),
        }));
      },

      deleteNotification: (id) => {
        set((state) => ({
          notifications: state.notifications.filter((notification) => notification.id !== id),
        }));
      },

      pushNotification: (input) => {
        const notification: AppNotification = {
          ...input,
          id: uid("notif"),
          createdAt: new Date().toISOString(),
          read: false,
        };
        set((state) => ({ notifications: [notification, ...state.notifications] }));
      },

      setPreferences: (preferences) => {
        set((state) => ({
          preferences: { ...state.preferences, ...preferences },
        }));
      },

      setProfile: (profile) => {
        set((state) => ({ profile: { ...state.profile, ...profile } }));
      },

      recordActivity: (action, entity, detail) => {
        set((state) => ({
          activity: withActivity(state.activity, activityEntry(action, entity, detail)),
        }));
      },

      resetDemoData: () => {
        set({ ...createSeedData() });
      },
    }),
    {
      name: "finora-finance",
      version: 1,
      skipHydration: true,
    },
  ),
);
