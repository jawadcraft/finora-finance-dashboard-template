import type { Metadata } from "next";
import { BudgetsPage } from "@/features/budgets/budgets-page";

export const metadata: Metadata = {
  title: "Budgets",
  description: "Category budgets, spending limits and live progress across monthly and yearly plans.",
};

export default function Page() {
  return <BudgetsPage />;
}
