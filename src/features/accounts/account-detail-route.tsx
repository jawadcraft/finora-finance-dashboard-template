"use client";

import { useSearchParams } from "next/navigation";
import { AccountDetailPage } from "./account-detail-page";

export function AccountDetailRoute() {
  const searchParams = useSearchParams();
  return <AccountDetailPage accountId={searchParams.get("id") ?? ""} />;
}
