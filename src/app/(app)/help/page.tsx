import type { Metadata } from "next";
import { HelpPage } from "@/features/help/help-page";

export const metadata: Metadata = {
  title: "Help & support",
  description: "Searchable help articles and a support form for the Finora finance workspace.",
};

export default function Page() {
  return <HelpPage />;
}
