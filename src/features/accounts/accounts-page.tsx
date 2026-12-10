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
            <Button variant="soft" size="md" onClick={() => router.push("/accounts/transfers")} className="fin-gap-1-5">
              <ArrowLeftRight className="fin-h-4 fin-w-4" /> Transfer
            </Button>
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="fin-gap-1-5"
            >
              <Plus className="fin-h-4 fin-w-4" /> Add account
            </Button>
          </>
        }
      />

      <div className="fin-mb-4 fin-grid fin-grid-cols-1 fin-gap-3 fin-sm-grid-cols-2 fin-xl-grid-cols-4">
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

      <div className="fin-mb-4 fin-flex fin-flex-wrap fin-items-center fin-justify-between fin-gap-2">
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
        <p className="fin-text-10px fin-font-medium fin-text-muted">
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
              <Plus className="fin-h-3-5 fin-w-3-5" /> Add account
            </Button>
          }
          className="fin-bg-surface"
        />
      ) : (
        <div className="fin-grid fin-grid-cols-1 fin-gap-3 fin-md-grid-cols-2 fin-xl-grid-cols-3">
          {filtered.map((account) => (
            <Card key={account.id} className="fin-relative fin-p-5 fin-transition-shadow fin-hover-shadow-float">
              <div className="fin-absolute fin-right-4 fin-top-4 fin-z-10">
                <Dropdown
                  label={`Actions for ${account.name}`}
                  trigger={<MoreHorizontal className="fin-h-4 fin-w-4" />}
                  triggerClassName="fin-h-8 fin-w-8 fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink"
                  contentClassName="fin-w-44"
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

              <Link href={`/accounts/detail?id=${account.id}`} className="fin-group fin-block">
                <AccountIcon type={account.type} color={account.color} size="lg" />
                <div className="fin-mt-4 fin-pr-8">
                  <p className="fin-text-10px fin-font-semibold fin-text-muted">
                    {account.institution} · ••{account.last4}
                  </p>
                  <p className="fin-mt-0-5 fin-truncate fin-text-sm fin-font-extrabold fin-text-ink">{account.name}</p>
                </div>
                <p className="fin-mt-3 fin-text-26px fin-font-extrabold fin-leading-none fin-tracking-tightest fin-text-ink">
                  <Balance value={accountBalance(account, transactions)} />
                </p>
                <div className="fin-mt-3 fin-flex fin-items-center fin-justify-between fin-gap-2">
                  <Badge variant="neutral">{ACCOUNT_TYPE_LABEL[account.type]}</Badge>
                  <span className="fin-flex fin-items-center fin-gap-1 fin-text-9px fin-font-bold fin-text-muted fin-transition fin-group-hover-text-ink">
                    View account <ArrowUpRight className="fin-h-3 fin-w-3" />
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
            className="fin-flex fin-min-h-196px fin-flex-col fin-items-center fin-justify-center fin-gap-2 fin-rounded-card fin-border fin-border-dashed fin-border-ink-15 fin-bg-surface-50 fin-text-muted fin-transition fin-hover-border-accent-strong-50 fin-hover-bg-accent-0-04 fin-hover-text-ink"
          >
            <span className="fin-flex fin-h-10 fin-w-10 fin-items-center fin-justify-center fin-rounded-full fin-bg-ink-0-04">
              <Plus className="fin-h-4 fin-w-4" />
            </span>
            <span className="fin-text-11px fin-font-bold">Add another account</span>
            <span className="fin-text-9px">Bank, card, cash or investment</span>
          </button>
        </div>
      )}

      <SectionCard
        className="fin-mt-4"
        title="Recent transfers"
        subtitle="Money moved between your own accounts"
        action={
          <Link
            href="/accounts/transfers"
            className="fin-flex fin-items-center fin-gap-1 fin-text-10px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink"
          >
            New transfer <ArrowUpRight className="fin-h-3 fin-w-3" />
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
          <div className="fin-divide-y fin-divide-ink-0-05">
            {transfers.map((transfer) => {
              const from = accounts.find((account) => account.id === transfer.accountId);
              const to = accounts.find((account) => account.id === transfer.toAccountId);
              return (
                <div key={transfer.id} className="fin-flex fin-flex-wrap fin-items-center fin-gap-3 fin-py-3">
                  <span className="fin-flex fin-h-9 fin-w-9 fin-items-center fin-justify-center fin-rounded-xl fin-bg-accent-20 fin-text-accent-strong fin-dark-text-accent">
                    <ArrowLeftRight className="fin-h-3-5 fin-w-3-5" />
                  </span>
                  <div className="fin-min-w-0 fin-flex-1">
                    <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">
                      {from?.name ?? "Account"} → {to?.name ?? "Account"}
                    </p>
                    <p className="fin-text-9px fin-text-muted">{formatDate(transfer.date)} · {transfer.status}</p>
                  </div>
                  <Money value={transfer.amount} className="fin-text-11px fin-font-extrabold fin-text-ink" />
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
