"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { subDays, subHours } from "date-fns";
import {
  CheckCircle2,
  KeyRound,
  Laptop,
  Lock,
  LogOut,
  Monitor,
  ShieldCheck,
  Smartphone,
  TriangleAlert,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Field, Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Modal } from "@/components/ui/modal";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import { relativeTime } from "@/lib/format";

const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password."),
    next: z.string().min(8, "Use at least 8 characters."),
    confirm: z.string().min(1, "Confirm the new password."),
  })
  .refine((values) => values.next === values.confirm, {
    path: ["confirm"],
    message: "Passwords do not match.",
  })
  .refine((values) => values.next !== values.current, {
    path: ["next"],
    message: "Choose a password different from the current one.",
  });

type PasswordValues = z.infer<typeof passwordSchema>;

interface Session {
  id: string;
  device: string;
  icon: React.ElementType;
  location: string;
  lastActive: string;
  current: boolean;
}

export function SecurityPage() {
  const profile = useFinanceStore((state) => state.profile);
  const [twoFactor, setTwoFactor] = useState(false);
  const [twoFactorModal, setTwoFactorModal] = useState(false);
  const [code, setCode] = useState("");
  const [sessions, setSessions] = useState<Session[]>([
    {
      id: "session-1",
      device: "Chrome on Windows",
      icon: Monitor,
      location: "San Francisco, CA",
      lastActive: new Date().toISOString(),
      current: true,
    },
    {
      id: "session-2",
      device: "Safari on iPhone",
      icon: Smartphone,
      location: "San Francisco, CA",
      lastActive: subHours(new Date(), 5).toISOString(),
      current: false,
    },
    {
      id: "session-3",
      device: "Firefox on macOS",
      icon: Laptop,
      location: "New York, NY",
      lastActive: subDays(new Date(), 4).toISOString(),
      current: false,
    },
  ]);

  const form = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current: "", next: "", confirm: "" },
  });

  const onSubmit = () => {
    toast.success("Password updated", "This is a demo change; no credentials leave your browser.");
    form.reset({ current: "", next: "", confirm: "" });
  };

  const otherSessions = sessions.filter((session) => !session.current);

  return (
    <div>
      <PageHeader
        title="Security"
        description="Password, two-factor authentication and active sessions."
        breadcrumbs={[{ label: "Settings", href: "/preferences" }, { label: "Security" }]}
        actions={<Badge variant="positive" dot>Demo secured</Badge>}
      />

      <div className="grid gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <SectionCard title="Change password" subtitle="Use a long, unique password">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
              <Field label="Current password" error={form.formState.errors.current?.message}>
                <Input type="password" placeholder="Enter your current password" autoComplete="current-password" {...form.register("current")} />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="New password" error={form.formState.errors.next?.message}>
                  <Input type="password" placeholder="At least 8 characters" autoComplete="new-password" {...form.register("next")} />
                </Field>
                <Field label="Confirm new password" error={form.formState.errors.confirm?.message}>
                  <Input type="password" placeholder="Repeat the new password" autoComplete="new-password" {...form.register("confirm")} />
                </Field>
              </div>
              <div className="rounded-2xl bg-ink/[0.03] p-3 text-[9px] leading-4 text-muted">
                This demo runs entirely in your browser. Password changes are not sent anywhere and
                do not alter a real account.
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm">
                  <KeyRound className="h-3.5 w-3.5" /> Update password
                </Button>
              </div>
            </form>
          </SectionCard>

          <SectionCard title="Two-factor authentication" subtitle="An extra layer for sign-in">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent/20 text-accent-strong dark:text-accent">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-bold text-ink">
                    {twoFactor ? "2FA is enabled" : "2FA is off"}
                  </p>
                  <p className="mt-0.5 max-w-sm text-[9px] leading-4 text-muted">
                    {twoFactor
                      ? "Your demo account requires a one-time code. In a real deployment this would be verified by your authenticator app."
                      : "Add a one-time code from an authenticator app when signing in."}
                  </p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <Badge variant={twoFactor ? "positive" : "warning"}>
                      {twoFactor ? "Protected" : "Recommended"}
                    </Badge>
                    <Badge variant="neutral">Demo only</Badge>
                  </div>
                </div>
              </div>
              <Switch
                checked={twoFactor}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setCode("");
                    setTwoFactorModal(true);
                  } else {
                    setTwoFactor(false);
                    toast.info("2FA disabled", "This demo setting was turned off.");
                  }
                }}
              />
            </div>
          </SectionCard>

          <SectionCard title="Sign-in methods" subtitle="How you access this workspace">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3 rounded-2xl bg-ink/[0.03] p-3">
                <Lock className="h-4 w-4 text-muted" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold text-ink">Email & password</p>
                  <p className="text-[8px] text-muted">{profile.email}</p>
                </div>
                <Badge variant="positive">Primary</Badge>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-ink/[0.03] p-3">
                <ShieldCheck className="h-4 w-4 text-muted" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold text-ink">Two-factor authentication</p>
                  <p className="text-[8px] text-muted">Authenticator app (demo)</p>
                </div>
                <Badge variant={twoFactor ? "positive" : "neutral"}>
                  {twoFactor ? "On" : "Off"}
                </Badge>
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="space-y-4 xl:col-span-5">
          <SectionCard
            title="Active sessions"
            subtitle={`${sessions.length} devices signed in`}
            action={
              otherSessions.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setSessions((current) => current.filter((session) => session.current));
                    toast.success("Other sessions signed out");
                  }}
                  className="text-[9px] font-bold text-negative hover:underline"
                >
                  Sign out others
                </button>
              ) : undefined
            }
          >
            <div className="space-y-1.5">
              {sessions.map((session) => (
                <div key={session.id} className="flex items-center gap-2.5 rounded-2xl bg-ink/[0.03] p-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface text-muted shadow-sm">
                    <session.icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-[10px] font-bold text-ink">
                      {session.device}
                      {session.current ? <Badge variant="positive">This device</Badge> : null}
                    </p>
                    <p className="truncate text-[8px] text-muted">
                      {session.location} · {session.current ? "Active now" : relativeTime(session.lastActive)}
                    </p>
                  </div>
                  {!session.current ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSessions((current) => current.filter((item) => item.id !== session.id));
                        toast.success("Session revoked");
                      }}
                      aria-label={`Revoke ${session.device}`}
                      className="rounded-full p-1.5 text-muted transition hover:bg-negative/10 hover:text-negative"
                    >
                      <LogOut className="h-3 w-3" />
                    </button>
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 text-positive" />
                  )}
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Security checklist" subtitle="A quick local audit">
            {[
              { label: "Strong password set", done: true },
              { label: "Two-factor authentication", done: twoFactor },
              { label: "No unknown sessions", done: sessions.length <= 2 },
              { label: "Latest activity reviewed", done: false },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 border-b border-ink/[0.05] py-2 last:border-0">
                {item.done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-positive" />
                ) : (
                  <TriangleAlert className="h-3.5 w-3.5 shrink-0 text-[#8A6A1F] dark:text-sand" />
                )}
                <span className="flex-1 text-[10px] font-medium text-ink">{item.label}</span>
                <span className="text-[8px] font-semibold text-muted">{item.done ? "Done" : "Review"}</span>
              </div>
            ))}
          </SectionCard>

          <div className="rounded-card bg-dark p-5 text-white shadow-card">
            <ShieldCheck className="h-5 w-5 text-accent" />
            <p className="mt-3 text-sm font-extrabold">Your data stays here</p>
            <p className="mt-1 text-[10px] leading-5 text-white/55">
              This demo has no server-side account system. Sessions and security settings are UI
              state in your browser, and finance data lives in localStorage.
            </p>
          </div>
        </div>
      </div>

      <Modal
        open={twoFactorModal}
        onClose={() => setTwoFactorModal(false)}
        title="Set up two-factor authentication"
        description="Scan the demo key with an authenticator, then enter a 6-digit code."
        size="sm"
        footer={
          <>
            <Button variant="soft" size="sm" onClick={() => setTwoFactorModal(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (!/^\d{6}$/.test(code)) {
                  toast.error("Enter a 6-digit code");
                  return;
                }
                setTwoFactor(true);
                setTwoFactorModal(false);
                toast.success("2FA enabled", "This is a demo setting stored in the page.");
              }}
            >
              Verify & enable
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="rounded-2xl bg-ink/[0.03] p-3">
            <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">Demo setup key</p>
            <p className="mt-1 font-mono text-sm font-bold tracking-widest text-ink">FINORA-DEMO-2FA</p>
          </div>
          <Field label="6-digit code" hint="Any 6 digits work in this demo.">
            <Input
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
            />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
