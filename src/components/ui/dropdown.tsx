"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

const DropdownContext = createContext<() => void>(() => undefined);

export function Dropdown({
  trigger,
  label,
  children,
  align = "end",
  triggerClassName,
  contentClassName,
  disabled,
}: {
  trigger: React.ReactNode;
  label: string;
  children: React.ReactNode | ((close: () => void) => React.ReactNode);
  align?: "start" | "end";
  triggerClassName?: string;
  contentClassName?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label={label}
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "inline-flex items-center justify-center rounded-full transition disabled:pointer-events-none disabled:opacity-50",
          triggerClassName,
        )}
      >
        {trigger}
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={cn(
              "absolute z-50 mt-2 min-w-48 overflow-hidden rounded-2xl border border-ink/[0.08] bg-surface p-1.5 shadow-pop",
              align === "end" ? "right-0" : "left-0",
              contentClassName,
            )}
          >
            <DropdownContext.Provider value={close}>
              {typeof children === "function" ? children(close) : children}
            </DropdownContext.Provider>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function DropdownItem({
  children,
  icon: Icon,
  onSelect,
  destructive,
  disabled,
  closeOnSelect = true,
}: {
  children: React.ReactNode;
  icon?: React.ElementType;
  onSelect?: () => void;
  destructive?: boolean;
  disabled?: boolean;
  closeOnSelect?: boolean;
}) {
  const close = useContext(DropdownContext);
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        onSelect?.();
        if (closeOnSelect) close();
      }}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition disabled:opacity-40",
        destructive
          ? "text-negative hover:bg-negative/10"
          : "text-ink/80 hover:bg-ink/[0.05] hover:text-ink",
      )}
    >
      {Icon ? <Icon className="h-3.5 w-3.5 shrink-0" /> : null}
      <span className="min-w-0 flex-1 truncate">{children}</span>
    </button>
  );
}

export function DropdownLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
      {children}
    </p>
  );
}

export function DropdownSeparator() {
  return <div className="my-1 h-px bg-ink/[0.07]" />;
}
