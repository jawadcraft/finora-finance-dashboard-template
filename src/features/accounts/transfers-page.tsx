"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowLeftRight, ArrowUpRight, TrendingUp, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { AccountIcon } from "@/components/finance/icons";
import { Balance, Money } from "@/components/finance/money";
import { StatCard } from "@/components/finance/stat-card";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useFinanceStore } from "@/store/finance-store";
import { accountBalance, monthRange } from "@/lib/selectors";
import { sum } from "@/lib/utils";
import { TransferForm } from "./transfer-form";

export function TransfersPage() {
  const router = useRouter();
  const accounts = useFinanceStore((state) => state.accounts);
  const transactions = useFinanceStore((state) => state.transactions);
  const formatDate = useDateFormatter();

  const transfers = transactions
    .filter((transaction) => transaction.type === "transfer")
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const range = monthRange(new Date());
  const thisMonth = transfers.filter((transfer) => {
    const date = new Date(transfer.date);
    return date >= range.start && date <= range.end;
  });
  const volume = sum(thisMonth.map((transfer) => transfer.amount));

  return (
    <div>
      <PageHeader
        title="Transfer money"
        description="Move money between your own accounts. Both balances update instantly."
        breadcrumbs={[{ label: "Accounts", href: "/accounts" }, { label: "Transfers" }]}
        actions={
          <Button variant="soft" size="md" onClick={() => router.push("/accounts")} className="gap-1.5">
            <ArrowLeft className="h-4 w-4" /> Back to accounts
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Transferred this month" value={<Money value={volume} />} hint={`${thisMonth.length} transfers`} icon={ArrowLeftRight} />
        <StatCard label="All transfers" value={transfers.length} hint="Across every account" icon={Wallet} />
        <StatCard
          label="Available accounts"
          value={accounts.length}
          hint="Including cards and cash"
          icon={ArrowUpRight}
          accent="rgb(var(--sand))"
        />
        <StatCard
          label="Average transfer"
          value={<Money value={thisMonth.length ? volume / thisMonth.length : 0} />}
          hint="This month"
          icon={TrendingUp}
          accent="rgb(var(--accent))"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <SectionCard
          className="xl:col-span-5"
          title="New transfer"
          subtitle="Choose two accounts and an amount"
        >
          <TransferForm />
        </SectionCard>

        <div className="space-y-4 xl:col-span-7">
          <SectionCard title="Your accounts" subtitle="Current balance for each account">
            {accounts.length === 0 ? (
              <EmptyState icon={Wallet} title="No accounts" description="Add an account first." compact />
            ) : (
              <div className="space-y-1">
                {accounts.map((account) => (
                  <Link
                    key={account.id}
                    href={`/accounts/detail?id=${account.id}`}
                    className="flex items-center gap-2.5 rounded-2xl px-1.5 py-2.5 transition hover:bg-ink/[0.03]"
                  >
                    <AccountIcon type={account.type} color={account.color} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold text-ink">{account.name}</p>
                      <p className="text-[9px] text-muted">
                        {account.institution} · ••{account.last4}
                      </p>
                    </div>
                    <Balance
                      value={accountBalance(account, transactions)}
                      className="text-[11px] font-extrabold text-ink"
                    />
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard
            title="Transfer history"
            subtitle="Every move between your accounts"
            action={
              <Link href="/transactions?type=transfer" className="text-[10px] font-bold text-muted transition hover:text-ink">
                Open ledger
              </Link>
            }
          >
            {transfers.length === 0 ? (
              <EmptyState
                icon={ArrowLeftRight}
                title="No transfers yet"
                description="Your first transfer will show up here."
                compact
              />
            ) : (
              <div className="max-h-[340px] divide-y divide-ink/[0.05] overflow-y-auto pr-1">
                {transfers.map((transfer) => {
                  const from = accounts.find((account) => account.id === transfer.accountId);
                  const to = accounts.find((account) => account.id === transfer.toAccountId);
                  return (
                    <div key={transfer.id} className="flex items-center gap-3 py-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/20 text-accent-strong dark:text-accent">
                        <ArrowLeftRight className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-bold text-ink">
                          {from?.name ?? "Account"} → {to?.name ?? "Account"}
                        </p>
                        <p className="text-[9px] text-muted">{formatDate(transfer.date)}</p>
                      </div>
                      <div className="text-right">
                        <Money value={transfer.amount} className="block text-[11px] font-extrabold text-ink" />
                        <Badge variant={transfer.status === "cleared" ? "positive" : "warning"}>
                          {transfer.status}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
