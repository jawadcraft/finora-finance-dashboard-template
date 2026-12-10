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

      <Card className="search-hero-card">
        <form onSubmit={submit}>
          <div className="search-field">
            <Search className="search-field-icon" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
              placeholder="Search everything in Finora…"
              aria-label="Search everything"
              className="search-field-input"
            />
            <div className="search-field-actions">
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="search-field-clear"
                >
                  <X className="icon-sm" />
                </button>
              ) : null}
              <Button type="submit" size="sm" className="search-submit">
                Search
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {!query.trim() ? (
        <div className="search-layout">
          <SectionCard className="search-suggestions-card" title="Try searching for" subtitle="A few ideas from your workspace">
            <div className="search-suggestions">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setQuery(suggestion)}
                  className="search-suggestion"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <div className="search-tip">
              Tip: press <kbd className="search-tip-kbd">⌘K</kbd>{" "}
              anywhere for the quick command palette.
            </div>
          </SectionCard>

          <SectionCard className="search-recent-card" title="Recent transactions" subtitle="Jump back into your latest activity">
            {recent.length === 0 ? (
              <p className="search-recent-empty">No transactions yet.</p>
            ) : (
              <div className="divided-list">
                {recent.map((transaction) => (
                  <Link
                    key={transaction.id}
                    href={`/transactions?q=${encodeURIComponent(transaction.description)}`}
                    className="search-recent-row"
                  >
                    <span className="search-recent-icon">
                      <ReceiptText className="icon-sm" />
                    </span>
                    <div className="search-recent-copy">
                      <p className="search-recent-title">{transaction.description}</p>
                      <p className="search-recent-meta">{transaction.category}</p>
                    </div>
                    <Money
                      value={transaction.type === "income" ? transaction.amount : -transaction.amount}
                      signed={transaction.type === "income"}
                      className="search-recent-amount"
                    />
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      ) : results.length === 0 ? (
        <div className="search-empty-card">
          <div className="search-empty-body">
            <span className="search-empty-icon">
              <SearchX />
            </span>
            <p className="search-empty-title">No results for “{query}”</p>
            <p className="search-empty-text">
              Try a shorter term, a merchant name, an account, or one of the suggested searches.
            </p>
            <div className="search-empty-suggestions">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setQuery(suggestion)}
                  className="search-suggestion search-suggestion-plain"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="search-results">
          <div className="search-results-head">
            <p className="search-results-count">
              {results.length} results for <span className="search-results-count-strong">“{query}”</span>
            </p>
            <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
              Clear
            </Button>
          </div>
          {grouped.map(([group, items]) => (
            <SectionCard key={group} title={group} subtitle={`${items.length} matching ${items.length === 1 ? "item" : "items"}`}>
              <div className="divided-list">
                {items.slice(0, 8).map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="group search-group-row"
                  >
                    <span
                      className="search-group-icon"
                      style={{ backgroundColor: item.color }}
                    >
                      <item.icon className="icon-sm" />
                    </span>
                    <div className="search-group-copy">
                      <p className="search-group-title">{item.title}</p>
                      <p className="search-group-subtitle">{item.subtitle}</p>
                    </div>
                    <ArrowUpRight className="search-group-arrow" />
                  </Link>
                ))}
              </div>
              {items.length > 8 ? (
                <p className="search-more">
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
