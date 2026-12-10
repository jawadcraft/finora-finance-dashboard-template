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
    <div ref={ref} className="fin-relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label={label}
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "fin-inline-flex fin-items-center fin-justify-center fin-rounded-full fin-transition fin-disabled-pointer-events-none fin-disabled-opacity-50",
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
              "fin-absolute fin-z-50 fin-mt-2 fin-min-w-48 fin-overflow-hidden fin-rounded-2xl fin-border fin-border-ink-0-08 fin-bg-surface fin-p-1-5 fin-shadow-pop",
              align === "end" ? "fin-right-0" : "fin-left-0",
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
        "fin-flex fin-w-full fin-items-center fin-gap-2-5 fin-rounded-xl fin-px-3 fin-py-2 fin-text-left fin-text-xs fin-font-semibold fin-transition fin-disabled-opacity-40",
        destructive
          ? "fin-text-negative fin-hover-bg-negative-10"
          : "fin-text-ink-80 fin-hover-bg-ink-0-05 fin-hover-text-ink",
      )}
    >
      {Icon ? <Icon className="fin-h-3-5 fin-w-3-5 fin-shrink-0" /> : null}
      <span className="fin-min-w-0 fin-flex-1 fin-truncate">{children}</span>
    </button>
  );
}

export function DropdownLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="fin-px-3 fin-pb-1 fin-pt-2 fin-text-10px fin-font-bold fin-uppercase fin-tracking-0-14em fin-text-muted">
      {children}
    </p>
  );
}

export function DropdownSeparator() {
  return <div className="fin-my-1 fin-h-px fin-bg-ink-0-07" />;
}
