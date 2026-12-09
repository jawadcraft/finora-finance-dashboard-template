import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/features/auth/auth-forms";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Recover access to your Finora workspace.",
};

export default function Page() {
  return <ForgotPasswordForm />;
}
