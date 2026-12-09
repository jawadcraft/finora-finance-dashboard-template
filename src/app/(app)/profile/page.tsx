import type { Metadata } from "next";
import { ProfilePage } from "@/features/profile/profile-page";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Profile",
  description: "Your Finora identity and personal details.",
};

export default function Page() {
  return <ProfilePage />;
}
