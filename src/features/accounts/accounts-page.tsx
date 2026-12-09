"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  ArrowUpRight,
  CreditCard,
  MoreHorizontal,
  Pencil,
  PiggyBank,
  Plus,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs } from "@/components/ui/tabs";
import { Drawer } from "@/components/ui/drawer";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { AccountIcon } from "@/components/finance/icons";
import { Balance, Money } from "@/components/finance/money";
import { StatCard } from "@/components/finance/stat-card";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import { accountBalance, monthlyFlow, totalBalance } from "@/lib/selectors";
import { ACCOUNT_TYPE_LABEL } from "@/lib/categories";
import type { Account } from "@/lib/types";
import { AccountForm } from "./account-form";

export function AccountsPage() {
  const router = useRouter();
  const accounts = useFinanceStore((state) => state.accounts);
  const transactions = useFinanceStore((state) => state.transactions);
  const deleteAccount = useFinanceStore((state) => state.deleteAccount);
  const formatDate = useDateFormatter();
  const [tab, setTab] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Account | null>(null);

  const balances = accounts.map((account) => accountBalance(account, transactions));
  const total = totalBalance(accounts, transactions);
  const assets = balances.filter((value) => value > 0).reduce((sum, value) => sum + value, 0);
  const liabilities = balances.filter((value) => value < 0).reduce((sum, value) => sum + value, 0);
  const savings = accounts
    .filter((account) => account.type === "savings")
    .reduce((sum, account) => sum + accountBalance(account, transactions), 0);
  const flow = monthlyFlow(transactions, 6);
  const filtered = tab === "all" ? accounts : accounts.filter((account) => account.type === tab);
  const transfers = transactions
    .filter((transaction) => transaction.type === "transfer")
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  return (
    <div>
      <PageHeader
        title="Accounts"
        description="Checking, savings, cards and wallets. Every balance stays in sync with your ledger."
        breadcrumbs={[{ label: "Accounts" }]}
        actions={
          <>
            <Button variant="soft" size="md" onClick={() => router.push("/accounts/transfers")} className="gap-1.5">
              <ArrowLeftRight className="h-4 w-4" /> Transfer
            </Button>
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="gap-1.5"
            >
              <Plus className="h-4 w-4" /> Add account
            </Button>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Net cash"
          value={<Balance value={total} />}
          hint="Across every account"
          icon={Wallet}
          spark={flow.map((item) => item.net)}
        />
        <StatCard
          label="Assets"
          value={<Balance value={assets} />}
          hint="Positive account balances"
          icon={TrendingUp}
        />
        <StatCard
          label="Liabilities"
          value={<Money value={liabilities} />}
          hint="Credit card balances owed"
          icon={CreditCard}
          accent="rgb(var(--sand))"
        />
        <StatCard
          label="Savings"
          value={<Balance value={savings} />}
          hint="High-yield savings"
          icon={PiggyBank}
          accent="rgb(var(--positive) / 0.2)"
        />
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Tabs
          items={[
            { value: "all", label: "All", count: accounts.length },
            { value: "checking", label: "Checking" },
            { value: "savings", label: "Savings" },
            { value: "credit", label: "Credit" },
            { value: "cash", label: "Cash" },
            { value: "investment", label: "Investment" },
          ]}
          value={tab}
          onValueChange={setTab}
          size="sm"
        />
        <p className="text-[10px] font-medium text-muted">
          {filtered.length} accounts shown
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No accounts in this category"
          description="Add an account or switch to another category."
          action={
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Add account
            </Button>
          }
          className="bg-surface"
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((account) => (
            <Card key={account.id} className="relative p-5 transition-shadow hover:shadow-float">
              <div className="absolute right-4 top-4 z-10">
                <Dropdown
                  label={`Actions for ${account.name}`}
                  trigger={<MoreHorizontal className="h-4 w-4" />}
                  triggerClassName="h-8 w-8 text-muted hover:bg-ink/5 hover:text-ink"
                  contentClassName="w-44"
                >
                  <DropdownItem
                    icon={Pencil}
                    onSelect={() => {
                      setEditing(account);
                      setFormOpen(true);
                    }}
                  >
                    Edit account
                  </DropdownItem>
                  <DropdownItem
                    icon={ArrowLeftRight}
                    onSelect={() => router.push("/accounts/transfers")}
                  >
                    Transfer money
                  </DropdownItem>
                  <DropdownSeparator />
                  <DropdownItem
                    icon={Trash2}
                    destructive
                    onSelect={() => setDeleteTarget(account)}
                  >
                    Delete account
                  </DropdownItem>
                </Dropdown>
              </div>

              <Link href={`/accounts/detail?id=${account.id}`} className="group block">
                <AccountIcon type={account.type} color={account.color} size="lg" />
                <div className="mt-4 pr-8">
                  <p className="text-[10px] font-semibold text-muted">
                    {account.institution} · ••{account.last4}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-extrabold text-ink">{account.name}</p>
                </div>
                <p className="mt-3 text-[26px] font-extrabold leading-none tracking-tightest text-ink">
                  <Balance value={accountBalance(account, transactions)} />
                </p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <Badge variant="neutral">{ACCOUNT_TYPE_LABEL[account.type]}</Badge>
                  <span className="flex items-center gap-1 text-[9px] font-bold text-muted transition group-hover:text-ink">
                    View account <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            </Card>
          ))}

          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="flex min-h-[196px] flex-col items-center justify-center gap-2 rounded-card border border-dashed border-ink/15 bg-surface/50 text-muted transition hover:border-accent-strong/50 hover:bg-accent/[0.04] hover:text-ink"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/[0.04]">
              <Plus className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-bold">Add another account</span>
            <span className="text-[9px]">Bank, card, cash or investment</span>
          </button>
        </div>
      )}

      <SectionCard
        className="mt-4"
        title="Recent transfers"
        subtitle="Money moved between your own accounts"
        action={
          <Link
            href="/accounts/transfers"
            className="flex items-center gap-1 text-[10px] font-bold text-muted transition hover:text-ink"
          >
            New transfer <ArrowUpRight className="h-3 w-3" />
          </Link>
        }
      >
        {transfers.length === 0 ? (
          <EmptyState
            icon={ArrowLeftRight}
            title="No transfers yet"
            description="Move money between accounts and it will appear here."
            compact
          />
        ) : (
          <div className="divide-y divide-ink/[0.05]">
            {transfers.map((transfer) => {
              const from = accounts.find((account) => account.id === transfer.accountId);
              const to = accounts.find((account) => account.id === transfer.toAccountId);
              return (
                <div key={transfer.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/20 text-accent-strong dark:text-accent">
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-bold text-ink">
                      {from?.name ?? "Account"} → {to?.name ?? "Account"}
                    </p>
                    <p className="text-[9px] text-muted">{formatDate(transfer.date)} · {transfer.status}</p>
                  </div>
                  <Money value={transfer.amount} className="text-[11px] font-extrabold text-ink" />
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      <Drawer
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit account" : "Add account"}
        description={
          editing
            ? "Update account details. Balances recalculate from your ledger."
            : "Track a bank account, card, wallet or investment cash account."
        }
      >
        <AccountForm
          key={editing?.id ?? "new"}
          account={editing}
          onSaved={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onCancel={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name ?? "account"}?`}
        description="The account and every transaction attached to it will be removed. Bills linked to it move to another account."
        confirmLabel="Delete account"
        onConfirm={() => {
          if (!deleteTarget) return;
          const removed = deleteAccount(deleteTarget.id);
          if (removed) {
            toast.success("Account deleted", "Its transactions were removed too.");
          } else {
            toast.error("Can't delete the last account", "Keep at least one account in your workspace.");
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
