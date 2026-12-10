"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  Link2,
  MapPin,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Field, Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import { cn } from "@/lib/utils";

const COLORS = ["#8FB94E", "#5F8A76", "#D98E7A", "#F0B67F", "#C9A6D8", "#9DB7C9"];

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  email: z.string().trim().email("Enter a valid email."),
  phone: z.string().trim().min(5, "Enter a phone number."),
  role: z.string().trim().min(2, "What do you do?"),
  timezone: z.string().min(1),
  avatarColor: z.string(),
});

type FormValues = z.infer<typeof schema>;

export function ProfilePage() {
  const profile = useFinanceStore((state) => state.profile);
  const setProfile = useFinanceStore((state) => state.setProfile);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      role: profile.role,
      timezone: profile.timezone,
      avatarColor: profile.avatarColor,
    },
  });
  const color = form.watch("avatarColor");
  const previewName = form.watch("name") || profile.name;

  const onSubmit = (values: FormValues) => {
    setProfile(values);
    toast.success("Profile saved", "Your details were updated in this workspace.");
  };

  return (
    <div>
      <PageHeader
        title="Profile"
        description="Your identity and personal details inside Finora."
        breadcrumbs={[{ label: "Profile" }]}
      />

      <div className="fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <SectionCard className="fin-xl-col-span-7" title="Personal details" subtitle="Used across the app for greetings and cards">
          <form onSubmit={form.handleSubmit(onSubmit)} className="fin-space-y-4">
            <div className="fin-grid fin-gap-3 fin-sm-grid-cols-2">
              <Field label="Full name" error={form.formState.errors.name?.message}>
                <Input placeholder="Maya Ellison" autoComplete="name" {...form.register("name")} />
              </Field>
              <Field label="Email" error={form.formState.errors.email?.message}>
                <Input type="email" placeholder="you@example.com" autoComplete="email" {...form.register("email")} />
              </Field>
            </div>
            <div className="fin-grid fin-gap-3 fin-sm-grid-cols-2">
              <Field label="Phone" error={form.formState.errors.phone?.message}>
                <Input placeholder="+1 (415) 555-0134" autoComplete="tel" {...form.register("phone")} />
              </Field>
              <Field label="Role / title" error={form.formState.errors.role?.message}>
                <Input placeholder="Product Designer" {...form.register("role")} />
              </Field>
            </div>
            <Field label="Timezone">
              <Select {...form.register("timezone")}>
                {[
                  "America/Los_Angeles",
                  "America/New_York",
                  "Europe/London",
                  "Europe/Berlin",
                  "Asia/Dubai",
                  "Asia/Karachi",
                  "UTC",
                ].map((zone) => (
                  <option key={zone} value={zone}>
                    {zone.replace("_", " ")}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Avatar color">
              <div className="fin-flex fin-flex-wrap fin-items-center fin-gap-2">
                {COLORS.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => form.setValue("avatarColor", swatch)}
                    aria-label={`Use avatar color ${swatch}`}
                    aria-pressed={color === swatch}
                    className={cn(
                      "fin-h-8 fin-w-8 fin-rounded-full fin-border-2 fin-transition",
                      color === swatch ? "fin-border-ink" : "fin-border-transparent fin-hover-scale-110",
                    )}
                    style={{ backgroundColor: swatch }}
                  />
                ))}
              </div>
            </Field>
            <div className="fin-flex fin-justify-end fin-border-t fin-border-ink-0-06 fin-pt-4">
              <Button type="submit" size="sm">
                <Save className="fin-h-3-5 fin-w-3-5" /> Save profile
              </Button>
            </div>
          </form>
        </SectionCard>

        <div className="fin-space-y-4 fin-xl-col-span-5">
          <SectionCard title="Your card" subtitle="How you appear in Finora">
            <div className="fin-flex fin-items-center fin-gap-3">
              <Avatar name={previewName} color={color} size="lg" />
              <div className="fin-min-w-0">
                <p className="fin-truncate fin-text-base fin-font-extrabold fin-tracking-tight fin-text-ink">{previewName}</p>
                <p className="fin-truncate fin-text-10px fin-text-muted">{form.watch("role") || profile.role}</p>
                <div className="fin-mt-1-5 fin-flex fin-flex-wrap fin-gap-1">
                  <Badge variant="accent">Demo workspace</Badge>
                  <Badge variant="neutral">Local data</Badge>
                </div>
              </div>
            </div>
            <div className="fin-mt-4 fin-space-y-2">
              <div className="fin-flex fin-items-center fin-gap-2 fin-text-10px fin-text-muted">
                <User className="fin-h-3 fin-w-3" /> {form.watch("email") || profile.email}
              </div>
              <div className="fin-flex fin-items-center fin-gap-2 fin-text-10px fin-text-muted">
                <MapPin className="fin-h-3 fin-w-3" /> {form.watch("timezone") || profile.timezone}
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Shortcuts" subtitle="Fine-tune your workspace">
            <div className="fin-space-y-1">
              {[
                { label: "Preferences", description: "Theme, currency, dates and privacy", href: "/preferences", icon: SlidersHorizontal },
                { label: "Security", description: "Password, sessions and 2FA", href: "/settings/security", icon: ShieldCheck },
                { label: "Notification settings", description: "Choose what reaches you", href: "/settings/notifications", icon: Bell },
                { label: "Connected accounts", description: "Manage demo bank links", href: "/settings/connected-accounts", icon: Link2 },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="fin-group fin-flex fin-items-center fin-gap-2-5 fin-rounded-2xl fin-px-1-5 fin-py-2-5 fin-transition fin-hover-bg-ink-0-03"
                >
                  <span className="fin-flex fin-h-8 fin-w-8 fin-items-center fin-justify-center fin-rounded-xl fin-bg-ink-0-04 fin-text-muted">
                    <item.icon className="fin-h-3-5 fin-w-3-5" />
                  </span>
                  <span className="fin-min-w-0 fin-flex-1">
                    <span className="fin-block fin-text-10px fin-font-bold fin-text-ink">{item.label}</span>
                    <span className="fin-block fin-text-8px fin-text-muted">{item.description}</span>
                  </span>
                  <ArrowUpRight className="fin-h-3 fin-w-3 fin-text-muted-40 fin-transition fin-group-hover-text-muted" />
                </Link>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
