"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  endOfMonth,
  format,
  parseISO,
  startOfMonth,
  subMonths,
} from "date-fns";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  MoreHorizontal,
  Pencil,
  Trash2,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/finance/stat-card";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Drawer } from "@/components/ui/drawer";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { AccountIcon, CategoryIcon } from "@/components/finance/icons";
import { Balance, Money } from "@/components/finance/money";
import { ChartTooltip } from "@/components/finance/chart-tooltip";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import {
  accountBalance,
  accountTransactions,
  monthRange,
  transactionAmountForAccount,
} from "@/lib/selectors";
import { ACCOUNT_TYPE_LABEL } from "@/lib/categories";
import { sum } from "@/lib/utils";
import type { Transaction } from "@/lib/types";
import { AccountForm } from "./account-form";

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="fin-flex fin-items-center fin-justify-between fin-gap-3 fin-border-b fin-border-ink-0-06 fin-py-2-5 fin-last-border-0">
      <span className="fin-text-10px fin-font-semibold fin-uppercase fin-tracking-0-08em fin-text-muted">{label}</span>
      <span className="fin-text-right fin-text-11px fin-font-semibold fin-text-ink">{children}</span>
    </div>
  );
}

export function AccountDetailPage({ accountId }: { accountId: string }) {
  const router = useRouter();
  const accounts = useFinanceStore((state) => state.accounts);
  const transactions = useFinanceStore((state) => state.transactions);
  const deleteAccount = useFinanceStore((state) => state.deleteAccount);
  const formatDate = useDateFormatter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const account = accounts.find((item) => item.id === accountId);
  const accountTxs = useMemo(
    () => (account ? accountTransactions(transactions, account.id) : []),
    [account, transactions],
  );

  if (!account) {
    return (
      <div>
        <PageHeader title="Account not found" breadcrumbs={[{ label: "Accounts", href: "/accounts" }, { label: "Not found" }]} />
        <EmptyState
          icon={Wallet}
          title="This account doesn't exist"
          description="It may have been deleted. Head back to your accounts overview."
          action={
            <Button size="sm" onClick={() => router.push("/accounts")}>
              Back to accounts
            </Button>
          }
          className="fin-bg-surface"
        />
      </div>
    );
  }

  const balance = accountBalance(account, transactions);
  const range = monthRange(new Date());
  const monthTxs = accountTxs.filter((transaction) => {
    const date = parseISO(transaction.date);
    return date >= range.start && date <= range.end;
  });
  const effects = monthTxs.map((transaction) => transactionAmountForAccount(transaction, account.id));
  const inflow = sum(effects.filter((value) => value > 0));
  const outflow = Math.abs(sum(effects.filter((value) => value < 0)));

  const series = Array.from({ length: 6 }, (_, index) => {
    const month = subMonths(startOfMonth(new Date()), 5 - index);
    const cutoff = endOfMonth(month);
    const value = accountTxs
      .filter((transaction) => parseISO(transaction.date) <= cutoff)
      .reduce(
        (total, transaction) => total + transactionAmountForAccount(transaction, account.id),
        account.openingBalance,
      );
    return { label: format(month, "MMM"), value };
  });

  const columns: DataTableColumn<Transaction>[] = [
    {
      id: "date",
      header: "Date",
      sortValue: (transaction) => new Date(transaction.date).getTime(),
      cell: (transaction) => (
        <span className="fin-whitespace-nowrap fin-text-10px fin-font-semibold fin-text-muted">
          {formatDate(transaction.date)}
        </span>
      ),
    },
    {
      id: "description",
      header: "Transaction",
      sortValue: (transaction) => transaction.description.toLowerCase(),
      cell: (transaction) => (
        <div className="fin-flex fin-min-w-0 fin-items-center fin-gap-2-5">
          <CategoryIcon category={transaction.category} size="sm" />
          <div className="fin-min-w-0">
            <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">{transaction.description}</p>
            <p className="fin-truncate fin-text-9px fin-text-muted">{transaction.category}</p>
          </div>
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      sortValue: (transaction) => transaction.status,
      cell: (transaction) => (
        <Badge variant={transaction.status === "cleared" ? "positive" : "warning"} dot>
          {transaction.status}
        </Badge>
      ),
      headerClassName: "fin-hidden fin-sm-table-cell",
      className: "fin-hidden fin-sm-table-cell",
    },
    {
      id: "amount",
      header: "Amount",
      align: "right",
      sortValue: (transaction) => transaction.amount,
      cell: (transaction) => {
        const amount = transactionAmountForAccount(transaction, account.id);
        return (
          <Money
            value={amount}
            signed={amount > 0}
            className={
              amount > 0
                ? "fin-text-11px fin-font-extrabold fin-text-positive"
                : "fin-text-11px fin-font-extrabold fin-text-ink"
            }
          />
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title={
          <span className="fin-flex fin-items-center fin-gap-3">
            <AccountIcon type={account.type} color={account.color} size="md" />
            {account.name}
          </span>
        }
        description={`${account.institution} · ${ACCOUNT_TYPE_LABEL[account.type]} ending ${account.last4}`}
        breadcrumbs={[{ label: "Accounts", href: "/accounts" }, { label: account.name }]}
        actions={
          <>
            <Button
              variant="soft"
              size="md"
              onClick={() => router.push("/accounts/transfers")}
              className="fin-gap-1-5"
            >
              <ArrowLeftRight className="fin-h-4 fin-w-4" /> Transfer
            </Button>
            <Button size="md" onClick={() => setEditOpen(true)} className="fin-gap-1-5">
              <Pencil className="fin-h-4 fin-w-4" /> Edit account
            </Button>
            <Dropdown
              label="Account options"
              trigger={<MoreHorizontal className="fin-h-4 fin-w-4" />}
              triggerClassName="fin-h-11 fin-w-11 fin-rounded-full fin-border fin-border-ink-15 fin-text-muted fin-hover-bg-ink-0-03 fin-hover-text-ink"
              contentClassName="fin-w-44"
            >
              <DropdownItem icon={Pencil} onSelect={() => setEditOpen(true)}>
                Edit account
              </DropdownItem>
              <DropdownItem icon={ArrowLeftRight} onSelect={() => router.push("/accounts/transfers")}>
                Transfer money
              </DropdownItem>
              <DropdownSeparator />
              <DropdownItem icon={Trash2} destructive onSelect={() => setDeleteOpen(true)}>
                Delete account
              </DropdownItem>
            </Dropdown>
          </>
        }
      />

      <div className="fin-mb-4 fin-grid fin-grid-cols-1 fin-gap-3 fin-sm-grid-cols-2 fin-xl-grid-cols-4">
        <StatCard label="Current balance" value={<Balance value={balance} />} hint="Opening balance + ledger" icon={Wallet} />
        <StatCard label="Money in" value={<Money value={inflow} />} hint="This month" icon={ArrowDownLeft} accent="rgb(var(--positive) / 0.2)" />
        <StatCard label="Money out" value={<Money value={outflow} />} hint="This month" icon={ArrowUpRight} accent="rgb(var(--sand))" />
        <StatCard label="Transactions" value={accountTxs.length} hint={`${monthTxs.length} this month`} icon={ArrowLeftRight} />
      </div>

      <div className="fin-grid fin-gap-4 fin-xl-grid-cols-3">
        <SectionCard className="fin-xl-col-span-2" title="Balance history" subtitle="Where this account has been over the last six months">
          <div className="fin-h-240px">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart accessibilityLayer data={series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={`account-${account.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={account.color} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={account.color} stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgb(var(--ink) / 0.06)" strokeDasharray="3 4" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "rgb(var(--muted))", fontWeight: 600 }} dy={8} />
                <YAxis hide />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: "rgb(var(--ink) / 0.1)" }} />
                <Area
                  type="monotone"
                  dataKey="value"
                  name="Balance"
                  stroke={account.color}
                  strokeWidth={2.4}
                  fill={`url(#account-${account.id})`}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Account details" subtitle="Stored locally in this workspace">
          <div>
            <DetailRow label="Institution">{account.institution}</DetailRow>
            <DetailRow label="Type">{ACCOUNT_TYPE_LABEL[account.type]}</DetailRow>
            <DetailRow label="Last digits">{account.last4}</DetailRow>
            <DetailRow label="Opening balance">
              <Money value={account.openingBalance} />
            </DetailRow>
            <DetailRow label="Current balance">
              <Balance value={balance} />
            </DetailRow>
            <DetailRow label="Created">{formatDate(account.createdAt)}</DetailRow>
          </div>
          <div className="fin-mt-4 fin-rounded-2xl fin-bg-ink-0-03 fin-p-3 fin-text-10px fin-leading-5 fin-text-muted">
            Balances are derived from this opening balance plus all transactions. Delete or edit a
            transaction and this account updates automatically.
          </div>
        </SectionCard>
      </div>

      <SectionCard
        className="fin-mt-4"
        title="Account transactions"
        subtitle={`${accountTxs.length} movements in this account`}
        action={
          <Link
            href={`/transactions?q=${encodeURIComponent(account.name)}`}
            className="fin-flex fin-items-center fin-gap-1 fin-text-10px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink"
          >
            Open ledger <ArrowUpRight className="fin-h-3 fin-w-3" />
          </Link>
        }
      >
        <DataTable
          data={accountTxs}
          columns={columns}
          getRowId={(transaction) => transaction.id}
          initialSort={{ id: "date", direction: "desc" }}
          pageSize={8}
          onRowClick={(transaction) =>
            router.push(`/transactions?q=${encodeURIComponent(transaction.description)}`)
          }
          emptyTitle="No transactions yet"
          emptyDescription="Record a transaction to see it here and update the balance."
          emptyAction={
            <Button size="sm" onClick={() => router.push("/transactions?new=1")}>
              Add transaction
            </Button>
          }
          className="fin-border-0"
        />
      </SectionCard>

      <Drawer
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit account"
        description="Update details or adjust the opening balance."
      >
        <AccountForm
          key={account.id}
          account={account}
          onSaved={() => setEditOpen(false)}
          onCancel={() => setEditOpen(false)}
        />
      </Drawer>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${account.name}?`}
        description="The account and all of its transactions will be permanently removed. Bills linked to it move to another account."
        confirmLabel="Delete account"
        onConfirm={() => {
          const removed = deleteAccount(account.id);
          if (removed) {
            toast.success("Account deleted");
            router.push("/accounts");
          } else {
            toast.error("Can't delete the last account");
          }
        }}
      />
    </div>
  );
}
