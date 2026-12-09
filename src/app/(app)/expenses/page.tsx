import type { Metadata } from "next";
import { ExpensesPage } from "@/features/expenses/expenses-page";

export const metadata: Metadata = {
  title: "Expenses",
  description: "Spending analysis, recurring expenses, merchant insights and exportable reports.",
};

export default function Page() {
  return <ExpensesPage />;
}
