import type { Metadata } from "next";
import { PreferencesPage } from "@/features/preferences/preferences-page";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Preferences",
  description: "Appearance, regional formats, privacy and dashboard preferences.",
};

export default function Page() {
  return <PreferencesPage />;
}
