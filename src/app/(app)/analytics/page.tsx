import type { Metadata } from "next";
import { AnalyticsPage } from "@/features/analytics/analytics-page";

export const metadata: Metadata = {
  title: "Analytics",
  description: "Financial performance, cash flow, spending trends and net worth analytics with custom date ranges.",
};

export default function Page() {
  return <AnalyticsPage />;
}
