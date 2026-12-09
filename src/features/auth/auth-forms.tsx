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
      <h1 className="mt-2 font-display text-[32px] font-semibold leading-tight tracking-[-0.025em] text-ink">
        {title} <span className="text-accent-strong dark:text-accent">{accent}</span>
      </h1>
      <p className="mt-1.5 text-xs leading-5 text-muted">{description}</p>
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
        className="mt-5 space-y-3.5 rounded-card border border-ink/[0.07] bg-surface p-5 shadow-card"
      >
        <Field label="Email" htmlFor="login-email" error={form.formState.errors.email?.message}>
          <Input id="login-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register("email")} />
        </Field>
        <Field label="Password" htmlFor="login-password" error={form.formState.errors.password?.message}>
          <Input id="login-password" type="password" placeholder="••••••••" autoComplete="current-password" {...form.register("password")} />
        </Field>
        <div className="flex items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-1.5 text-[10px] font-medium text-muted">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 rounded border-ink/20 accent-accent-strong"
              {...form.register("remember")}
            />
            Remember me
          </label>
          <Link href="/forgot-password" className="text-[10px] font-bold text-accent-strong hover:underline dark:text-accent">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" className="w-full gap-1.5">
          Sign in <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-3 rounded-2xl border border-dashed border-ink/15 bg-surface-2/60 p-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 text-[9px] font-bold text-ink">
              <Sparkles className="h-3 w-3 text-accent-strong dark:text-accent" /> Demo credentials
            </p>
            <p className="mt-0.5 text-[8px] text-muted">maya@finora.demo · finora-demo</p>
          </div>
          <button
            type="button"
            onClick={() => {
              form.setValue("email", "maya@finora.demo");
              form.setValue("password", "finora-demo");
            }}
            className="rounded-full bg-ink px-2.5 py-1.5 text-[8px] font-bold text-bg transition hover:opacity-90"
          >
            Fill
          </button>
        </div>
      </div>

      <p className="mt-4 text-center text-[10px] text-muted">
        New to Finora?{" "}
        <Link href="/signup" className="font-bold text-ink hover:underline">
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
        className="mt-5 space-y-3.5 rounded-card border border-ink/[0.07] bg-surface p-5 shadow-card"
      >
        <Field label="Full name" htmlFor="signup-name" error={form.formState.errors.name?.message}>
          <Input id="signup-name" placeholder="Maya Ellison" autoComplete="name" {...form.register("name")} />
        </Field>
        <Field label="Email" htmlFor="signup-email" error={form.formState.errors.email?.message}>
          <Input id="signup-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register("email")} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Password" htmlFor="signup-password" error={form.formState.errors.password?.message}>
            <Input id="signup-password" type="password" placeholder="••••••••" autoComplete="new-password" {...form.register("password")} />
          </Field>
          <Field label="Confirm" htmlFor="signup-confirm" error={form.formState.errors.confirm?.message}>
            <Input id="signup-confirm" type="password" placeholder="••••••••" autoComplete="new-password" {...form.register("confirm")} />
          </Field>
        </div>
        <div>
          <label className="flex cursor-pointer items-start gap-2 text-[9px] leading-4 text-muted">
            <input
              type="checkbox"
              className="mt-0.5 h-3.5 w-3.5 rounded border-ink/20 accent-accent-strong"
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
        <Button type="submit" className="w-full gap-1.5">
          Create account <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <p className="mt-4 text-center text-[10px] text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-ink hover:underline">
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
        <div className="mt-5 rounded-card border border-ink/[0.07] bg-surface p-6 text-center shadow-card">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-positive/15 text-positive">
            <CheckCircle2 className="h-6 w-6" />
          </span>
          <p className="mt-4 text-sm font-extrabold text-ink">We sent a link to</p>
          <p className="mt-1 break-all text-xs font-semibold text-muted">{sent}</p>
          <p className="mt-2 text-[9px] leading-4 text-muted">
            Demo only: no email is actually sent and no password is changed.
          </p>
          <Button className="mt-4 w-full" size="sm" onClick={() => router.push("/login")}>
            Back to sign in
          </Button>
          <button
            type="button"
            onClick={() => setSent("")}
            className="mt-3 text-[9px] font-bold text-muted hover:text-ink"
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
        className="mt-5 space-y-3.5 rounded-card border border-ink/[0.07] bg-surface p-5 shadow-card"
      >
        <Field label="Email" htmlFor="forgot-email" error={form.formState.errors.email?.message}>
          <Input id="forgot-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register("email")} />
        </Field>
        <Button type="submit" className="w-full gap-1.5">
          Send reset link <ArrowRight className="h-4 w-4" />
        </Button>
        <p className="text-center text-[8px] leading-4 text-muted">
          Demo form · no email is sent and no credentials leave this browser.
        </p>
      </form>
      <p className="mt-4 text-center text-[10px] text-muted">
        Remembered it?{" "}
        <Link href="/login" className="font-bold text-ink hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
