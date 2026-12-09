import type { Metadata } from "next";
import { DashboardPage } from "@/features/dashboard/dashboard-page";

export const metadata: Metadata = {
  title: "Overview",
  description: "Your complete financial picture: balances, cash flow, budgets, goals and recent activity.",
};

export default function HomePage() {
  return <DashboardPage />;
}
