import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "accent" | "soft" | "ghost" | "outline" | "danger" | "dark";
type Size = "sm" | "md" | "lg" | "icon" | "icon-sm";

const VARIANTS: Record<Variant, string> = {
  primary: "fin-bg-ink fin-text-surface fin-hover-bg-ink-90 fin-active-scale-0-985",
  accent: "fin-bg-accent fin-text-14201a fin-hover-bg-accent-80 fin-active-scale-0-985",
  soft: "fin-bg-ink-0-05 fin-text-ink fin-hover-bg-ink-0-09 fin-active-scale-0-985",
  ghost: "fin-text-ink fin-hover-bg-ink-0-05",
  outline: "fin-border fin-border-ink-15 fin-bg-transparent fin-text-ink fin-hover-border-ink-30 fin-hover-bg-ink-0-03",
  danger: "fin-bg-negative fin-text-surface fin-hover-bg-negative-90 fin-active-scale-0-985",
  dark: "fin-bg-dark fin-text-white fin-hover-bg-dark-2 fin-active-scale-0-985",
};

const SIZES: Record<Size, string> = {
  sm: "fin-h-9 fin-gap-1-5 fin-px-3-5 fin-text-xs",
  md: "fin-h-10 fin-gap-2 fin-px-4 fin-text-sm",
  lg: "fin-h-11 fin-gap-2 fin-px-5 fin-text-sm",
  icon: "fin-h-10 fin-w-10 fin-rounded-full",
  "icon-sm": "fin-h-8 fin-w-8 fin-rounded-full",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "fin-inline-flex fin-shrink-0 fin-items-center fin-justify-center fin-rounded-12px fin-font-bold fin-transition-all fin-duration-200 fin-disabled-pointer-events-none fin-disabled-opacity-50",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading ? <Loader2 className="fin-h-4 fin-w-4 fin-animate-spin" /> : null}
      {children}
    </button>
  ),
);
Button.displayName = "Button";
