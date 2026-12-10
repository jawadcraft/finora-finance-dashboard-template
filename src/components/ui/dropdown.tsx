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
    <div ref={ref} className="dropdown">
      <button
        type="button"
        aria-expanded={open}
        aria-label={label}
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
        className={cn("dropdown-trigger", triggerClassName)}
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
              "dropdown-panel",
              align === "end" ? "dropdown-panel-end" : "dropdown-panel-start",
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
      className={cn("dropdown-item", destructive && "dropdown-item-danger")}
    >
      {Icon ? <Icon className="dropdown-item-icon" /> : null}
      <span className="dropdown-item-label">{children}</span>
    </button>
  );
}

export function DropdownLabel({ children }: { children: React.ReactNode }) {
  return <p className="dropdown-label">{children}</p>;
}

export function DropdownSeparator() {
  return <div className="dropdown-separator" />;
}
