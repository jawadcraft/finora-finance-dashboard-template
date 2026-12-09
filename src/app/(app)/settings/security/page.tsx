import type { Metadata } from "next";
import { SecurityPage } from "@/features/security/security-page";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Security",
  description: "Password, two-factor authentication and active session management.",
};

export default function Page() {
  return <SecurityPage />;
}
