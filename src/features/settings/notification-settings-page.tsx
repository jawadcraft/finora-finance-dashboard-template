"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  BellRing,
  CalendarClock,
  Check,
  Mail,
  Megaphone,
  RotateCcw,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useLocalStorageState } from "@/hooks/use-local-storage-state";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";

interface NotificationPrefs {
  billReminders: boolean;
  budgetAlerts: boolean;
  goalMilestones: boolean;
  securityAlerts: boolean;
  weeklyDigest: boolean;
  productUpdates: boolean;
  email: boolean;
  push: boolean;
  inApp: boolean;
  quietHours: boolean;
  quietStart: string;
  quietEnd: string;
  digest: string;
}

const DEFAULTS: NotificationPrefs = {
  billReminders: true,
  budgetAlerts: true,
  goalMilestones: true,
  securityAlerts: true,
  weeklyDigest: true,
  productUpdates: false,
  email: true,
  push: true,
  inApp: true,
  quietHours: false,
  quietStart: "22:00",
  quietEnd: "07:00",
  digest: "weekly",
};

const ALERTS = [
  { key: "billReminders", label: "Bill reminders", description: "Upcoming and overdue bills.", icon: BellRing },
  { key: "budgetAlerts", label: "Budget alerts", description: "When a category approaches its limit.", icon: Wallet },
  { key: "goalMilestones", label: "Goal milestones", description: "Progress and completion updates.", icon: Target },
  { key: "securityAlerts", label: "Security alerts", description: "New sign-ins and session changes.", icon: ShieldCheck },
  { key: "weeklyDigest", label: "Weekly digest", description: "A summary of your money each week.", icon: CalendarClock },
  { key: "productUpdates", label: "Product updates", description: "New Finora features and tips.", icon: Megaphone },
] as const;

const CHANNELS = [
  { key: "inApp", label: "In-app", description: "The notification center.", icon: Bell },
  { key: "email", label: "Email", description: "Sent to your profile address.", icon: Mail },
  { key: "push", label: "Push", description: "On supported devices.", icon: Smartphone },
] as const;

export function NotificationSettingsPage() {
  const [prefs, setPrefs] = useLocalStorageState<NotificationPrefs>(
    "finora-notification-settings",
    DEFAULTS,
  );
  const pushNotification = useFinanceStore((state) => state.pushNotification);

  const update = <K extends keyof NotificationPrefs>(key: K, value: NotificationPrefs[K]) =>
    setPrefs((current) => ({ ...current, [key]: value }));

  const sendTest = () => {
    pushNotification({
      title: "Test notification",
      message: "This is how an alert appears in your Finora notification center.",
      type: "system",
      href: "/notifications",
    });
    toast.success("Test notification sent", "Check the bell in the header or the notification center.");
  };

  return (
    <div>
      <PageHeader
        title="Notification settings"
        description="Choose which updates reach you and through which channels."
        breadcrumbs={[{ label: "Settings", href: "/preferences" }, { label: "Notifications" }]}
        actions={
          <Button variant="soft" size="md" onClick={() => { setPrefs(DEFAULTS); toast.success("Defaults restored"); }} className="fin-gap-1-5">
            <RotateCcw className="fin-h-4 fin-w-4" /> Restore defaults
          </Button>
        }
      />

      <div className="fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <div className="fin-space-y-4 fin-xl-col-span-7">
          <SectionCard title="Alerts" subtitle="What you want to hear about">
            <div className="fin-space-y-3-5">
              {ALERTS.map((item) => (
                <div key={item.key} className="fin-flex fin-items-start fin-gap-3">
                  <span className="fin-flex fin-h-8 fin-w-8 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl fin-bg-ink-0-04 fin-text-muted">
                    <item.icon className="fin-h-3-5 fin-w-3-5" />
                  </span>
                  <div className="fin-min-w-0 fin-flex-1">
                    <Switch
                      checked={prefs[item.key]}
                      onCheckedChange={(checked) => update(item.key, checked)}
                      label={item.label}
                      description={item.description}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Channels" subtitle="Where notifications can be delivered">
            <div className="fin-space-y-3-5">
              {CHANNELS.map((item) => (
                <div key={item.key} className="fin-flex fin-items-start fin-gap-3">
                  <span className="fin-flex fin-h-8 fin-w-8 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl fin-bg-ink-0-04 fin-text-muted">
                    <item.icon className="fin-h-3-5 fin-w-3-5" />
                  </span>
                  <div className="fin-min-w-0 fin-flex-1">
                    <Switch
                      checked={prefs[item.key]}
                      onCheckedChange={(checked) => update(item.key, checked)}
                      label={item.label}
                      description={item.description}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="fin-mt-4">
              <label className="fin-field-label" htmlFor="digest-frequency">Digest frequency</label>
              <Select id="digest-frequency" value={prefs.digest} onChange={(event) => update("digest", event.target.value)}>
                <option value="daily">Daily summary</option>
                <option value="weekly">Weekly summary</option>
                <option value="monthly">Monthly summary</option>
                <option value="off">No digest</option>
              </Select>
            </div>
          </SectionCard>

          <SectionCard title="Quiet hours" subtitle="Pause non-urgent notifications">
            <Switch
              checked={prefs.quietHours}
              onCheckedChange={(checked) => update("quietHours", checked)}
              label="Enable quiet hours"
              description="Security alerts still come through."
            />
            {prefs.quietHours ? (
              <div className="fin-mt-3 fin-grid fin-grid-cols-2 fin-gap-3">
                <div>
                  <label className="fin-field-label" htmlFor="quiet-start">From</label>
                  <Input id="quiet-start" type="time" value={prefs.quietStart} onChange={(event) => update("quietStart", event.target.value)} />
                </div>
                <div>
                  <label className="fin-field-label" htmlFor="quiet-end">To</label>
                  <Input id="quiet-end" type="time" value={prefs.quietEnd} onChange={(event) => update("quietEnd", event.target.value)} />
                </div>
              </div>
            ) : null}
          </SectionCard>
        </div>

        <div className="fin-space-y-4 fin-xl-col-span-5">
          <SectionCard title="Preview" subtitle="What a notification looks like">
            <div className="fin-rounded-2xl fin-border fin-border-ink-0-07 fin-bg-surface-2-60 fin-p-3">
              <div className="fin-flex fin-items-start fin-gap-2-5">
                <span className="fin-flex fin-h-8 fin-w-8 fin-items-center fin-justify-center fin-rounded-xl fin-bg-accent-25 fin-text-accent-strong fin-dark-text-accent">
                  <BellRing className="fin-h-3-5 fin-w-3-5" />
                </span>
                <div>
                  <p className="fin-text-11px fin-font-bold fin-text-ink">Electricity bill due soon</p>
                  <p className="fin-mt-0-5 fin-text-9px fin-leading-4 fin-text-muted">
                    City Power · $142.00 is due in a few days.
                  </p>
                  <p className="fin-mt-1 fin-text-8px fin-text-muted">Just now · Bill</p>
                </div>
              </div>
            </div>
            <div className="fin-mt-3 fin-flex fin-flex-wrap fin-gap-1-5">
              {prefs.inApp ? <Badge variant="positive"><Check className="fin-h-3 fin-w-3" /> In-app</Badge> : null}
              {prefs.email ? <Badge variant="accent">Email</Badge> : null}
              {prefs.push ? <Badge variant="neutral">Push</Badge> : null}
            </div>
            <Button size="sm" onClick={sendTest} className="fin-mt-4 fin-w-full fin-gap-1-5">
              <Send className="fin-h-3-5 fin-w-3-5" /> Send test notification
            </Button>
            <Link
              href="/notifications"
              className="fin-mt-2 fin-flex fin-items-center fin-justify-center fin-gap-1 fin-rounded-2xl fin-bg-ink-0-03 fin-py-2 fin-text-9px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink"
            >
              Open notification center <ArrowUpRight className="fin-h-3 fin-w-3" />
            </Link>
          </SectionCard>

          <SectionCard title="Delivery status" subtitle="Your current setup">
            {[
              { label: "In-app alerts", value: prefs.inApp, icon: Bell },
              { label: "Email channel", value: prefs.email, icon: Mail },
              { label: "Push channel", value: prefs.push, icon: Smartphone },
              { label: "Quiet hours", value: prefs.quietHours, icon: CalendarClock },
            ].map((row) => (
              <div key={row.label} className="fin-flex fin-items-center fin-justify-between fin-border-b fin-border-ink-0-05 fin-py-2 fin-last-border-0">
                <span className="fin-flex fin-items-center fin-gap-1-5 fin-text-10px fin-font-medium fin-text-muted">
                  <row.icon className="fin-h-3 fin-w-3" /> {row.label}
                </span>
                <Badge variant={row.value ? "positive" : "neutral"}>{row.value ? "On" : "Off"}</Badge>
              </div>
            ))}
          </SectionCard>

          <div className="fin-rounded-card fin-bg-dark fin-p-5 fin-text-white fin-shadow-card">
            <Sparkles className="fin-h-5 fin-w-5 fin-text-accent" />
            <p className="fin-mt-3 fin-text-sm fin-font-extrabold">Kept on this device</p>
            <p className="fin-mt-1 fin-text-10px fin-leading-5 fin-text-white-55">
              Notification preferences are stored in localStorage. No email or push message is
              actually sent by this demo.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
