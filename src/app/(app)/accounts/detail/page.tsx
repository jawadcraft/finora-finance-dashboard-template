import { Suspense } from "react";
import type { Metadata } from "next";
import { AccountDetailRoute } from "@/features/accounts/account-detail-route";
import { PageSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Account details",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AccountDetailRoute />
    </Suspense>
  );
}
