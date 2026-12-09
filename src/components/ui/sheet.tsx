"use client";

import { useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { cn } from "@/lib/utils";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  side?: "right" | "bottom";
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  headerContent?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  expandable?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
  bodyClassName?: string;
  ariaLabel?: string;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}

export function Sheet({
  open,
  onClose,
  side = "right",
  title,
  subtitle,
  headerContent,
  children,
  footer,
  expandable,
  expanded = false,
  onExpandedChange,
  className,
  bodyClassName,
  ariaLabel,
  initialFocusRef,
}: SheetProps) {
  const titleId = useId();
  const trapRef = useFocusTrap<HTMLDivElement>(open, onClose, initialFocusRef);
  const bottom = side === "bottom";

  return (
    <AnimatePresence>
      {open ? (
        <div className={cn("sheet-layer", bottom && "sheet-layer--search", className)}>
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="sheet-backdrop"
          />
          <motion.div
            ref={trapRef}
            role="dialog"
            aria-modal="true"
            aria-label={!title ? ariaLabel : undefined}
            aria-labelledby={title ? titleId : undefined}
            initial={bottom ? { y: "100%" } : { x: "100%" }}
            animate={bottom ? { y: 0 } : { x: 0 }}
            exit={bottom ? { y: "100%" } : { x: "100%" }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "sheet",
              bottom ? "sheet--bottom" : "sheet--right",
              bottom && expanded && "is-expanded",
            )}
          >
            {bottom && expandable ? (
              <button
                type="button"
                className="sheet__handle"
                onClick={() => onExpandedChange?.(!expanded)}
                aria-label={expanded ? "Collapse search panel" : "Expand search panel"}
                aria-expanded={expanded}
              >
                <span className="sheet__handle-bar" />
                {expanded ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
              </button>
            ) : null}

            <header className="sheet__header">
              <div className="sheet__header-main">
                {headerContent ?? (
                  <>
                    {title ? (
                      <h2 id={titleId} className="sheet__title">
                        {title}
                      </h2>
                    ) : null}
                    {subtitle ? <p className="sheet__subtitle">{subtitle}</p> : null}
                  </>
                )}
              </div>
              <button type="button" className="sheet__close" onClick={onClose} aria-label="Close panel">
                <X size={15} />
              </button>
            </header>

            <div className={cn("sheet__body", bodyClassName)}>{children}</div>
            {footer ? <footer className="sheet__footer">{footer}</footer> : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
