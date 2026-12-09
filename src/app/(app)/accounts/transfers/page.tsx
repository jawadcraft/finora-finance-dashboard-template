import type { Metadata } from "next";
import { TransfersPage } from "@/features/accounts/transfers-page";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Transfers",
  description: "Move money between your accounts and keep every balance consistent.",
};

export default function Page() {
  return <TransfersPage />;
}
