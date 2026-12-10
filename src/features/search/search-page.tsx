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

      <Card className="p-3 sm:p-4">
        <form onSubmit={submit}>
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
              placeholder="Search everything in Finora…"
              aria-label="Search everything"
              className="h-12 w-full rounded-full border border-ink/10 bg-surface-2/60 pl-11 pr-24 text-sm font-medium text-ink outline-none transition placeholder:text-muted focus:border-accent-strong focus:ring-4 focus:ring-accent/20"
            />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="rounded-full p-1.5 text-muted transition hover:bg-ink/5 hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
              <Button type="submit" size="sm" className="hidden sm:inline-flex">
                Search
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {!query.trim() ? (
        <div className="mt-4 grid gap-4 xl:grid-cols-12">
          <SectionCard className="xl:col-span-5" title="Try searching for" subtitle="A few ideas from your workspace">
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setQuery(suggestion)}
                  className="rounded-full bg-ink/[0.04] px-3 py-1.5 text-[10px] font-bold text-muted transition hover:bg-accent/20 hover:text-ink"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <div className="mt-5 rounded-2xl bg-accent/10 p-3 text-[10px] leading-5 text-muted">
              Tip: press <kbd className="rounded border border-ink/10 bg-surface px-1 py-0.5 text-[9px] font-bold">⌘K</kbd>{" "}
              anywhere for the quick command palette.
            </div>
          </SectionCard>

          <SectionCard className="xl:col-span-7" title="Recent transactions" subtitle="Jump back into your latest activity">
            {recent.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted">No transactions yet.</p>
            ) : (
              <div className="divide-y divide-ink/[0.05]">
                {recent.map((transaction) => (
                  <Link
                    key={transaction.id}
                    href={`/transactions?q=${encodeURIComponent(transaction.description)}`}
                    className="flex items-center gap-3 py-2.5 transition hover:opacity-70"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink/[0.04] text-muted">
                      <ReceiptText className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold text-ink">{transaction.description}</p>
                      <p className="text-[9px] text-muted">{transaction.category}</p>
                    </div>
                    <Money
                      value={transaction.type === "income" ? transaction.amount : -transaction.amount}
                      signed={transaction.type === "income"}
                      className="text-[10px] font-extrabold text-ink"
                    />
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      ) : results.length === 0 ? (
        <div className="mt-4 rounded-card border border-ink/[0.07] bg-surface p-6 shadow-card">
          <div className="flex flex-col items-center py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/20 text-accent-strong dark:text-accent">
              <SearchX className="h-5 w-5" />
            </span>
            <p className="mt-4 text-sm font-extrabold text-ink">No results for “{query}”</p>
            <p className="mt-1 max-w-sm text-xs leading-5 text-muted">
              Try a shorter term, a merchant name, an account, or one of the suggested searches.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setQuery(suggestion)}
                  className="rounded-full bg-ink/[0.04] px-3 py-1.5 text-[10px] font-bold text-muted transition hover:text-ink"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-muted">
              {results.length} results for <span className="font-extrabold text-ink">“{query}”</span>
            </p>
            <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
              Clear
            </Button>
          </div>
          {grouped.map(([group, items]) => (
            <SectionCard key={group} title={group} subtitle={`${items.length} matching ${items.length === 1 ? "item" : "items"}`}>
              <div className="divide-y divide-ink/[0.05]">
                {items.slice(0, 8).map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="group flex items-center gap-3 py-2.5 transition hover:opacity-75"
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#14201A]"
                      style={{ backgroundColor: item.color }}
                    >
                      <item.icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold text-ink">{item.title}</p>
                      <p className="truncate text-[9px] text-muted">{item.subtitle}</p>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted/40 transition group-hover:text-muted" />
                  </Link>
                ))}
              </div>
              {items.length > 8 ? (
                <p className="mt-2 text-center text-[9px] text-muted">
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
