import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/auth-forms";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Finora finance workspace.",
};

export default function Page() {
  return <LoginForm />;
}
