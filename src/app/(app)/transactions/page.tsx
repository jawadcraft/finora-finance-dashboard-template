import { Suspense } from "react";
import type { Metadata } from "next";
import { TransactionsPage } from "@/features/transactions/transactions-page";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Transactions",
  description: "Search, filter, categorize, import and export every transaction in your ledger.",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TransactionsPage />
    </Suspense>
  );
}
