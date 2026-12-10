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
      <p className="fin-eyebrow">{eyebrow}</p>
      <h1 className="fin-mt-2 fin-font-display fin-text-32px fin-font-semibold fin-leading-tight fin-tracking-0-025em fin-text-ink">
        {title} <span className="fin-text-accent-strong fin-dark-text-accent">{accent}</span>
      </h1>
      <p className="fin-mt-1-5 fin-text-xs fin-leading-5 fin-text-muted">{description}</p>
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
        className="fin-mt-5 fin-space-y-3-5 fin-rounded-card fin-border fin-border-ink-0-07 fin-bg-surface fin-p-5 fin-shadow-card"
      >
        <Field label="Email" htmlFor="login-email" error={form.formState.errors.email?.message}>
          <Input id="login-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register("email")} />
        </Field>
        <Field label="Password" htmlFor="login-password" error={form.formState.errors.password?.message}>
          <Input id="login-password" type="password" placeholder="••••••••" autoComplete="current-password" {...form.register("password")} />
        </Field>
        <div className="fin-flex fin-items-center fin-justify-between fin-gap-2">
          <label className="fin-flex fin-cursor-pointer fin-items-center fin-gap-1-5 fin-text-10px fin-font-medium fin-text-muted">
            <input
              type="checkbox"
              className="fin-h-3-5 fin-w-3-5 fin-rounded fin-border-ink-20 fin-accent-accent-strong"
              {...form.register("remember")}
            />
            Remember me
          </label>
          <Link href="/forgot-password" className="fin-text-10px fin-font-bold fin-text-accent-strong fin-hover-underline fin-dark-text-accent">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" className="fin-w-full fin-gap-1-5">
          Sign in <ArrowRight className="fin-h-4 fin-w-4" />
        </Button>
      </form>

      <div className="fin-mt-3 fin-rounded-2xl fin-border fin-border-dashed fin-border-ink-15 fin-bg-surface-2-60 fin-p-3">
        <div className="fin-flex fin-items-center fin-justify-between fin-gap-2">
          <div>
            <p className="fin-flex fin-items-center fin-gap-1-5 fin-text-9px fin-font-bold fin-text-ink">
              <Sparkles className="fin-h-3 fin-w-3 fin-text-accent-strong fin-dark-text-accent" /> Demo credentials
            </p>
            <p className="fin-mt-0-5 fin-text-8px fin-text-muted">maya@finora.demo · finora-demo</p>
          </div>
          <button
            type="button"
            onClick={() => {
              form.setValue("email", "maya@finora.demo");
              form.setValue("password", "finora-demo");
            }}
            className="fin-rounded-full fin-bg-ink fin-px-2-5 fin-py-1-5 fin-text-8px fin-font-bold fin-text-bg fin-transition fin-hover-opacity-90"
          >
            Fill
          </button>
        </div>
      </div>

      <p className="fin-mt-4 fin-text-center fin-text-10px fin-text-muted">
        New to Finora?{" "}
        <Link href="/signup" className="fin-font-bold fin-text-ink fin-hover-underline">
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
        className="fin-mt-5 fin-space-y-3-5 fin-rounded-card fin-border fin-border-ink-0-07 fin-bg-surface fin-p-5 fin-shadow-card"
      >
        <Field label="Full name" htmlFor="signup-name" error={form.formState.errors.name?.message}>
          <Input id="signup-name" placeholder="Maya Ellison" autoComplete="name" {...form.register("name")} />
        </Field>
        <Field label="Email" htmlFor="signup-email" error={form.formState.errors.email?.message}>
          <Input id="signup-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register("email")} />
        </Field>
        <div className="fin-grid fin-gap-3 fin-sm-grid-cols-2">
          <Field label="Password" htmlFor="signup-password" error={form.formState.errors.password?.message}>
            <Input id="signup-password" type="password" placeholder="••••••••" autoComplete="new-password" {...form.register("password")} />
          </Field>
          <Field label="Confirm" htmlFor="signup-confirm" error={form.formState.errors.confirm?.message}>
            <Input id="signup-confirm" type="password" placeholder="••••••••" autoComplete="new-password" {...form.register("confirm")} />
          </Field>
        </div>
        <div>
          <label className="fin-flex fin-cursor-pointer fin-items-start fin-gap-2 fin-text-9px fin-leading-4 fin-text-muted">
            <input
              type="checkbox"
              className="fin-mt-0-5 fin-h-3-5 fin-w-3-5 fin-rounded fin-border-ink-20 fin-accent-accent-strong"
              {...form.register("terms")}
            />
            <span>
              I agree to the demo terms and understand this workspace stores data locally in my
              browser.
            </span>
          </label>
          {form.formState.errors.terms ? (
            <p className="fin-field-error">{form.formState.errors.terms.message}</p>
          ) : null}
        </div>
        <Button type="submit" className="fin-w-full fin-gap-1-5">
          Create account <ArrowRight className="fin-h-4 fin-w-4" />
        </Button>
      </form>

      <p className="fin-mt-4 fin-text-center fin-text-10px fin-text-muted">
        Already have an account?{" "}
        <Link href="/login" className="fin-font-bold fin-text-ink fin-hover-underline">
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
        <div className="fin-mt-5 fin-rounded-card fin-border fin-border-ink-0-07 fin-bg-surface fin-p-6 fin-text-center fin-shadow-card">
          <span className="fin-mx-auto fin-flex fin-h-12 fin-w-12 fin-items-center fin-justify-center fin-rounded-full fin-bg-positive-15 fin-text-positive">
            <CheckCircle2 className="fin-h-6 fin-w-6" />
          </span>
          <p className="fin-mt-4 fin-text-sm fin-font-extrabold fin-text-ink">We sent a link to</p>
          <p className="fin-mt-1 fin-break-all fin-text-xs fin-font-semibold fin-text-muted">{sent}</p>
          <p className="fin-mt-2 fin-text-9px fin-leading-4 fin-text-muted">
            Demo only: no email is actually sent and no password is changed.
          </p>
          <Button className="fin-mt-4 fin-w-full" size="sm" onClick={() => router.push("/login")}>
            Back to sign in
          </Button>
          <button
            type="button"
            onClick={() => setSent("")}
            className="fin-mt-3 fin-text-9px fin-font-bold fin-text-muted fin-hover-text-ink"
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
        className="fin-mt-5 fin-space-y-3-5 fin-rounded-card fin-border fin-border-ink-0-07 fin-bg-surface fin-p-5 fin-shadow-card"
      >
        <Field label="Email" htmlFor="forgot-email" error={form.formState.errors.email?.message}>
          <Input id="forgot-email" type="email" placeholder="you@example.com" autoComplete="email" {...form.register("email")} />
        </Field>
        <Button type="submit" className="fin-w-full fin-gap-1-5">
          Send reset link <ArrowRight className="fin-h-4 fin-w-4" />
        </Button>
        <p className="fin-text-center fin-text-8px fin-leading-4 fin-text-muted">
          Demo form · no email is sent and no credentials leave this browser.
        </p>
      </form>
      <p className="fin-mt-4 fin-text-center fin-text-10px fin-text-muted">
        Remembered it?{" "}
        <Link href="/login" className="fin-font-bold fin-text-ink fin-hover-underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
