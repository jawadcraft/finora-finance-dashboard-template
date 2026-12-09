import { Suspense } from "react";
import type { Metadata } from "next";
import { SavingsPage } from "@/features/savings/savings-page";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Savings & goals",
  description: "Savings goals, emergency fund tracking and contribution history.",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SavingsPage />
    </Suspense>
  );
}
