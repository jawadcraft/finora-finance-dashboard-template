import type { Metadata } from "next";
import { DashboardPage } from "@/features/dashboard/dashboard-page";

export const metadata: Metadata = {
  title: "Free Personal Finance Dashboard Template",
  description: "Finora is a free, open-source personal finance dashboard template built with Next.js: accounts, budgets, investments, savings goals, bills and analytics.",
};

export default function HomePage() {
  return <DashboardPage />;
}
