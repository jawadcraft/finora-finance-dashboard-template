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
  sm: "h-8 w-8 rounded-xl [&>svg]:h-3.5 [&>svg]:w-3.5",
  md: "h-10 w-10 rounded-2xl [&>svg]:h-4 [&>svg]:w-4",
  lg: "h-12 w-12 rounded-2xl [&>svg]:h-5 [&>svg]:w-5",
  xl: "h-14 w-14 rounded-[18px] [&>svg]:h-6 [&>svg]:w-6",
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
        "inline-flex shrink-0 items-center justify-center text-[#14201A]",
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
        "inline-flex shrink-0 items-center justify-center text-[#14201A]",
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
