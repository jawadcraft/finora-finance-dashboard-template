"use client";

import { useSearchParams } from "next/navigation";
import { InvestmentDetailPage } from "./investment-detail-page";

export function InvestmentDetailRoute() {
  const searchParams = useSearchParams();
  return <InvestmentDetailPage holdingId={searchParams.get("id") ?? ""} />;
}
