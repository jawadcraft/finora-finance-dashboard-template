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
          <Button variant="soft" size="md" onClick={() => router.push("/accounts")} className="fin-gap-1-5">
            <ArrowLeft className="fin-h-4 fin-w-4" /> Back to accounts
          </Button>
        }
      />

      <div className="fin-mb-4 fin-grid fin-grid-cols-1 fin-gap-3 fin-sm-grid-cols-2 fin-xl-grid-cols-4">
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

      <div className="fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <SectionCard
          className="fin-xl-col-span-5"
          title="New transfer"
          subtitle="Choose two accounts and an amount"
        >
          <TransferForm />
        </SectionCard>

        <div className="fin-space-y-4 fin-xl-col-span-7">
          <SectionCard title="Your accounts" subtitle="Current balance for each account">
            {accounts.length === 0 ? (
              <EmptyState icon={Wallet} title="No accounts" description="Add an account first." compact />
            ) : (
              <div className="fin-space-y-1">
                {accounts.map((account) => (
                  <Link
                    key={account.id}
                    href={`/accounts/detail?id=${account.id}`}
                    className="fin-flex fin-items-center fin-gap-2-5 fin-rounded-2xl fin-px-1-5 fin-py-2-5 fin-transition fin-hover-bg-ink-0-03"
                  >
                    <AccountIcon type={account.type} color={account.color} size="sm" />
                    <div className="fin-min-w-0 fin-flex-1">
                      <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">{account.name}</p>
                      <p className="fin-text-9px fin-text-muted">
                        {account.institution} · ••{account.last4}
                      </p>
                    </div>
                    <Balance
                      value={accountBalance(account, transactions)}
                      className="fin-text-11px fin-font-extrabold fin-text-ink"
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
              <Link href="/transactions?type=transfer" className="fin-text-10px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink">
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
              <div className="fin-max-h-340px fin-divide-y fin-divide-ink-0-05 fin-overflow-y-auto fin-pr-1">
                {transfers.map((transfer) => {
                  const from = accounts.find((account) => account.id === transfer.accountId);
                  const to = accounts.find((account) => account.id === transfer.toAccountId);
                  return (
                    <div key={transfer.id} className="fin-flex fin-items-center fin-gap-3 fin-py-3">
                      <span className="fin-flex fin-h-9 fin-w-9 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl fin-bg-accent-20 fin-text-accent-strong fin-dark-text-accent">
                        <ArrowLeftRight className="fin-h-3-5 fin-w-3-5" />
                      </span>
                      <div className="fin-min-w-0 fin-flex-1">
                        <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">
                          {from?.name ?? "Account"} → {to?.name ?? "Account"}
                        </p>
                        <p className="fin-text-9px fin-text-muted">{formatDate(transfer.date)}</p>
                      </div>
                      <div className="fin-text-right">
                        <Money value={transfer.amount} className="fin-block fin-text-11px fin-font-extrabold fin-text-ink" />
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
