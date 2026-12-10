"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { toast } from "@/store/ui-store";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Use at least 6 characters."),
  remember: z.boolean().optional(),
});

type LoginValues = z.infer<typeof loginSchema>;

function AuthHeading({
  eyebrow,
  title,
  accent,
  description,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
}) {
  return (
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="auth-heading">
        {title} <span className="auth-heading-accent">{accent}</span>
      </h1>
      <p className="auth-heading-text">{description}</p>
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  const onSubmit = () => {
    toast.success("Welcome back", "You're signed into the demo workspace.");
    router.push("/");
  };

  return (
    <div>
      <AuthHeading
        eyebrow="Welcome back"
        title="Sign in to"
        accent="Finora"
        description="Your money, goals and reports are right where you left them."
      />

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="auth-card"
      >
        <Field label="Email" htmlFor="login-email" error={form.formState.errors.email?.message}>
          <Input id="login-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register("email")} />
        </Field>
        <Field label="Password" htmlFor="login-password" error={form.formState.errors.password?.message}>
          <Input id="login-password" type="password" placeholder="••••••••" autoComplete="current-password" {...form.register("password")} />
        </Field>
        <div className="auth-form-row">
          <label className="auth-remember">
            <input
              type="checkbox"
              className="auth-checkbox"
              {...form.register("remember")}
            />
            Remember me
          </label>
          <Link href="/forgot-password" className="auth-inline-link">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" className="btn-block btn-tight">
          Sign in <ArrowRight className="icon-md" />
        </Button>
      </form>

      <div className="auth-demo-box">
        <div className="auth-demo-row">
          <div>
            <p className="auth-demo-title">
              <Sparkles className="auth-demo-icon" /> Demo credentials
            </p>
            <p className="auth-demo-hint">maya@finora.demo · finora-demo</p>
          </div>
          <button
            type="button"
            onClick={() => {
              form.setValue("email", "maya@finora.demo");
              form.setValue("password", "finora-demo");
            }}
            className="auth-demo-fill"
          >
            Fill
          </button>
        </div>
      </div>

      <p className="auth-footer-note">
        New to Finora?{" "}
        <Link href="/signup" className="auth-footer-link">
          Create an account
        </Link>
      </p>
    </div>
  );
}

const signupSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name."),
    email: z.string().trim().email("Enter a valid email address."),
    password: z.string().min(8, "Use at least 8 characters."),
    confirm: z.string().min(1, "Confirm your password."),
    terms: z.boolean().refine((value) => value, "Accept the terms to continue."),
  })
  .refine((values) => values.password === values.confirm, {
    path: ["confirm"],
    message: "Passwords do not match.",
  });

type SignupValues = z.infer<typeof signupSchema>;

export function SignupForm() {
  const router = useRouter();
  const form = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "", confirm: "", terms: false },
  });

  const onSubmit = () => {
    toast.success("Workspace ready", "Your demo Finora account was created locally.");
    router.push("/");
  };

  return (
    <div>
      <AuthHeading
        eyebrow="Get started"
        title="Create your"
        accent="Finora"
        description="A calm home for accounts, budgets, goals and reports."
      />
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="auth-card"
      >
        <Field label="Full name" htmlFor="signup-name" error={form.formState.errors.name?.message}>
          <Input id="signup-name" placeholder="Maya Ellison" autoComplete="name" {...form.register("name")} />
        </Field>
        <Field label="Email" htmlFor="signup-email" error={form.formState.errors.email?.message}>
          <Input id="signup-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register("email")} />
        </Field>
        <div className="form-grid-2-responsive">
          <Field label="Password" htmlFor="signup-password" error={form.formState.errors.password?.message}>
            <Input id="signup-password" type="password" placeholder="••••••••" autoComplete="new-password" {...form.register("password")} />
          </Field>
          <Field label="Confirm" htmlFor="signup-confirm" error={form.formState.errors.confirm?.message}>
            <Input id="signup-confirm" type="password" placeholder="••••••••" autoComplete="new-password" {...form.register("confirm")} />
          </Field>
        </div>
        <div>
          <label className="auth-terms">
            <input
              type="checkbox"
              className="auth-terms-checkbox"
              {...form.register("terms")}
            />
            <span>
              I agree to the demo terms and understand this workspace stores data locally in my
              browser.
            </span>
          </label>
          {form.formState.errors.terms ? (
            <p className="field-error">{form.formState.errors.terms.message}</p>
          ) : null}
        </div>
        <Button type="submit" className="btn-block btn-tight">
          Create account <ArrowRight className="icon-md" />
        </Button>
      </form>

      <p className="auth-footer-note">
        Already have an account?{" "}
        <Link href="/login" className="auth-footer-link">
          Sign in
        </Link>
      </p>
    </div>
  );
}

const forgotSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

type ForgotValues = z.infer<typeof forgotSchema>;

export function ForgotPasswordForm() {
  const router = useRouter();
  const [sent, setSent] = useState("");
  const form = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  if (sent) {
    return (
      <div>
        <AuthHeading
          eyebrow="Check your inbox"
          title="Reset link"
          accent="sent"
          description="If this were a real deployment, a password reset email would arrive shortly."
        />
        <div className="auth-success-card">
          <span className="auth-success-icon">
            <CheckCircle2 className="icon-xl" />
          </span>
          <p className="auth-success-title">We sent a link to</p>
          <p className="auth-success-email">{sent}</p>
          <p className="auth-success-text">
            Demo only: no email is actually sent and no password is changed.
          </p>
          <Button className="auth-success-action" size="sm" onClick={() => router.push("/login")}>
            Back to sign in
          </Button>
          <button
            type="button"
            onClick={() => setSent("")}
            className="auth-success-reset"
          >
            Use a different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AuthHeading
        eyebrow="Account recovery"
        title="Forgot your"
        accent="password?"
        description="Enter your email and we'll show you the next step."
      />
      <form
        onSubmit={form.handleSubmit((values) => setSent(values.email))}
        className="auth-card"
      >
        <Field label="Email" htmlFor="forgot-email" error={form.formState.errors.email?.message}>
          <Input id="forgot-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register("email")} />
        </Field>
        <Button type="submit" className="btn-block btn-tight">
          Send reset link <ArrowRight className="icon-md" />
        </Button>
        <p className="auth-form-note">
          Demo form · no email is sent and no credentials leave this browser.
        </p>
      </form>
      <p className="auth-footer-note">
        Remembered it?{" "}
        <Link href="/login" className="auth-footer-link">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
