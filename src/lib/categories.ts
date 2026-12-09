export type CategoryKind = "expense" | "income" | "transfer";

export interface CategoryMeta {
  name: string;
  icon: string;
  color: string;
  kind: CategoryKind;
  subcategories: string[];
}

export const CATEGORIES: CategoryMeta[] = [
  {
    name: "Housing",
    icon: "home",
    color: "#DDE8D5",
    kind: "expense",
    subcategories: ["Rent", "Mortgage", "Repairs", "Property tax"],
  },
  {
    name: "Groceries",
    icon: "cart",
    color: "#E8EEC8",
    kind: "expense",
    subcategories: ["Supermarket", "Farmers market", "Household"],
  },
  {
    name: "Dining",
    icon: "utensils",
    color: "#F6E3D3",
    kind: "expense",
    subcategories: ["Restaurants", "Coffee", "Takeout"],
  },
  {
    name: "Transport",
    icon: "car",
    color: "#DDE4EC",
    kind: "expense",
    subcategories: ["Fuel", "Transit", "Rideshare", "Parking"],
  },
  {
    name: "Shopping",
    icon: "shopping-bag",
    color: "#EFDDE4",
    kind: "expense",
    subcategories: ["Clothing", "Electronics", "Home goods", "Gifts"],
  },
  {
    name: "Utilities",
    icon: "zap",
    color: "#F3EBCF",
    kind: "expense",
    subcategories: ["Electricity", "Water", "Internet", "Phone"],
  },
  {
    name: "Health",
    icon: "heart",
    color: "#F0DCD6",
    kind: "expense",
    subcategories: ["Pharmacy", "Gym", "Doctor", "Insurance"],
  },
  {
    name: "Entertainment",
    icon: "film",
    color: "#E6DFF0",
    kind: "expense",
    subcategories: ["Movies", "Events", "Games"],
  },
  {
    name: "Subscriptions",
    icon: "repeat",
    color: "#D9E8E2",
    kind: "expense",
    subcategories: ["Streaming", "Software", "Memberships"],
  },
  {
    name: "Travel",
    icon: "plane",
    color: "#DDE9E8",
    kind: "expense",
    subcategories: ["Flights", "Hotels", "Activities"],
  },
  {
    name: "Education",
    icon: "book",
    color: "#EDE6D4",
    kind: "expense",
    subcategories: ["Courses", "Books"],
  },
  {
    name: "Fees & Charges",
    icon: "credit-card",
    color: "#E8E2DA",
    kind: "expense",
    subcategories: ["Bank fee", "Interest", "Late fee"],
  },
  {
    name: "Other",
    icon: "circle-ellipsis",
    color: "#E9EAE2",
    kind: "expense",
    subcategories: ["Miscellaneous"],
  },
  {
    name: "Salary",
    icon: "briefcase",
    color: "#DFEBCB",
    kind: "income",
    subcategories: ["Base pay", "Bonus", "Reimbursement"],
  },
  {
    name: "Freelance",
    icon: "laptop",
    color: "#DDE8D5",
    kind: "income",
    subcategories: ["Client work", "Consulting", "Royalties"],
  },
  {
    name: "Dividends",
    icon: "trending-up",
    color: "#E8EEC8",
    kind: "income",
    subcategories: ["Stocks", "Funds", "Interest"],
  },
  {
    name: "Interest",
    icon: "landmark",
    color: "#F3EBCF",
    kind: "income",
    subcategories: ["Savings", "Bonds"],
  },
  {
    name: "Rental",
    icon: "building",
    color: "#EFDDE4",
    kind: "income",
    subcategories: ["Rent received"],
  },
  {
    name: "Other income",
    icon: "circle-ellipsis",
    color: "#E9EAE2",
    kind: "income",
    subcategories: ["Refund", "Gift", "Miscellaneous"],
  },
  {
    name: "Transfer",
    icon: "arrow-left-right",
    color: "#E5E2EC",
    kind: "transfer",
    subcategories: ["Between accounts", "Card payment", "Savings"],
  },
];

export const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c.kind === "expense");
export const INCOME_CATEGORIES = CATEGORIES.filter((c) => c.kind === "income");

const FALLBACK: CategoryMeta = {
  name: "Other",
  icon: "circle-ellipsis",
  color: "#E9EAE2",
  kind: "expense",
  subcategories: ["Miscellaneous"],
};

export function getCategory(name: string): CategoryMeta {
  return CATEGORIES.find((c) => c.name === name) ?? { ...FALLBACK, name };
}

export const CHART_COLORS = [
  "#8FB94E",
  "#F0B67F",
  "#5F8A76",
  "#D98E7A",
  "#C9A6D8",
  "#9DB7C9",
  "#D9C56A",
  "#8B9E86",
];

export const ACCOUNT_TYPE_LABEL: Record<string, string> = {
  checking: "Checking",
  savings: "Savings",
  cash: "Cash",
  credit: "Credit card",
  investment: "Investment cash",
};
