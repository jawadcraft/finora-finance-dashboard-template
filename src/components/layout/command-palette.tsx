"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CornerDownLeft,
  Landmark,
  ReceiptText,
  Search,
  SearchX,
  Target,
} from "lucide-react";
import { ALL_NAV } from "@/lib/navigation";
import { useFinanceStore, type FinanceState } from "@/store/finance-store";
import { useUIStore } from "@/store/ui-store";
import { cn } from "@/lib/utils";
import { Sheet } from "@/components/ui/sheet";

interface PaletteEntry {
  id: string;
  label: string;
  hint?: string;
  href: string;
  icon: React.ElementType;
}

interface PaletteGroup {
  label: string;
  items: PaletteEntry[];
}

type SearchFilter = "all" | "pages" | "accounts" | "transactions";

const FILTERS: { value: SearchFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pages", label: "Pages" },
  { value: "accounts", label: "Accounts" },
  { value: "transactions", label: "Transactions" },
];

export function CommandPalette() {
  const router = useRouter();
  const open = useUIStore((state) => state.commandOpen);
  const setOpen = useUIStore((state) => state.setCommandOpen);
  const transactions = useFinanceStore((state: FinanceState) => state.transactions);
  const accounts = useFinanceStore((state: FinanceState) => state.accounts);
  const goals = useFinanceStore((state: FinanceState) => state.goals);
  const bills = useFinanceStore((state: FinanceState) => state.bills);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [filter, setFilter] = useState<SearchFilter>("all");
  const inputRef = useRef<HTMLInputElement>(null);

  const pages = useMemo(() => {
    const seen = new Set<string>();
    return ALL_NAV.filter((item) => {
      if (seen.has(item.href)) return false;
      seen.add(item.href);
      return true;
    });
  }, []);

  const recentTransactions = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 40),
    [transactions],
  );

  const groups = useMemo<PaletteGroup[]>(() => {
    const q = query.trim().toLowerCase();
    const matches = (text: string) => text.toLowerCase().includes(q);

    const pageItems = (q ? pages.filter((page) => matches(page.label)) : pages.slice(0, 7)).map(
      (page) => ({
        id: `page-${page.href}`,
        label: page.label,
        hint: page.href,
        href: page.href,
        icon: page.icon,
      }),
    );

    const matchedTransactions = q
      ? recentTransactions.filter(
          (transaction) =>
            matches(transaction.description) ||
            matches(transaction.merchant ?? "") ||
            matches(transaction.category),
        )
      : recentTransactions;
    const transactionItems = matchedTransactions.slice(0, 5).map((transaction) => ({
      id: `tx-${transaction.id}`,
      label: transaction.description,
      hint: transaction.category,
      href: `/transactions?q=${encodeURIComponent(transaction.description)}`,
      icon: ReceiptText,
    }));

    const matchedAccounts = q
      ? accounts.filter(
          (account) =>
            matches(account.name) || matches(account.institution) || matches(account.type),
        )
      : accounts;
    const accountItems = matchedAccounts.slice(0, 4).map((account) => ({
      id: `account-${account.id}`,
      label: account.name,
      hint: account.institution,
      href: `/accounts/detail?id=${account.id}`,
      icon: Landmark,
    }));

    const result: PaletteGroup[] = [
      { label: "Pages", items: pageItems },
      { label: "Transactions", items: transactionItems },
      { label: "Accounts", items: accountItems },
    ];

    if (q) {
      result.push({
        label: "Goals",
        items: goals
          .filter((goal) => matches(goal.name))
          .slice(0, 3)
          .map((goal) => ({
            id: `goal-${goal.id}`,
            label: goal.name,
            hint: "Savings goal",
            href: "/savings",
            icon: Target,
          })),
      });
      result.push({
        label: "Bills",
        items: bills
          .filter((bill) => matches(bill.name) || matches(bill.category))
          .slice(0, 3)
          .map((bill) => ({
            id: `bill-${bill.id}`,
            label: bill.name,
            hint: bill.category,
            href: "/bills",
            icon: ReceiptText,
          })),
      });
    }

    return result.filter((group) => group.items.length > 0);
  }, [query, pages, recentTransactions, accounts, goals, bills]);

  const visibleGroups = useMemo(() => {
    if (filter === "all") return groups;
    const label = filter === "pages" ? "Pages" : filter === "accounts" ? "Accounts" : "Transactions";
    return groups.filter((group) => group.label === label);
  }, [groups, filter]);

  const flat = useMemo(() => visibleGroups.flatMap((group) => group.items), [visibleGroups]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        const state = useUIStore.getState();
        state.setCommandOpen(!state.commandOpen);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    setExpanded(false);
    setFilter("all");
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query, filter]);

  useEffect(() => {
    if (!open) return;
    const node = document.querySelector<HTMLElement>(`[data-palette-index="${active}"]`);
    node?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const go = (entry?: PaletteEntry) => {
    if (!entry) return;
    setOpen(false);
    router.push(entry.href);
  };

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (flat.length === 0 ? 0 : (index + 1) % flat.length));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (flat.length === 0 ? 0 : (index - 1 + flat.length) % flat.length));
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(flat[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  let runningIndex = -1;

  return (
    <Sheet
      open={open}
      onClose={() => setOpen(false)}
      side="bottom"
      expandable
      expanded={expanded}
      onExpandedChange={setExpanded}
      ariaLabel="Global search"
      initialFocusRef={inputRef}
      bodyClassName="search-sheet__body"
      headerContent={
        <>
          <div className="search-sheet__search">
            <Search size={16} aria-hidden />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onInputKeyDown}
              placeholder="Search accounts, transactions, pages…"
              aria-label="Search the Finora workspace"
              role="combobox"
              aria-expanded="true"
              aria-autocomplete="list"
              aria-controls="command-listbox"
              aria-activedescendant={flat[active] ? `palette-${flat[active].id}` : undefined}
              className="search-sheet__input"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="search-sheet__kbd"
              >
                Clear
              </button>
            ) : (
              <span className="search-sheet__kbd">ESC</span>
            )}
          </div>
          <div className="search-sheet__filters" role="group" aria-label="Filter search results">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={filter === item.value}
                className={cn("search-chip", filter === item.value && "is-active")}
              >
                {item.label}
              </button>
            ))}
          </div>
        </>
      }
      footer={
        <>
          <div className="search-sheet__footer-hints">
            <span className="search-sheet__hint">
              <kbd>↑</kbd>
              <kbd>↓</kbd> navigate
            </span>
            <span className="search-sheet__hint">
              <kbd>↵</kbd> select
            </span>
            <span className="search-sheet__hint">
              <kbd>esc</kbd> close
            </span>
          </div>
          {query ? (
            <button
              type="button"
              className="search-sheet__all"
              onClick={() => {
                setOpen(false);
                router.push(`/search?q=${encodeURIComponent(query)}`);
              }}
            >
              All results <ArrowUpRight size={12} />
            </button>
          ) : (
            <span className="text-[9px] font-medium text-muted">Finora workspace</span>
          )}
        </>
      }
    >
      <div id="command-listbox" role="listbox" aria-label="Search results">
        {visibleGroups.length === 0 ? (
          <div className="search-empty">
            <span className="search-empty__icon">
              <SearchX size={20} />
            </span>
            <p className="search-empty__title">No matches for “{query}”</p>
            <p className="search-empty__text">
              Try a merchant, an account name, a category or a page. You can also press ⌘K from
              anywhere to reopen search.
            </p>
          </div>
        ) : (
          visibleGroups.map((group) => (
            <div key={group.label} className="search-group">
              <p className="search-group__label">{group.label}</p>
              {group.items.map((entry) => {
                runningIndex += 1;
                const index = runningIndex;
                const Icon = entry.icon;
                return (
                  <button
                    key={entry.id}
                    id={`palette-${entry.id}`}
                    data-palette-index={index}
                    role="option"
                    aria-selected={index === active}
                    type="button"
                    onMouseEnter={() => setActive(index)}
                    onClick={() => go(entry)}
                    className="search-result"
                  >
                    <span className="search-result__icon">
                      <Icon size={14} />
                    </span>
                    <span className="search-result__text">
                      <span className="search-result__title">{entry.label}</span>
                      {entry.hint ? <span className="search-result__hint">{entry.hint}</span> : null}
                    </span>
                    {index === active ? (
                      <CornerDownLeft size={12} className="search-result__enter" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>
    </Sheet>
  );
}
