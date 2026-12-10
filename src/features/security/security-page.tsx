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

      <div className="fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <div className="fin-space-y-4 fin-xl-col-span-7">
          <SectionCard title="Change password" subtitle="Use a long, unique password">
            <form onSubmit={form.handleSubmit(onSubmit)} className="fin-space-y-3">
              <Field label="Current password" error={form.formState.errors.current?.message}>
                <Input type="password" placeholder="Enter your current password" autoComplete="current-password" {...form.register("current")} />
              </Field>
              <div className="fin-grid fin-gap-3 fin-sm-grid-cols-2">
                <Field label="New password" error={form.formState.errors.next?.message}>
                  <Input type="password" placeholder="At least 8 characters" autoComplete="new-password" {...form.register("next")} />
                </Field>
                <Field label="Confirm new password" error={form.formState.errors.confirm?.message}>
                  <Input type="password" placeholder="Repeat the new password" autoComplete="new-password" {...form.register("confirm")} />
                </Field>
              </div>
              <div className="fin-rounded-2xl fin-bg-ink-0-03 fin-p-3 fin-text-9px fin-leading-4 fin-text-muted">
                This demo runs entirely in your browser. Password changes are not sent anywhere and
                do not alter a real account.
              </div>
              <div className="fin-flex fin-justify-end">
                <Button type="submit" size="sm">
                  <KeyRound className="fin-h-3-5 fin-w-3-5" /> Update password
                </Button>
              </div>
            </form>
          </SectionCard>

          <SectionCard title="Two-factor authentication" subtitle="An extra layer for sign-in">
            <div className="fin-flex fin-items-start fin-justify-between fin-gap-4">
              <div className="fin-flex fin-items-start fin-gap-3">
                <span className="fin-flex fin-h-10 fin-w-10 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-2xl fin-bg-accent-20 fin-text-accent-strong fin-dark-text-accent">
                  <ShieldCheck className="fin-h-4 fin-w-4" />
                </span>
                <div>
                  <p className="fin-text-11px fin-font-bold fin-text-ink">
                    {twoFactor ? "2FA is enabled" : "2FA is off"}
                  </p>
                  <p className="fin-mt-0-5 fin-max-w-sm fin-text-9px fin-leading-4 fin-text-muted">
                    {twoFactor
                      ? "Your demo account requires a one-time code. In a real deployment this would be verified by your authenticator app."
                      : "Add a one-time code from an authenticator app when signing in."}
                  </p>
                  <div className="fin-mt-2 fin-flex fin-items-center fin-gap-1-5">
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
            <div className="fin-space-y-1-5">
              <div className="fin-flex fin-items-center fin-gap-3 fin-rounded-2xl fin-bg-ink-0-03 fin-p-3">
                <Lock className="fin-h-4 fin-w-4 fin-text-muted" />
                <div className="fin-min-w-0 fin-flex-1">
                  <p className="fin-text-10px fin-font-bold fin-text-ink">Email & password</p>
                  <p className="fin-text-8px fin-text-muted">{profile.email}</p>
                </div>
                <Badge variant="positive">Primary</Badge>
              </div>
              <div className="fin-flex fin-items-center fin-gap-3 fin-rounded-2xl fin-bg-ink-0-03 fin-p-3">
                <ShieldCheck className="fin-h-4 fin-w-4 fin-text-muted" />
                <div className="fin-min-w-0 fin-flex-1">
                  <p className="fin-text-10px fin-font-bold fin-text-ink">Two-factor authentication</p>
                  <p className="fin-text-8px fin-text-muted">Authenticator app (demo)</p>
                </div>
                <Badge variant={twoFactor ? "positive" : "neutral"}>
                  {twoFactor ? "On" : "Off"}
                </Badge>
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="fin-space-y-4 fin-xl-col-span-5">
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
                  className="fin-text-9px fin-font-bold fin-text-negative fin-hover-underline"
                >
                  Sign out others
                </button>
              ) : undefined
            }
          >
            <div className="fin-space-y-1-5">
              {sessions.map((session) => (
                <div key={session.id} className="fin-flex fin-items-center fin-gap-2-5 fin-rounded-2xl fin-bg-ink-0-03 fin-p-2-5">
                  <span className="fin-flex fin-h-8 fin-w-8 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl fin-bg-surface fin-text-muted fin-shadow-sm">
                    <session.icon className="fin-h-3-5 fin-w-3-5" />
                  </span>
                  <div className="fin-min-w-0 fin-flex-1">
                    <p className="fin-flex fin-items-center fin-gap-1-5 fin-truncate fin-text-10px fin-font-bold fin-text-ink">
                      {session.device}
                      {session.current ? <Badge variant="positive">This device</Badge> : null}
                    </p>
                    <p className="fin-truncate fin-text-8px fin-text-muted">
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
                      className="fin-rounded-full fin-p-1-5 fin-text-muted fin-transition fin-hover-bg-negative-10 fin-hover-text-negative"
                    >
                      <LogOut className="fin-h-3 fin-w-3" />
                    </button>
                  ) : (
                    <CheckCircle2 className="fin-h-3-5 fin-w-3-5 fin-text-positive" />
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
              <div key={item.label} className="fin-flex fin-items-center fin-gap-2 fin-border-b fin-border-ink-0-05 fin-py-2 fin-last-border-0">
                {item.done ? (
                  <CheckCircle2 className="fin-h-3-5 fin-w-3-5 fin-shrink-0 fin-text-positive" />
                ) : (
                  <TriangleAlert className="fin-h-3-5 fin-w-3-5 fin-shrink-0 fin-text-8a6a1f fin-dark-text-sand" />
                )}
                <span className="fin-flex-1 fin-text-10px fin-font-medium fin-text-ink">{item.label}</span>
                <span className="fin-text-8px fin-font-semibold fin-text-muted">{item.done ? "Done" : "Review"}</span>
              </div>
            ))}
          </SectionCard>

          <div className="fin-rounded-card fin-bg-dark fin-p-5 fin-text-white fin-shadow-card">
            <ShieldCheck className="fin-h-5 fin-w-5 fin-text-accent" />
            <p className="fin-mt-3 fin-text-sm fin-font-extrabold">Your data stays here</p>
            <p className="fin-mt-1 fin-text-10px fin-leading-5 fin-text-white-55">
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
        <div className="fin-space-y-3">
          <div className="fin-rounded-2xl fin-bg-ink-0-03 fin-p-3">
            <p className="fin-text-9px fin-font-semibold fin-uppercase fin-tracking-0-1em fin-text-muted">Demo setup key</p>
            <p className="fin-mt-1 fin-font-mono fin-text-sm fin-font-bold fin-tracking-widest fin-text-ink">FINORA-DEMO-2FA</p>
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
