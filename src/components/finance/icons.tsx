import {
  ArrowLeftRight,
  BookOpen,
  Briefcase,
  Building2,
  Car,
  CreditCard,
  Film,
  Gift,
  Heart,
  Home,
  Landmark,
  Laptop,
  MoreHorizontal,
  PiggyBank,
  Plane,
  Repeat,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Target,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { getCategory } from "@/lib/categories";
import { cn } from "@/lib/utils";
import type { AccountType } from "@/lib/types";

const ICONS: Record<string, LucideIcon> = {
  home: Home,
  cart: ShoppingCart,
  utensils: Utensils,
  car: Car,
  "shopping-bag": ShoppingBag,
  zap: Zap,
  heart: Heart,
  film: Film,
  repeat: Repeat,
  plane: Plane,
  book: BookOpen,
  "credit-card": CreditCard,
  "circle-ellipsis": MoreHorizontal,
  briefcase: Briefcase,
  laptop: Laptop,
  "trending-up": TrendingUp,
  landmark: Landmark,
  building: Building2,
  "arrow-left-right": ArrowLeftRight,
  shield: Shield,
  target: Target,
  gift: Gift,
  piggy: PiggyBank,
  wallet: Wallet,
};

const ACCOUNT_ICONS: Record<AccountType, LucideIcon> = {
  checking: Landmark,
  savings: PiggyBank,
  cash: Wallet,
  credit: CreditCard,
  investment: TrendingUp,
};

const SIZES = {
  sm: "fin-h-8 fin-w-8 fin-rounded-xl fin-svg-h-3-5 fin-svg-w-3-5",
  md: "fin-h-10 fin-w-10 fin-rounded-2xl fin-svg-h-4 fin-svg-w-4",
  lg: "fin-h-12 fin-w-12 fin-rounded-2xl fin-svg-h-5 fin-svg-w-5",
  xl: "fin-h-14 fin-w-14 fin-rounded-18px fin-svg-h-6 fin-svg-w-6",
};

export function IconBubble({
  icon,
  color,
  size = "md",
  className,
}: {
  icon: string;
  color: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const Icon = ICONS[icon] ?? MoreHorizontal;
  return (
    <span
      className={cn(
        "fin-inline-flex fin-shrink-0 fin-items-center fin-justify-center fin-text-14201a",
        SIZES[size],
        className,
      )}
      style={{ backgroundColor: color }}
      aria-hidden
    >
      <Icon strokeWidth={2} />
    </span>
  );
}

export function CategoryIcon({
  category,
  size = "md",
  className,
}: {
  category: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const meta = getCategory(category);
  return <IconBubble icon={meta.icon} color={meta.color} size={size} className={className} />;
}

export function AccountIcon({
  type,
  color,
  size = "md",
  className,
}: {
  type: AccountType;
  color: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const Icon = ACCOUNT_ICONS[type] ?? Wallet;
  return (
    <span
      className={cn(
        "fin-inline-flex fin-shrink-0 fin-items-center fin-justify-center fin-text-14201a",
        SIZES[size],
        className,
      )}
      style={{ backgroundColor: color }}
      aria-hidden
    >
      <Icon />
    </span>
  );
}
