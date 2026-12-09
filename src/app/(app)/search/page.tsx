import { Suspense } from "react";
import type { Metadata } from "next";
import { SearchPage } from "@/features/search/search-page";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Search",
  description: "Search pages, accounts, transactions, goals, bills and holdings.",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SearchPage />
    </Suspense>
  );
}
