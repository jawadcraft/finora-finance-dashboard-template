import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  BellRing,
  CalendarDays,
  HelpCircle,
  History,
  Landmark,
  LayoutDashboard,
  Link2,
  LineChart,
  PieChart,
  PiggyBank,
  Receipt,
  ReceiptText,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: "Overview", href: "/", icon: LayoutDashboard, exact: true },
  { label: "Accounts", href: "/accounts", icon: Landmark },
  { label: "Transactions", href: "/transactions", icon: ArrowLeftRight },
  { label: "Budgets", href: "/budgets", icon: PieChart },
  { label: "Income", href: "/income", icon: TrendingUp },
  { label: "Expenses", href: "/expenses", icon: ReceiptText },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Investments", href: "/investments", icon: LineChart },
  { label: "Savings & goals", href: "/savings", icon: PiggyBank },
  { label: "Bills & subs", href: "/bills", icon: Receipt },
];

export const WORKSPACE_NAV: NavItem[] = [
  { label: "Insights", href: "/insights", icon: Sparkles },
  { label: "Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Activity", href: "/activity", icon: History },
  { label: "Notifications", href: "/notifications", icon: Bell, exact: true },
];

export const ACCOUNT_NAV: NavItem[] = [
  { label: "Profile", href: "/profile", icon: User },
  { label: "Preferences", href: "/preferences", icon: Settings },
  { label: "Security", href: "/settings/security", icon: ShieldCheck },
  { label: "Notification settings", href: "/settings/notifications", icon: BellRing },
  { label: "Connected accounts", href: "/settings/connected-accounts", icon: Link2 },
  { label: "Help & support", href: "/help", icon: HelpCircle },
];

export const ALL_NAV = [
  ...PRIMARY_NAV,
  ...WORKSPACE_NAV,
  ...ACCOUNT_NAV,
  { label: "Wallet & cards", href: "/accounts", icon: Wallet },
];

export function normalizePathname(pathname: string) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  if (!basePath) return pathname;
  const normalized = pathname.startsWith(basePath)
    ? pathname.slice(basePath.length)
    : pathname;
  return normalized === "" ? "/" : normalized;
}

export function isNavActive(item: NavItem, pathname: string) {
  const current = normalizePathname(pathname);
  if (item.exact || item.href === "/") return current === item.href;
  return current === item.href || current.startsWith(`${item.href}/`);
}
