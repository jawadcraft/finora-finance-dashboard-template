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
            <Button variant="soft" size="md" onClick={() => router.push("/accounts/transfers")} className="btn-tight">
              <ArrowLeftRight className="icon-md" /> Transfer
            </Button>
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="btn-tight"
            >
              <Plus className="icon-md" /> Add account
            </Button>
          </>
        }
      />

      <div className="stat-grid">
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

      <div className="filter-bar">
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
        <p className="filter-count">{filtered.length} accounts shown</p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No accounts in this category"
          description="Add an account or switch to another category."
          action={
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus className="icon-sm" /> Add account
            </Button>
          }
          className="empty-state-card"
        />
      ) : (
        <div className="accounts-grid">
          {filtered.map((account) => (
            <Card key={account.id} className="account-card">
              <div className="account-card-menu">
                <Dropdown
                  label={`Actions for ${account.name}`}
                  trigger={<MoreHorizontal className="icon-md" />}
                  triggerClassName="widget-menu-trigger"
                  contentClassName="dropdown-panel-narrow"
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

              <Link href={`/accounts/detail?id=${account.id}`} className="group account-card-link">
                <AccountIcon type={account.type} color={account.color} size="lg" />
                <div className="account-card-copy">
                  <p className="account-card-institution">
                    {account.institution} · ••{account.last4}
                  </p>
                  <p className="account-card-name">{account.name}</p>
                </div>
                <p className="account-card-balance">
                  <Balance value={accountBalance(account, transactions)} />
                </p>
                <div className="account-card-foot">
                  <Badge variant="neutral">{ACCOUNT_TYPE_LABEL[account.type]}</Badge>
                  <span className="account-card-view">
                    View account <ArrowUpRight className="icon-xs" />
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
            className="account-add-card"
          >
            <span className="account-add-icon">
              <Plus className="icon-md" />
            </span>
            <span className="account-add-title">Add another account</span>
            <span className="account-add-hint">Bank, card, cash or investment</span>
          </button>
        </div>
      )}

      <SectionCard
        className="section-card-spaced"
        title="Recent transfers"
        subtitle="Money moved between your own accounts"
        action={
          <Link href="/accounts/transfers" className="section-link">
            New transfer <ArrowUpRight className="icon-xs" />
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
          <div className="divided-list">
            {transfers.map((transfer) => {
              const from = accounts.find((account) => account.id === transfer.accountId);
              const to = accounts.find((account) => account.id === transfer.toAccountId);
              return (
                <div key={transfer.id} className="transfer-row">
                  <span className="transfer-row-icon">
                    <ArrowLeftRight />
                  </span>
                  <div className="transfer-row-copy">
                    <p className="transfer-row-title">
                      {from?.name ?? "Account"} → {to?.name ?? "Account"}
                    </p>
                    <p className="transfer-row-meta">{formatDate(transfer.date)} · {transfer.status}</p>
                  </div>
                  <Money value={transfer.amount} className="transfer-row-money" />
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
