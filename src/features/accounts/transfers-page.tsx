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
          <Button variant="soft" size="md" onClick={() => router.push("/accounts")} className="btn-tight">
            <ArrowLeft className="icon-md" /> Back to accounts
          </Button>
        }
      />

      <div className="stat-grid">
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

      <div className="transfers-grid">
        <SectionCard
          className="transfers-form-card"
          title="New transfer"
          subtitle="Choose two accounts and an amount"
        >
          <TransferForm />
        </SectionCard>

        <div className="transfers-column">
          <SectionCard title="Your accounts" subtitle="Current balance for each account">
            {accounts.length === 0 ? (
              <EmptyState icon={Wallet} title="No accounts" description="Add an account first." compact />
            ) : (
              <div className="account-picker-list">
                {accounts.map((account) => (
                  <Link
                    key={account.id}
                    href={`/accounts/detail?id=${account.id}`}
                    className="account-picker-row"
                  >
                    <AccountIcon type={account.type} color={account.color} size="sm" />
                    <div className="account-picker-copy">
                      <p className="account-picker-name">{account.name}</p>
                      <p className="account-picker-meta">
                        {account.institution} · ••{account.last4}
                      </p>
                    </div>
                    <Balance
                      value={accountBalance(account, transactions)}
                      className="account-picker-balance"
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
              <Link href="/transactions?type=transfer" className="section-link-plain">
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
              <div className="scroll-list">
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
                        <p className="transfer-row-meta">{formatDate(transfer.date)}</p>
                      </div>
                      <div className="transfer-row-amount">
                        <Money value={transfer.amount} className="transfer-row-money" />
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
