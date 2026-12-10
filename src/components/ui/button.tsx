import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "accent" | "soft" | "ghost" | "outline" | "danger" | "dark";
type Size = "sm" | "md" | "lg" | "icon" | "icon-sm";

const VARIANTS: Record<Variant, string> = {
  primary: "btn-primary",
  accent: "btn-accent",
  soft: "btn-soft",
  ghost: "btn-ghost",
  outline: "btn-outline",
  danger: "btn-danger",
  dark: "btn-dark",
};

const SIZES: Record<Size, string> = {
  sm: "btn-sm",
  md: "btn-md",
  lg: "btn-lg",
  icon: "btn-icon",
  "icon-sm": "btn-icon-sm",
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
      className={cn("btn", VARIANTS[variant], SIZES[size], className)}
      {...props}
    >
      {loading ? <Loader2 className="btn-spinner" /> : null}
      {children}
    </button>
  ),
);
Button.displayName = "Button";
