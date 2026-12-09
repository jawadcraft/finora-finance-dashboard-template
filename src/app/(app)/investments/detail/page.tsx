import { Suspense } from "react";
import type { Metadata } from "next";
import { InvestmentDetailRoute } from "@/features/investments/investment-detail-route";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Asset details",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <InvestmentDetailRoute />
    </Suspense>
  );
}
