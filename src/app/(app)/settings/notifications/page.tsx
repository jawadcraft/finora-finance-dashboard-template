import type { Metadata } from "next";
import { NotificationSettingsPage } from "@/features/settings/notification-settings-page";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Notification settings",
  description: "Control alert types, channels, digest frequency and quiet hours.",
};

export default function Page() {
  return <NotificationSettingsPage />;
}
