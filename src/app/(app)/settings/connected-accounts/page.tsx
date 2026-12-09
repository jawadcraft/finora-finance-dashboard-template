import type { Metadata } from "next";
import { ConnectedAccountsPage } from "@/features/settings/connected-accounts-page";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Connected accounts",
  description: "Manage the demo institutions linked to your Finora workspace.",
};

export default function Page() {
  return <ConnectedAccountsPage />;
}
