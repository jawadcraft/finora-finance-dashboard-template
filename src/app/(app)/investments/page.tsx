import type { Metadata } from "next";
import { InvestmentsPage } from "@/features/investments/investments-page";

export const metadata: Metadata = {
  title: "Investments",
  description: "Portfolio holdings, allocation, performance and watchlist with sample market data.",
};

export default function Page() {
  return <InvestmentsPage />;
}
