import type { Metadata } from "next";
import { InsightsPage } from "@/features/insights/insights-page";

export const metadata: Metadata = {
  title: "Insights",
  description: "Explainable financial health score and observations from your local finance data.",
};

export default function Page() {
  return <InsightsPage />;
}
