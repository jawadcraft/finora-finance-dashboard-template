"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  CreditCard,
  Landmark,
  LifeBuoy,
  Mail,
  MessageSquare,
  PieChart,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { toast } from "@/store/ui-store";
import { cn } from "@/lib/utils";

interface Article {
  id: string;
  title: string;
  category: string;
  body: string;
  tags: string[];
}

const ARTICLES: Article[] = [
  {
    id: "a1",
    title: "How do account balances update?",
    category: "Accounts",
    body: "Balances are derived from each account's opening balance plus every transaction. Add, edit or delete a transaction and the account, charts and totals recalculate immediately.",
    tags: ["accounts", "balance", "transactions"],
  },
  {
    id: "a2",
    title: "Is this connected to my real bank?",
    category: "Privacy",
    body: "No. Finora is a frontend demo. It does not connect to financial institutions or request credentials. All sample data lives in your browser's localStorage.",
    tags: ["bank", "privacy", "security", "data"],
  },
  {
    id: "a3",
    title: "How are budgets calculated?",
    category: "Budgets",
    body: "A budget matches expense transactions in its category for the selected month or year. Progress, alerts and comparisons all come from that same transaction data.",
    tags: ["budget", "spending", "limits"],
  },
  {
    id: "a4",
    title: "Can I import transactions from CSV?",
    category: "Transactions",
    body: "Yes. Open Transactions, choose Import CSV, and upload a file with Date, Description, Amount and Type columns. Account names must match your accounts. You can download a template from the import dialog.",
    tags: ["csv", "import", "transactions", "export"],
  },
  {
    id: "a5",
    title: "What happens when I pay a bill?",
    category: "Bills",
    body: "Paying a bill creates an expense transaction from the selected account and marks the bill paid. Undo removes the linked payment transaction and returns the bill to unpaid.",
    tags: ["bills", "subscriptions", "payments"],
  },
  {
    id: "a6",
    title: "Are investment prices live?",
    category: "Investments",
    body: "No. Holdings use sample prices you enter yourself. No market feed is connected, so performance charts are clearly labeled as illustrative.",
    tags: ["investments", "stocks", "market", "portfolio"],
  },
  {
    id: "a7",
    title: "Where is my data stored?",
    category: "Privacy",
    body: "Finance data is persisted in localStorage under the finora-finance key. You can export a JSON backup or reset everything from Preferences. Nothing is sent to a server.",
    tags: ["data", "localstorage", "backup", "reset"],
  },
  {
    id: "a8",
    title: "How do I customize the dashboard?",
    category: "Getting started",
    body: "On the Overview page choose Customize. Drag cards to reorder them, use the arrow controls for keyboard-friendly moves, or hide a widget. Restore the default layout any time.",
    tags: ["dashboard", "widgets", "layout", "customize"],
  },
  {
    id: "a9",
    title: "Can I switch currency and theme?",
    category: "Getting started",
    body: "Yes. Preferences lets you switch light, dark or system theme, change the display currency, choose a date format, hide balances and reduce motion. Settings apply instantly.",
    tags: ["currency", "theme", "dark mode", "preferences"],
  },
  {
    id: "a10",
    title: "How do savings goals work?",
    category: "Savings",
    body: "Goals track contributions you record. A goal marked as an emergency fund also shows months of runway based on your recent expenses. Contributions do not move money between accounts, so use Transfers for that.",
    tags: ["goals", "savings", "emergency fund", "contributions"],
  },
];

const CATEGORIES = ["All", "Getting started", "Accounts", "Transactions", "Budgets", "Bills", "Savings", "Investments", "Privacy"];

const supportSchema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  email: z.string().trim().email("Enter a valid email."),
  topic: z.string().min(1, "Choose a topic."),
  message: z.string().trim().min(12, "Tell us a little more (at least 12 characters)."),
});

type SupportValues = z.infer<typeof supportSchema>;

const QUICK_LINKS = [
  { label: "Accounts & balances", href: "/accounts", icon: Landmark },
  { label: "Transactions & CSV", href: "/transactions", icon: CreditCard },
  { label: "Budgets", href: "/budgets", icon: PieChart },
  { label: "Savings goals", href: "/savings", icon: Wallet },
];

export function HelpPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const form = useForm<SupportValues>({
    resolver: zodResolver(supportSchema),
    defaultValues: { name: "", email: "", topic: "general", message: "" },
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARTICLES.filter((article) => {
      if (category !== "All" && article.category !== category) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.body.toLowerCase().includes(q) ||
        article.tags.some((tag) => tag.includes(q))
      );
    });
  }, [query, category]);

  const onSubmit = (values: SupportValues) => {
    toast.success("Message queued", "This demo does not send email, but the form is working.");
    form.reset({ name: values.name, email: values.email, topic: values.topic, message: "" });
  };

  return (
    <div>
      <PageHeader
        title="Help & support"
        description="Answers about your data, accounts, budgets and everything in between."
        breadcrumbs={[{ label: "Help & support" }]}
      />

      <div className="grid gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <SectionCard title="Knowledge base" subtitle={`${ARTICLES.length} articles`}>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search help articles…"
                className="pl-10"
                aria-label="Search help articles"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[9px] font-bold transition",
                    category === item
                      ? "bg-ink text-bg"
                      : "bg-ink/[0.04] text-muted hover:text-ink",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="mt-4">
              {filtered.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="No articles match"
                  description="Try a different search or category."
                  action={
                    <Button variant="soft" size="sm" onClick={() => { setQuery(""); setCategory("All"); }}>
                      Clear filters
                    </Button>
                  }
                  compact
                />
              ) : (
                filtered.map((article) => (
                  <details key={article.id} className="group border-b border-ink/[0.06] py-1 last:border-0">
                    <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-1 py-2.5 marker:content-none">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-strong dark:text-accent">
                        <BookOpen className="h-3 w-3" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11px] font-bold text-ink">{article.title}</span>
                        <span className="block text-[8px] text-muted">{article.category}</span>
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted transition group-open:rotate-180" />
                    </summary>
                    <p className="px-1 pb-3 pl-10 text-[10px] leading-5 text-muted">{article.body}</p>
                  </details>
                ))
              )}
            </div>
          </SectionCard>

          <div className="rounded-card bg-dark p-6 text-white shadow-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
                  <LifeBuoy className="h-4 w-4 text-accent" />
                </span>
                <h2 className="mt-4 text-lg font-extrabold tracking-tight">Still stuck?</h2>
                <p className="mt-1 max-w-md text-[10px] leading-5 text-white/55">
                  Send a message with the form, or reach the demo support inbox. We usually reply
                  within one business day in a real deployment.
                </p>
              </div>
              <Sparkles className="h-5 w-5 shrink-0 text-accent" />
            </div>
            <a
              href="mailto:support@finora.demo"
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[11px] font-bold text-[#14201A] transition hover:bg-white/90"
            >
              <Mail className="h-3.5 w-3.5" /> support@finora.demo
            </a>
          </div>
        </div>

        <div className="space-y-4 xl:col-span-5">
          <SectionCard title="Contact support" subtitle="Tell us what's happening">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Name" error={form.formState.errors.name?.message}>
                  <Input placeholder="Your name" {...form.register("name")} />
                </Field>
                <Field label="Email" error={form.formState.errors.email?.message}>
                  <Input type="email" placeholder="you@example.com" {...form.register("email")} />
                </Field>
              </div>
              <Field label="Topic" error={form.formState.errors.topic?.message}>
                <Select {...form.register("topic")}>
                  <option value="general">General question</option>
                  <option value="accounts">Accounts & balances</option>
                  <option value="transactions">Transactions & import</option>
                  <option value="budgets">Budgets & goals</option>
                  <option value="privacy">Privacy & data</option>
                  <option value="bug">Something looks broken</option>
                </Select>
              </Field>
              <Field label="Message" error={form.formState.errors.message?.message}>
                <Textarea rows={5} placeholder="Include what you expected and what happened…" {...form.register("message")} />
              </Field>
              <Button type="submit" size="sm" className="w-full gap-1.5">
                <Send className="h-3.5 w-3.5" /> Send message
              </Button>
              <p className="text-center text-[8px] text-muted">
                Demo form · nothing is emailed from this workspace.
              </p>
            </form>
          </SectionCard>

          <SectionCard title="Jump to a feature" subtitle="Common places to explore">
            <div className="space-y-1">
              {QUICK_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group flex items-center gap-2.5 rounded-2xl px-1.5 py-2.5 transition hover:bg-ink/[0.03]"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink/[0.04] text-muted">
                    <link.icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex-1 text-[10px] font-bold text-ink">{link.label}</span>
                  <ArrowUpRight className="h-3 w-3 text-muted/40 transition group-hover:text-muted" />
                </Link>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Privacy & data" subtitle="What this demo does">
            <div className="flex items-start gap-2.5 rounded-2xl bg-positive/10 p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-positive" />
              <p className="text-[9px] leading-4 text-muted">
                Finora runs in your browser. Your finance data stays in localStorage, with no bank
                connection or server account. Export or reset it from Preferences.
              </p>
            </div>
            <Link
              href="/preferences"
              className="mt-2 flex items-center justify-center gap-1 rounded-xl bg-ink/[0.03] py-2 text-[9px] font-bold text-muted transition hover:text-ink"
            >
              <MessageSquare className="h-3 w-3" /> Open data preferences
            </Link>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
