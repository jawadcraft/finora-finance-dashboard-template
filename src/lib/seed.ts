import {
  addMonths,
  isAfter,
  setDate,
  startOfDay,
  startOfMonth,
  subDays,
  subHours,
  subMonths,
} from "date-fns";
import type {
  Account,
  ActivityEntry,
  AppNotification,
  Bill,
  Budget,
  Goal,
  Holding,
  IncomeSource,
  Preferences,
  Profile,
  Transaction,
  WatchItem,
} from "./types";
import { mulberry32 } from "./utils";
import { DEFAULT_DASHBOARD_WIDGETS } from "./defaults";

/**
 * A fixed demo anchor keeps server-rendered HTML and client hydration identical.
 * All seeded dates, bills and budget periods are derived from this one instant.
 */
export const DEMO_NOW = new Date("2026-12-10T12:00:00.000Z");
const now = DEMO_NOW;
const today = startOfDay(now);
const anchor = startOfMonth(now);
const random = mulberry32(20261207);
const between = (min: number, max: number) =>
  Math.round((min + random() * (max - min)) * 100) / 100;
const pick = <T,>(items: T[]) => items[Math.floor(random() * items.length)];

const accounts: Account[] = [
  {
    id: "acc-checking",
    name: "Everyday Checking",
    institution: "Finora Bank",
    type: "checking",
    last4: "4821",
    openingBalance: 4000,
    color: "#8FB94E",
    createdAt: subMonths(today, 18).toISOString(),
  },
  {
    id: "acc-savings",
    name: "High-Yield Savings",
    institution: "Finora Bank",
    type: "savings",
    last4: "9034",
    openingBalance: 14000,
    color: "#5F8A76",
    createdAt: subMonths(today, 15).toISOString(),
  },
  {
    id: "acc-credit",
    name: "Aurora Credit Card",
    institution: "Aurora",
    type: "credit",
    last4: "2734",
    openingBalance: -1800,
    color: "#D98E7A",
    createdAt: subMonths(today, 12).toISOString(),
  },
  {
    id: "acc-cash",
    name: "Cash Wallet",
    institution: "Wallet",
    type: "cash",
    last4: "CASH",
    openingBalance: 420,
    color: "#F0B67F",
    createdAt: subMonths(today, 10).toISOString(),
  },
  {
    id: "acc-brokerage",
    name: "Brokerage Cash",
    institution: "Meridian Invest",
    type: "investment",
    last4: "6620",
    openingBalance: 1000,
    color: "#C9A6D8",
    createdAt: subMonths(today, 8).toISOString(),
  },
];

const transactions: Transaction[] = [];
let transactionCounter = 0;

type SeedTransaction = Omit<Transaction, "id" | "createdAt" | "date"> & { date: Date };

function pushTransaction(input: SeedTransaction) {
  if (isAfter(startOfDay(input.date), today)) return;
  transactionCounter += 1;
  transactions.push({
    ...input,
    id: `tx-${transactionCounter.toString().padStart(3, "0")}`,
    date: input.date.toISOString(),
    createdAt: input.date.toISOString(),
  });
}

const groceryStores = ["Whole Foods", "Trader Joe's", "Fresh Market", "Costco"];
const restaurants = ["Sora Ramen", "The Greenhouse", "Nori Handroll", "Casa Lumen"];
const coffeeShops = ["Blue Bottle Coffee", "Ritual Roasters", "Sightglass"];

for (let monthIndex = 0; monthIndex < 6; monthIndex += 1) {
  const month = subMonths(anchor, 5 - monthIndex);
  const day = (value: number) => setDate(month, value);

  // Income
  pushTransaction({
    description: "TechNova payroll",
    merchant: "TechNova",
    date: day(1),
    amount: 2850,
    type: "income",
    category: "Salary",
    subcategory: "Base pay",
    accountId: "acc-checking",
    status: "cleared",
    recurring: true,
  });
  pushTransaction({
    description: "TechNova payroll",
    merchant: "TechNova",
    date: day(15),
    amount: 2850,
    type: "income",
    category: "Salary",
    subcategory: "Base pay",
    accountId: "acc-checking",
    status: "cleared",
    recurring: true,
  });
  pushTransaction({
    description: "Maple Court rent received",
    merchant: "Maple Court",
    date: day(3),
    amount: 950,
    type: "income",
    category: "Rental",
    subcategory: "Rent received",
    accountId: "acc-checking",
    status: "cleared",
    recurring: true,
  });
  if (monthIndex % 2 === 1) {
    pushTransaction({
      description: "Lumen Studio invoice",
      merchant: "Lumen Studio",
      date: day(18),
      amount: between(950, 1650),
      type: "income",
      category: "Freelance",
      subcategory: "Client work",
      accountId: "acc-checking",
      status: "cleared",
    });
  }
  pushTransaction({
    description: "Quarterly fund dividend",
    merchant: "Meridian Invest",
    date: day(26),
    amount: between(120, 180),
    type: "income",
    category: "Dividends",
    subcategory: "Funds",
    accountId: "acc-brokerage",
    status: "cleared",
  });
  pushTransaction({
    description: "Savings interest",
    merchant: "Finora Bank",
    date: day(27),
    amount: between(18, 32),
    type: "income",
    category: "Interest",
    subcategory: "Savings",
    accountId: "acc-savings",
    status: "cleared",
  });

  // Fixed expenses
  pushTransaction({
    description: "Rent payment",
    merchant: "Maple Court Apartments",
    date: day(1),
    amount: 2150,
    type: "expense",
    category: "Housing",
    subcategory: "Rent",
    accountId: "acc-checking",
    status: "cleared",
    recurring: true,
  });
  pushTransaction({
    description: "City Power electric bill",
    merchant: "City Power",
    date: day(6),
    amount: between(120, 165),
    type: "expense",
    category: "Utilities",
    subcategory: "Electricity",
    accountId: "acc-checking",
    status: "cleared",
    recurring: true,
  });
  pushTransaction({
    description: "Fiberline internet",
    merchant: "Fiberline",
    date: day(10),
    amount: 79,
    type: "expense",
    category: "Utilities",
    subcategory: "Internet",
    accountId: "acc-checking",
    status: "cleared",
    recurring: true,
  });
  pushTransaction({
    description: "Nova Mobile plan",
    merchant: "Nova Mobile",
    date: day(14),
    amount: 65,
    type: "expense",
    category: "Utilities",
    subcategory: "Phone",
    accountId: "acc-checking",
    status: "cleared",
    recurring: true,
  });

  // Transfers
  pushTransaction({
    description: "Transfer to high-yield savings",
    date: day(2),
    amount: 900,
    type: "transfer",
    category: "Transfer",
    subcategory: "Savings",
    accountId: "acc-checking",
    toAccountId: "acc-savings",
    status: "cleared",
    recurring: true,
  });
  pushTransaction({
    description: "Aurora card payment",
    date: day(12),
    amount: 1200,
    type: "transfer",
    category: "Transfer",
    subcategory: "Card payment",
    accountId: "acc-checking",
    toAccountId: "acc-credit",
    status: "cleared",
    recurring: true,
  });

  // Everyday spending
  [3, 9, 17, 24].forEach((date, index) => {
    pushTransaction({
      description: `${pick(groceryStores)} grocery run`,
      merchant: groceryStores[index % groceryStores.length],
      date: day(date),
      amount: between(58, 142),
      type: "expense",
      category: "Groceries",
      subcategory: "Supermarket",
      accountId: "acc-credit",
      status: "cleared",
    });
  });
  [6, 14, 23].forEach((date) => {
    pushTransaction({
      description: pick(restaurants),
      merchant: pick(restaurants),
      date: day(date),
      amount: between(28, 86),
      type: "expense",
      category: "Dining",
      subcategory: "Restaurants",
      accountId: "acc-credit",
      status: "cleared",
    });
  });
  [5, 19].forEach((date) => {
    pushTransaction({
      description: pick(coffeeShops),
      merchant: pick(coffeeShops),
      date: day(date),
      amount: between(5, 9),
      type: "expense",
      category: "Dining",
      subcategory: "Coffee",
      accountId: "acc-cash",
      status: "cleared",
    });
  });
  [4, 22].forEach((date, index) => {
    pushTransaction({
      description: index === 0 ? "Shell fuel" : "Uber ride",
      merchant: index === 0 ? "Shell" : "Uber",
      date: day(date),
      amount: between(32, 74),
      type: "expense",
      category: "Transport",
      subcategory: index === 0 ? "Fuel" : "Rideshare",
      accountId: "acc-credit",
      status: "cleared",
    });
  });
  [6, 19].forEach((date) => {
    pushTransaction({
      description: pick(["Amazon order", "Zara", "Apple Store", "Muji Home"]),
      merchant: pick(["Amazon", "Zara", "Apple Store", "Muji"]),
      date: day(date),
      amount: between(64, 240),
      type: "expense",
      category: "Shopping",
      subcategory: "Home goods",
      accountId: "acc-credit",
      status: "cleared",
    });
  });
  pushTransaction({
    description: "Notion Plus",
    merchant: "Notion",
    date: day(5),
    amount: 10,
    type: "expense",
    category: "Subscriptions",
    subcategory: "Software",
    accountId: "acc-credit",
    status: "cleared",
    recurring: true,
  });
  pushTransaction({
    description: "iCloud storage",
    merchant: "Apple",
    date: day(9),
    amount: 2.99,
    type: "expense",
    category: "Subscriptions",
    subcategory: "Software",
    accountId: "acc-credit",
    status: "cleared",
    recurring: true,
  });
  pushTransaction({
    description: "Netflix",
    merchant: "Netflix",
    date: day(18),
    amount: 22.99,
    type: "expense",
    category: "Subscriptions",
    subcategory: "Streaming",
    accountId: "acc-credit",
    status: "cleared",
    recurring: true,
  });
  pushTransaction({
    description: "Spotify Premium",
    merchant: "Spotify",
    date: day(20),
    amount: 11.99,
    type: "expense",
    category: "Subscriptions",
    subcategory: "Streaming",
    accountId: "acc-credit",
    status: "cleared",
    recurring: true,
  });
  pushTransaction({
    description: "Adobe Creative Cloud",
    merchant: "Adobe",
    date: day(22),
    amount: 22.99,
    type: "expense",
    category: "Subscriptions",
    subcategory: "Software",
    accountId: "acc-credit",
    status: "cleared",
    recurring: true,
  });
  pushTransaction({
    description: "Forma gym membership",
    merchant: "Forma",
    date: day(4),
    amount: 49,
    type: "expense",
    category: "Health",
    subcategory: "Gym",
    accountId: "acc-credit",
    status: "cleared",
    recurring: true,
  });
  if (monthIndex % 2 === 0) {
    pushTransaction({
      description: "Walgreens pharmacy",
      merchant: "Walgreens",
      date: day(16),
      amount: between(18, 54),
      type: "expense",
      category: "Health",
      subcategory: "Pharmacy",
      accountId: "acc-credit",
      status: "cleared",
    });
  }
  if (monthIndex === 2) {
    pushTransaction({
      description: "Flight to Lisbon",
      merchant: "TAP Air",
      date: day(11),
      amount: 486,
      type: "expense",
      category: "Travel",
      subcategory: "Flights",
      accountId: "acc-credit",
      status: "cleared",
    });
  }
}

transactions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
transactions.slice(-2).forEach((transaction) => {
  transaction.status = "pending";
});

const budgets: Budget[] = [
  {
    id: "budget-housing",
    name: "Housing",
    category: "Housing",
    limit: 2300,
    period: "monthly",
    color: "#8FB94E",
    createdAt: subMonths(today, 5).toISOString(),
  },
  {
    id: "budget-groceries",
    name: "Groceries",
    category: "Groceries",
    limit: 700,
    period: "monthly",
    color: "#5F8A76",
    createdAt: subMonths(today, 5).toISOString(),
  },
  {
    id: "budget-dining",
    name: "Dining out",
    category: "Dining",
    limit: 350,
    period: "monthly",
    color: "#D98E7A",
    createdAt: subMonths(today, 4).toISOString(),
  },
  {
    id: "budget-transport",
    name: "Transport",
    category: "Transport",
    limit: 260,
    period: "monthly",
    color: "#9DB7C9",
    createdAt: subMonths(today, 4).toISOString(),
  },
  {
    id: "budget-shopping",
    name: "Shopping",
    category: "Shopping",
    limit: 320,
    period: "monthly",
    color: "#C9A6D8",
    createdAt: subMonths(today, 3).toISOString(),
  },
  {
    id: "budget-utilities",
    name: "Utilities",
    category: "Utilities",
    limit: 300,
    period: "monthly",
    color: "#D9C56A",
    createdAt: subMonths(today, 5).toISOString(),
  },
  {
    id: "budget-health",
    name: "Health & fitness",
    category: "Health",
    limit: 200,
    period: "monthly",
    color: "#F0B67F",
    createdAt: subMonths(today, 2).toISOString(),
  },
  {
    id: "budget-entertainment",
    name: "Entertainment",
    category: "Entertainment",
    limit: 180,
    period: "monthly",
    color: "#8B9E86",
    createdAt: subMonths(today, 2).toISOString(),
  },
  {
    id: "budget-subscriptions",
    name: "Subscriptions",
    category: "Subscriptions",
    limit: 130,
    period: "monthly",
    color: "#8FB94E",
    createdAt: subMonths(today, 3).toISOString(),
  },
  {
    id: "budget-travel",
    name: "Travel fund",
    category: "Travel",
    limit: 3600,
    period: "yearly",
    color: "#D98E7A",
    createdAt: subMonths(today, 4).toISOString(),
  },
];

const goals: Goal[] = [
  {
    id: "goal-emergency",
    name: "Emergency Fund",
    target: 20000,
    deadline: addMonths(today, 8).toISOString(),
    color: "#8FB94E",
    icon: "shield",
    emergencyFund: true,
    contributions: [
      { id: "gc-1", date: subMonths(today, 5).toISOString(), amount: 4000, note: "Opening deposit" },
      { id: "gc-2", date: subMonths(today, 4).toISOString(), amount: 1500 },
      { id: "gc-3", date: subMonths(today, 3).toISOString(), amount: 1500 },
      { id: "gc-4", date: subMonths(today, 2).toISOString(), amount: 1400 },
      { id: "gc-5", date: subMonths(today, 1).toISOString(), amount: 2000 },
      { id: "gc-6", date: subDays(today, 4).toISOString(), amount: 2000, note: "Bonus earmark" },
    ],
    createdAt: subMonths(today, 5).toISOString(),
  },
  {
    id: "goal-japan",
    name: "Japan Trip",
    target: 6000,
    deadline: addMonths(today, 5).toISOString(),
    color: "#D98E7A",
    icon: "plane",
    contributions: [
      { id: "gc-7", date: subMonths(today, 4).toISOString(), amount: 800 },
      { id: "gc-8", date: subMonths(today, 3).toISOString(), amount: 450 },
      { id: "gc-9", date: subMonths(today, 2).toISOString(), amount: 450 },
      { id: "gc-10", date: subMonths(today, 1).toISOString(), amount: 450 },
      { id: "gc-11", date: subDays(today, 10).toISOString(), amount: 700 },
    ],
    createdAt: subMonths(today, 4).toISOString(),
  },
  {
    id: "goal-macbook",
    name: "New MacBook",
    target: 3500,
    deadline: addMonths(today, 3).toISOString(),
    color: "#F0B67F",
    icon: "laptop",
    contributions: [
      { id: "gc-12", date: subMonths(today, 3).toISOString(), amount: 500 },
      { id: "gc-13", date: subMonths(today, 2).toISOString(), amount: 250 },
      { id: "gc-14", date: subMonths(today, 1).toISOString(), amount: 250 },
      { id: "gc-15", date: subDays(today, 6).toISOString(), amount: 200 },
    ],
    createdAt: subMonths(today, 3).toISOString(),
  },
  {
    id: "goal-home",
    name: "Home Down Payment",
    target: 80000,
    deadline: addMonths(today, 30).toISOString(),
    color: "#5F8A76",
    icon: "home",
    contributions: [
      { id: "gc-16", date: subMonths(today, 5).toISOString(), amount: 10000 },
      { id: "gc-17", date: subMonths(today, 4).toISOString(), amount: 2500 },
      { id: "gc-18", date: subMonths(today, 2).toISOString(), amount: 2500 },
      { id: "gc-19", date: subMonths(today, 1).toISOString(), amount: 2500 },
      { id: "gc-20", date: subDays(today, 2).toISOString(), amount: 1000 },
    ],
    createdAt: subMonths(today, 5).toISOString(),
  },
];

const bills: Bill[] = [
  {
    id: "bill-rent",
    name: "Apartment rent",
    amount: 2150,
    dueDate: setDate(anchor, 1).toISOString(),
    frequency: "monthly",
    category: "Housing",
    accountId: "acc-checking",
    kind: "bill",
    autopay: true,
    reminders: true,
    paidAt: setDate(anchor, 1).toISOString(),
    color: "#8FB94E",
    createdAt: subMonths(today, 12).toISOString(),
  },
  {
    id: "bill-water",
    name: "Water utility",
    amount: 68,
    dueDate: setDate(anchor, 5).toISOString(),
    frequency: "monthly",
    category: "Utilities",
    accountId: "acc-checking",
    kind: "bill",
    autopay: false,
    reminders: true,
    color: "#9DB7C9",
    createdAt: subMonths(today, 8).toISOString(),
  },
  {
    id: "bill-electric",
    name: "Electricity",
    amount: 142,
    dueDate: setDate(anchor, 12).toISOString(),
    frequency: "monthly",
    category: "Utilities",
    accountId: "acc-checking",
    kind: "bill",
    autopay: false,
    reminders: true,
    color: "#F0B67F",
    createdAt: subMonths(today, 10).toISOString(),
  },
  {
    id: "bill-internet",
    name: "Fiber internet",
    amount: 79,
    dueDate: setDate(anchor, 15).toISOString(),
    frequency: "monthly",
    category: "Utilities",
    accountId: "acc-checking",
    kind: "bill",
    autopay: true,
    reminders: false,
    color: "#8B9E86",
    createdAt: subMonths(today, 10).toISOString(),
  },
  {
    id: "bill-icloud",
    name: "iCloud storage",
    amount: 2.99,
    dueDate: setDate(anchor, 9).toISOString(),
    frequency: "monthly",
    category: "Subscriptions",
    accountId: "acc-credit",
    kind: "subscription",
    autopay: true,
    reminders: false,
    color: "#C9A6D8",
    createdAt: subMonths(today, 6).toISOString(),
  },
  {
    id: "bill-netflix",
    name: "Netflix",
    amount: 22.99,
    dueDate: setDate(anchor, 18).toISOString(),
    frequency: "monthly",
    category: "Subscriptions",
    accountId: "acc-credit",
    kind: "subscription",
    autopay: true,
    reminders: true,
    color: "#D98E7A",
    createdAt: subMonths(today, 14).toISOString(),
  },
  {
    id: "bill-spotify",
    name: "Spotify Premium",
    amount: 11.99,
    dueDate: setDate(anchor, 20).toISOString(),
    frequency: "monthly",
    category: "Subscriptions",
    accountId: "acc-credit",
    kind: "subscription",
    autopay: true,
    reminders: false,
    color: "#5F8A76",
    createdAt: subMonths(today, 9).toISOString(),
  },
  {
    id: "bill-adobe",
    name: "Adobe Creative Cloud",
    amount: 22.99,
    dueDate: setDate(anchor, 22).toISOString(),
    frequency: "monthly",
    category: "Subscriptions",
    accountId: "acc-credit",
    kind: "subscription",
    autopay: true,
    reminders: true,
    color: "#D98E7A",
    createdAt: subMonths(today, 11).toISOString(),
  },
  {
    id: "bill-gym",
    name: "Forma gym",
    amount: 49,
    dueDate: setDate(anchor, 4).toISOString(),
    frequency: "monthly",
    category: "Health",
    accountId: "acc-credit",
    kind: "subscription",
    autopay: true,
    reminders: false,
    paidAt: setDate(anchor, 4).toISOString(),
    color: "#F0B67F",
    createdAt: subMonths(today, 5).toISOString(),
  },
  {
    id: "bill-insurance",
    name: "Renters insurance",
    amount: 164,
    dueDate: setDate(anchor, 28).toISOString(),
    frequency: "monthly",
    category: "Health",
    accountId: "acc-checking",
    kind: "bill",
    autopay: false,
    reminders: true,
    color: "#8FB94E",
    createdAt: subMonths(today, 7).toISOString(),
  },
];

const holdings: Holding[] = [
  {
    id: "hold-vti",
    symbol: "VTI",
    name: "Vanguard Total Stock Market ETF",
    assetType: "etf",
    shares: 24,
    avgCost: 214.5,
    price: 248.32,
    sector: "Broad market",
    updatedAt: today.toISOString(),
  },
  {
    id: "hold-aapl",
    symbol: "AAPL",
    name: "Apple Inc.",
    assetType: "stock",
    shares: 12,
    avgCost: 172.4,
    price: 212.4,
    sector: "Technology",
    updatedAt: today.toISOString(),
  },
  {
    id: "hold-msft",
    symbol: "MSFT",
    name: "Microsoft Corp.",
    assetType: "stock",
    shares: 8,
    avgCost: 315,
    price: 389.1,
    sector: "Technology",
    updatedAt: today.toISOString(),
  },
  {
    id: "hold-vxus",
    symbol: "VXUS",
    name: "Vanguard Total International ETF",
    assetType: "etf",
    shares: 30,
    avgCost: 56.2,
    price: 61.24,
    sector: "International",
    updatedAt: today.toISOString(),
  },
  {
    id: "hold-bnd",
    symbol: "BND",
    name: "Vanguard Total Bond Market ETF",
    assetType: "bond",
    shares: 20,
    avgCost: 72.4,
    price: 74.52,
    sector: "Fixed income",
    updatedAt: today.toISOString(),
  },
  {
    id: "hold-nvda",
    symbol: "NVDA",
    name: "NVIDIA Corp.",
    assetType: "stock",
    shares: 6,
    avgCost: 98.5,
    price: 128.7,
    sector: "Technology",
    updatedAt: today.toISOString(),
  },
  {
    id: "hold-btc",
    symbol: "BTC",
    name: "Bitcoin",
    assetType: "crypto",
    shares: 0.08,
    avgCost: 42000,
    price: 61000,
    sector: "Digital assets",
    updatedAt: today.toISOString(),
  },
];

const watchlist: WatchItem[] = [
  { id: "watch-tsla", symbol: "TSLA", name: "Tesla Inc.", price: 248.5, changePct: 2.4 },
  { id: "watch-amzn", symbol: "AMZN", name: "Amazon.com Inc.", price: 201.2, changePct: -0.8 },
  { id: "watch-googl", symbol: "GOOGL", name: "Alphabet Inc.", price: 178.4, changePct: 1.1 },
  { id: "watch-qqq", symbol: "QQQ", name: "Invesco QQQ Trust", price: 512.3, changePct: 0.6 },
  { id: "watch-btc", symbol: "BTC", name: "Bitcoin", price: 61000, changePct: -1.8 },
];

function nextDay(dayOfMonth: number) {
  const date = setDate(anchor, dayOfMonth);
  return (isAfter(date, today) ? date : addMonths(date, 1)).toISOString();
}

const incomeSources: IncomeSource[] = [
  {
    id: "income-salary",
    name: "TechNova salary",
    type: "salary",
    amount: 2850,
    frequency: "biweekly",
    nextDate: nextDay(15),
    accountId: "acc-checking",
    active: true,
    color: "#5F8A76",
  },
  {
    id: "income-freelance",
    name: "Lumen Studio freelance",
    type: "freelance",
    amount: 1200,
    frequency: "monthly",
    nextDate: nextDay(18),
    accountId: "acc-checking",
    active: true,
    color: "#8FB94E",
  },
  {
    id: "income-dividends",
    name: "Meridian dividends",
    type: "dividends",
    amount: 150,
    frequency: "quarterly",
    nextDate: nextDay(26),
    accountId: "acc-brokerage",
    active: true,
    color: "#F0B67F",
  },
  {
    id: "income-rental",
    name: "Maple Court rental",
    type: "rental",
    amount: 950,
    frequency: "monthly",
    nextDate: nextDay(3),
    accountId: "acc-checking",
    active: true,
    color: "#D98E7A",
  },
];

const notifications: AppNotification[] = [
  {
    id: "notif-1",
    title: "Electricity bill due soon",
    message: "City Power · $142.00 is due in a few days.",
    type: "bill",
    createdAt: subHours(now, 3).toISOString(),
    read: false,
    href: "/bills",
  },
  {
    id: "notif-2",
    title: "Shopping budget needs attention",
    message: "You have used more than your monthly shopping limit.",
    type: "budget",
    createdAt: subHours(now, 7).toISOString(),
    read: false,
    href: "/budgets",
  },
  {
    id: "notif-3",
    title: "Emergency fund milestone",
    message: "You are over 60% of the way to your emergency fund goal.",
    type: "goal",
    createdAt: subDays(now, 1).toISOString(),
    read: false,
    href: "/savings",
  },
  {
    id: "notif-4",
    title: "Large transaction posted",
    message: "A $486.00 travel purchase was posted to Aurora Credit Card.",
    type: "account",
    createdAt: subDays(now, 2).toISOString(),
    read: true,
    href: "/transactions",
  },
  {
    id: "notif-5",
    title: "Netflix renews this week",
    message: "Your $22.99 subscription is scheduled to renew.",
    type: "bill",
    createdAt: subDays(now, 2).toISOString(),
    read: false,
    href: "/bills",
  },
  {
    id: "notif-6",
    title: "New sign-in to your account",
    message: "Chrome on Windows · San Francisco, CA.",
    type: "security",
    createdAt: subDays(now, 3).toISOString(),
    read: true,
    href: "/settings/security",
  },
  {
    id: "notif-7",
    title: "Dining spend is trending down",
    message: "You spent 12% less on dining than last month.",
    type: "insight",
    createdAt: subDays(now, 4).toISOString(),
    read: true,
    href: "/insights",
  },
  {
    id: "notif-8",
    title: "Welcome to Finora",
    message: "Your demo workspace is ready. All data lives in your browser.",
    type: "system",
    createdAt: subDays(now, 6).toISOString(),
    read: true,
    href: "/help",
  },
];

const activity: ActivityEntry[] = [
  {
    id: "act-1",
    action: "created",
    entity: "Transaction",
    entityId: transactions[transactions.length - 1]?.id,
    detail: "Added a transaction at Blue Bottle Coffee",
    createdAt: subHours(now, 2).toISOString(),
  },
  {
    id: "act-2",
    action: "paid",
    entity: "Bill",
    entityId: "bill-rent",
    detail: "Marked apartment rent as paid",
    createdAt: subDays(now, 1).toISOString(),
  },
  {
    id: "act-3",
    action: "contributed",
    entity: "Goal",
    entityId: "goal-emergency",
    detail: "Contributed $2,000 to Emergency Fund",
    createdAt: subDays(now, 4).toISOString(),
  },
  {
    id: "act-4",
    action: "imported",
    entity: "Transactions",
    detail: "Imported 12 transactions from CSV",
    createdAt: subDays(now, 6).toISOString(),
  },
  {
    id: "act-5",
    action: "updated",
    entity: "Budget",
    entityId: "budget-shopping",
    detail: "Changed the Shopping budget limit to $320",
    createdAt: subDays(now, 7).toISOString(),
  },
  {
    id: "act-6",
    action: "settings",
    entity: "Preferences",
    detail: "Set base currency to USD",
    createdAt: subDays(now, 9).toISOString(),
  },
  {
    id: "act-7",
    action: "login",
    entity: "Session",
    detail: "Signed in from Chrome on Windows",
    createdAt: subDays(now, 12).toISOString(),
  },
];

const profile: Profile = {
  name: "Maya Ellison",
  email: "maya@finora.demo",
  phone: "+1 (415) 555-0134",
  role: "Product Designer",
  timezone: "America/Los_Angeles",
  avatarColor: "#8FB94E",
};

const preferences: Preferences = {
  theme: "light",
  currency: "USD",
  dateFormat: "MMM d, yyyy",
  weekStartsOn: 0,
  hideBalances: false,
  reduceMotion: false,
  dashboardWidgets: DEFAULT_DASHBOARD_WIDGETS,
  sidebarCollapsed: false,
};

export interface SeedData {
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  bills: Bill[];
  holdings: Holding[];
  watchlist: WatchItem[];
  incomeSources: IncomeSource[];
  notifications: AppNotification[];
  activity: ActivityEntry[];
  profile: Profile;
  preferences: Preferences;
}

export function createSeedData(): SeedData {
  return {
    accounts,
    transactions,
    budgets,
    goals,
    bills,
    holdings,
    watchlist,
    incomeSources,
    notifications,
    activity,
    profile,
    preferences,
  };
}
