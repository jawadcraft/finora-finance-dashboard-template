import type { Metadata } from "next";
import { AccountsPage } from "@/features/accounts/accounts-page";

export const metadata: Metadata = {
  title: "Accounts",
  description: "All of your checking, savings, credit, cash and investment accounts in one place.",
};

export default function Page() {
  return <AccountsPage />;
}
