import type { Metadata } from "next";
import { NotificationsPage } from "@/features/notifications/notifications-page";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Notifications",
  description: "Bills, budgets, goals and security updates in one notification center.",
};

export default function Page() {
  return <NotificationsPage />;
}
