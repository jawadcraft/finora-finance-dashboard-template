import type { Metadata } from "next";
import { ActivityPage } from "@/features/activity/activity-page";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Activity",
  description: "A complete local history of changes, payments and contributions.",
};

export default function Page() {
  return <ActivityPage />;
}
