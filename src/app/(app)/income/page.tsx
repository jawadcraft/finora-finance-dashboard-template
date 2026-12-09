import type { Metadata } from "next";
import { IncomePage } from "@/features/income/income-page";

export const metadata: Metadata = {
  title: "Income",
  description: "Income sources, recurring earnings, salary and freelance history with analytics.",
};

export default function Page() {
  return <IncomePage />;
}
