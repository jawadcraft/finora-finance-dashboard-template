import type { Metadata } from "next";
import { SignupForm } from "@/features/auth/auth-forms";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a local-first Finora finance workspace.",
};

export default function Page() {
  return <SignupForm />;
}
