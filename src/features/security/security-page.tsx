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

      <div className="settings-grid">
        <div className="settings-main">
          <SectionCard title="Change password" subtitle="Use a long, unique password">
            <form onSubmit={form.handleSubmit(onSubmit)} className="form-stack-snug">
              <Field label="Current password" error={form.formState.errors.current?.message}>
                <Input type="password" placeholder="Enter your current password" autoComplete="current-password" {...form.register("current")} />
              </Field>
              <div className="form-grid-2-responsive">
                <Field label="New password" error={form.formState.errors.next?.message}>
                  <Input type="password" placeholder="At least 8 characters" autoComplete="new-password" {...form.register("next")} />
                </Field>
                <Field label="Confirm new password" error={form.formState.errors.confirm?.message}>
                  <Input type="password" placeholder="Repeat the new password" autoComplete="new-password" {...form.register("confirm")} />
                </Field>
              </div>
              <div className="form-note form-note-caption">
                This demo runs entirely in your browser. Password changes are not sent anywhere and
                do not alter a real account.
              </div>
              <div className="form-actions-bare">
                <Button type="submit" size="sm">
                  <KeyRound className="icon-sm" /> Update password
                </Button>
              </div>
            </form>
          </SectionCard>

          <SectionCard title="Two-factor authentication" subtitle="An extra layer for sign-in">
            <div className="two-factor-row">
              <div className="two-factor-main">
                <span className="two-factor-icon">
                  <ShieldCheck className="icon-md" />
                </span>
                <div>
                  <p className="two-factor-title">
                    {twoFactor ? "2FA is enabled" : "2FA is off"}
                  </p>
                  <p className="two-factor-text">
                    {twoFactor
                      ? "Your demo account requires a one-time code. In a real deployment this would be verified by your authenticator app."
                      : "Add a one-time code from an authenticator app when signing in."}
                  </p>
                  <div className="two-factor-badges">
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
            <div className="signin-methods">
              <div className="signin-method">
                <Lock className="signin-method-icon" />
                <div className="signin-method-copy">
                  <p className="signin-method-title">Email & password</p>
                  <p className="signin-method-meta">{profile.email}</p>
                </div>
                <Badge variant="positive">Primary</Badge>
              </div>
              <div className="signin-method">
                <ShieldCheck className="signin-method-icon" />
                <div className="signin-method-copy">
                  <p className="signin-method-title">Two-factor authentication</p>
                  <p className="signin-method-meta">Authenticator app (demo)</p>
                </div>
                <Badge variant={twoFactor ? "positive" : "neutral"}>
                  {twoFactor ? "On" : "Off"}
                </Badge>
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="settings-side">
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
                  className="signout-others"
                >
                  Sign out others
                </button>
              ) : undefined
            }
          >
            <div className="session-list">
              {sessions.map((session) => (
                <div key={session.id} className="session-row">
                  <span className="session-icon">
                    <session.icon className="icon-sm" />
                  </span>
                  <div className="session-copy">
                    <p className="session-device">
                      {session.device}
                      {session.current ? <Badge variant="positive">This device</Badge> : null}
                    </p>
                    <p className="session-meta">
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
                      className="session-revoke"
                    >
                      <LogOut className="icon-xs" />
                    </button>
                  ) : (
                    <CheckCircle2 className="session-current-icon" />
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
              <div key={item.label} className="checklist-row">
                {item.done ? (
                  <CheckCircle2 className="checklist-icon checklist-icon-done" />
                ) : (
                  <TriangleAlert className="checklist-icon checklist-icon-review" />
                )}
                <span className="checklist-label">{item.label}</span>
                <span className="checklist-status">{item.done ? "Done" : "Review"}</span>
              </div>
            ))}
          </SectionCard>

          <div className="dark-panel">
            <ShieldCheck className="dark-panel-icon" />
            <p className="dark-panel-title">Your data stays here</p>
            <p className="dark-panel-text">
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
        <div className="stack-sm">
          <div className="setup-key">
            <p className="setup-key-label">Demo setup key</p>
            <p className="setup-key-value">FINORA-DEMO-2FA</p>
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
