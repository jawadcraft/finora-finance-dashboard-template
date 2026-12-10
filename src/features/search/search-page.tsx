"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  Landmark,
  LineChart,
  PieChart,
  ReceiptText,
  Search,
  SearchX,
  Target,
  TrendingUp,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Money, useMoney } from "@/components/finance/money";
import { ALL_NAV } from "@/lib/navigation";
import { useFinanceStore } from "@/store/finance-store";

interface SearchResult {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  href: string;
  icon: React.ElementType;
  color: string;
}

const SUGGESTIONS = ["Groceries", "Salary", "Savings", "Netflix", "VTI", "Budget"];

export function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initial = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initial);

  const accounts = useFinanceStore((state) => state.accounts);
  const transactions = useFinanceStore((state) => state.transactions);
  const goals = useFinanceStore((state) => state.goals);
  const bills = useFinanceStore((state) => state.bills);
  const holdings = useFinanceStore((state) => state.holdings);
  const budgets = useFinanceStore((state) => state.budgets);
  const incomeSources = useFinanceStore((state) => state.incomeSources);
  const money = useMoney();

  const allResults = useMemo<SearchResult[]>(() => {
    const seen = new Set<string>();
    const pages = ALL_NAV.filter((item) => {
      if (seen.has(item.href)) return false;
      seen.add(item.href);
      return true;
    }).map((item) => ({
      id: `page-${item.href}`,
      group: "Pages",
      title: item.label,
      subtitle: item.href,
      href: item.href,
      icon: item.icon,
      color: "#DDE8D5",
    }));

    return [
      ...pages,
      ...accounts.map((account) => ({
        id: `account-${account.id}`,
        group: "Accounts",
        title: account.name,
        subtitle: `${account.institution} · ••${account.last4}`,
        href: `/accounts/detail?id=${account.id}`,
        icon: Landmark,
        color: account.color,
      })),
      ...transactions.map((transaction) => ({
        id: `tx-${transaction.id}`,
        group: "Transactions",
        title: transaction.description,
        subtitle: `${transaction.category} · ${format(new Date(transaction.date), "MMM d, yyyy")}`,
        href: `/transactions?q=${encodeURIComponent(transaction.description)}`,
        icon: ReceiptText,
        color: "#F6E3D3",
      })),
      ...goals.map((goal) => ({
        id: `goal-${goal.id}`,
        group: "Goals",
        title: goal.name,
        subtitle: `Target ${money(goal.target, { decimals: false })}`,
        href: "/savings",
        icon: Target,
        color: goal.color,
      })),
      ...bills.map((bill) => ({
        id: `bill-${bill.id}`,
        group: "Bills",
        title: bill.name,
        subtitle: `${bill.kind} · ${bill.category}`,
        href: "/bills",
        icon: ReceiptText,
        color: bill.color,
      })),
      ...holdings.map((holding) => ({
        id: `holding-${holding.id}`,
        group: "Investments",
        title: `${holding.symbol} · ${holding.name}`,
        subtitle: `${holding.shares} shares · sample price`,
        href: `/investments/detail?id=${holding.id}`,
        icon: LineChart,
        color: "#E8EEC8",
      })),
      ...budgets.map((budget) => ({
        id: `budget-${budget.id}`,
        group: "Budgets",
        title: budget.name,
        subtitle: `${budget.category} · ${budget.period}`,
        href: "/budgets",
        icon: PieChart,
        color: budget.color,
      })),
      ...incomeSources.map((source) => ({
        id: `income-${source.id}`,
        group: "Income",
        title: source.name,
        subtitle: `${source.type} · ${source.frequency}`,
        href: "/income",
        icon: TrendingUp,
        color: source.color,
      })),
    ];
  }, [accounts, transactions, goals, bills, holdings, budgets, incomeSources, money]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allResults.filter(
      (result) =>
        result.title.toLowerCase().includes(q) ||
        result.subtitle.toLowerCase().includes(q) ||
        result.group.toLowerCase().includes(q),
    );
  }, [allResults, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, SearchResult[]>();
    results.forEach((result) => {
      const group = map.get(result.group) ?? [];
      group.push(result);
      map.set(result.group, group);
    });
    return [...map.entries()];
  }, [results]);

  const recent = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    router.replace(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <div>
      <PageHeader
        title="Search"
        description="Find any page, account, transaction, goal, bill or holding in your workspace."
        breadcrumbs={[{ label: "Search" }]}
      />

      <Card className="fin-p-3 fin-sm-p-4">
        <form onSubmit={submit}>
          <div className="fin-relative">
            <Search className="fin-pointer-events-none fin-absolute fin-left-4 fin-top-1-2 fin-h-4 fin-w-4 fin-neg-translate-y-1-2 fin-text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
              placeholder="Search everything in Finora…"
              aria-label="Search everything"
              className="fin-h-12 fin-w-full fin-rounded-full fin-border fin-border-ink-10 fin-bg-surface-2-60 fin-pl-11 fin-pr-24 fin-text-sm fin-font-medium fin-text-ink fin-outline-none fin-transition fin-placeholder-text-muted fin-focus-border-accent-strong fin-focus-ring-4 fin-focus-ring-accent-20"
            />
            <div className="fin-absolute fin-right-2 fin-top-1-2 fin-flex fin-neg-translate-y-1-2 fin-items-center fin-gap-1">
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="fin-rounded-full fin-p-1-5 fin-text-muted fin-transition fin-hover-bg-ink-5 fin-hover-text-ink"
                >
                  <X className="fin-h-3-5 fin-w-3-5" />
                </button>
              ) : null}
              <Button type="submit" size="sm" className="fin-hidden fin-sm-inline-flex">
                Search
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {!query.trim() ? (
        <div className="fin-mt-4 fin-grid fin-gap-4 fin-xl-grid-cols-12">
          <SectionCard className="fin-xl-col-span-5" title="Try searching for" subtitle="A few ideas from your workspace">
            <div className="fin-flex fin-flex-wrap fin-gap-1-5">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setQuery(suggestion)}
                  className="fin-rounded-full fin-bg-ink-0-04 fin-px-3 fin-py-1-5 fin-text-10px fin-font-bold fin-text-muted fin-transition fin-hover-bg-accent-20 fin-hover-text-ink"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <div className="fin-mt-5 fin-rounded-2xl fin-bg-accent-10 fin-p-3 fin-text-10px fin-leading-5 fin-text-muted">
              Tip: press <kbd className="fin-rounded fin-border fin-border-ink-10 fin-bg-surface fin-px-1 fin-py-0-5 fin-text-9px fin-font-bold">⌘K</kbd>{" "}
              anywhere for the quick command palette.
            </div>
          </SectionCard>

          <SectionCard className="fin-xl-col-span-7" title="Recent transactions" subtitle="Jump back into your latest activity">
            {recent.length === 0 ? (
              <p className="fin-py-8 fin-text-center fin-text-xs fin-text-muted">No transactions yet.</p>
            ) : (
              <div className="fin-divide-y fin-divide-ink-0-05">
                {recent.map((transaction) => (
                  <Link
                    key={transaction.id}
                    href={`/transactions?q=${encodeURIComponent(transaction.description)}`}
                    className="fin-flex fin-items-center fin-gap-3 fin-py-2-5 fin-transition fin-hover-opacity-70"
                  >
                    <span className="fin-flex fin-h-8 fin-w-8 fin-items-center fin-justify-center fin-rounded-xl fin-bg-ink-0-04 fin-text-muted">
                      <ReceiptText className="fin-h-3-5 fin-w-3-5" />
                    </span>
                    <div className="fin-min-w-0 fin-flex-1">
                      <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">{transaction.description}</p>
                      <p className="fin-text-9px fin-text-muted">{transaction.category}</p>
                    </div>
                    <Money
                      value={transaction.type === "income" ? transaction.amount : -transaction.amount}
                      signed={transaction.type === "income"}
                      className="fin-text-10px fin-font-extrabold fin-text-ink"
                    />
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      ) : results.length === 0 ? (
        <div className="fin-mt-4 fin-rounded-card fin-border fin-border-ink-0-07 fin-bg-surface fin-p-6 fin-shadow-card">
          <div className="fin-flex fin-flex-col fin-items-center fin-py-12 fin-text-center">
            <span className="fin-flex fin-h-12 fin-w-12 fin-items-center fin-justify-center fin-rounded-2xl fin-bg-accent-20 fin-text-accent-strong fin-dark-text-accent">
              <SearchX className="fin-h-5 fin-w-5" />
            </span>
            <p className="fin-mt-4 fin-text-sm fin-font-extrabold fin-text-ink">No results for “{query}”</p>
            <p className="fin-mt-1 fin-max-w-sm fin-text-xs fin-leading-5 fin-text-muted">
              Try a shorter term, a merchant name, an account, or one of the suggested searches.
            </p>
            <div className="fin-mt-4 fin-flex fin-flex-wrap fin-justify-center fin-gap-1-5">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setQuery(suggestion)}
                  className="fin-rounded-full fin-bg-ink-0-04 fin-px-3 fin-py-1-5 fin-text-10px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="fin-mt-4 fin-space-y-4">
          <div className="fin-flex fin-items-center fin-justify-between">
            <p className="fin-text-11px fin-font-semibold fin-text-muted">
              {results.length} results for <span className="fin-font-extrabold fin-text-ink">“{query}”</span>
            </p>
            <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
              Clear
            </Button>
          </div>
          {grouped.map(([group, items]) => (
            <SectionCard key={group} title={group} subtitle={`${items.length} matching ${items.length === 1 ? "item" : "items"}`}>
              <div className="fin-divide-y fin-divide-ink-0-05">
                {items.slice(0, 8).map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="fin-group fin-flex fin-items-center fin-gap-3 fin-py-2-5 fin-transition fin-hover-opacity-75"
                  >
                    <span
                      className="fin-flex fin-h-8 fin-w-8 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl fin-text-14201a"
                      style={{ backgroundColor: item.color }}
                    >
                      <item.icon className="fin-h-3-5 fin-w-3-5" />
                    </span>
                    <div className="fin-min-w-0 fin-flex-1">
                      <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">{item.title}</p>
                      <p className="fin-truncate fin-text-9px fin-text-muted">{item.subtitle}</p>
                    </div>
                    <ArrowUpRight className="fin-h-3-5 fin-w-3-5 fin-shrink-0 fin-text-muted-40 fin-transition fin-group-hover-text-muted" />
                  </Link>
                ))}
              </div>
              {items.length > 8 ? (
                <p className="fin-mt-2 fin-text-center fin-text-9px fin-text-muted">
                  +{items.length - 8} more · refine your search
                </p>
              ) : null}
            </SectionCard>
          ))}
        </div>
      )}
    </div>
  );
}
