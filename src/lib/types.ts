export type AccountType = "checking" | "savings" | "cash" | "credit" | "investment";

export interface Account {
  id: string;
  name: string;
  institution: string;
  type: AccountType;
  last4: string;
  openingBalance: number;
  color: string;
  createdAt: string;
}

export type TransactionType = "income" | "expense" | "transfer";
export type TransactionStatus = "cleared" | "pending";

export interface Transaction {
  id: string;
  description: string;
  merchant?: string;
  date: string;
  amount: number;
  type: TransactionType;
  category: string;
  subcategory?: string;
  accountId: string;
  toAccountId?: string;
  status: TransactionStatus;
  notes?: string;
  tags?: string[];
  recurring?: boolean;
  createdAt: string;
}

export type TransactionInput = Omit<Transaction, "id" | "createdAt">;

export interface Budget {
  id: string;
  name: string;
  category: string;
  limit: number;
  period: "monthly" | "yearly";
  color: string;
  createdAt: string;
}

export interface GoalContribution {
  id: string;
  date: string;
  amount: number;
  note?: string;
  accountId?: string;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  deadline: string;
  color: string;
  icon: string;
  emergencyFund?: boolean;
  contributions: GoalContribution[];
  createdAt: string;
}

export type BillKind = "bill" | "subscription";
export type BillFrequency = "monthly" | "yearly" | "weekly" | "once";

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  frequency: BillFrequency;
  category: string;
  accountId: string;
  kind: BillKind;
  autopay: boolean;
  reminders: boolean;
  paidAt?: string;
  paidTransactionId?: string;
  color: string;
  createdAt: string;
}

export type AssetType = "stock" | "etf" | "fund" | "bond" | "crypto";

export interface Holding {
  id: string;
  symbol: string;
  name: string;
  assetType: AssetType;
  shares: number;
  avgCost: number;
  price: number;
  sector: string;
  updatedAt: string;
}

export interface WatchItem {
  id: string;
  symbol: string;
  name: string;
  price: number;
  changePct: number;
}

export type IncomeType = "salary" | "freelance" | "dividends" | "rental" | "other";
export type IncomeFrequency = "monthly" | "biweekly" | "quarterly" | "yearly";

export interface IncomeSource {
  id: string;
  name: string;
  type: IncomeType;
  amount: number;
  frequency: IncomeFrequency;
  nextDate: string;
  accountId: string;
  active: boolean;
  color: string;
}

export type NotificationType =
  | "bill"
  | "budget"
  | "goal"
  | "account"
  | "security"
  | "insight"
  | "system";

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  createdAt: string;
  read: boolean;
  href?: string;
}

export type ActivityAction =
  | "created"
  | "updated"
  | "deleted"
  | "paid"
  | "contributed"
  | "imported"
  | "exported"
  | "login"
  | "settings";

export interface ActivityEntry {
  id: string;
  action: ActivityAction;
  entity: string;
  entityId?: string;
  detail: string;
  createdAt: string;
}

export type ThemeMode = "light" | "dark" | "system";
export type CurrencyCode = "USD" | "EUR" | "GBP" | "PKR" | "AED";
export type DateFormat = "MMM d, yyyy" | "dd MMM yyyy" | "MM/dd/yyyy";

export interface Preferences {
  theme: ThemeMode;
  currency: CurrencyCode;
  dateFormat: DateFormat;
  weekStartsOn: 0 | 1;
  hideBalances: boolean;
  reduceMotion: boolean;
  dashboardWidgets: string[];
  sidebarCollapsed: boolean;
}

export interface Profile {
  name: string;
  email: string;
  phone: string;
  role: string;
  timezone: string;
  avatarColor: string;
}

export interface ConnectedBank {
  id: string;
  institution: string;
  label: string;
  last4: string;
  type: "bank" | "card" | "investment";
  status: "connected" | "attention";
  lastSynced: string;
}

export interface TransferInput {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  date: string;
  description?: string;
  notes?: string;
  status?: TransactionStatus;
}
