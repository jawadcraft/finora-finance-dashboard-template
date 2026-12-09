import { Suspense } from "react";
import type { Metadata } from "next";
import { BillsPage } from "@/features/bills/bills-page";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Bills & subscriptions",
  description: "Upcoming bills, subscriptions, payment reminders and a due-date calendar.",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BillsPage />
    </Suspense>
  );
}
