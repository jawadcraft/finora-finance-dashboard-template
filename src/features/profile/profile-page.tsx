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

      <div className="content-grid">
        <SectionCard className="profile-details-card" title="Personal details" subtitle="Used across the app for greetings and cards">
          <form onSubmit={form.handleSubmit(onSubmit)} className="form-stack">
            <div className="form-grid-2-responsive">
              <Field label="Full name" error={form.formState.errors.name?.message}>
                <Input placeholder="Maya Ellison" autoComplete="name" {...form.register("name")} />
              </Field>
              <Field label="Email" error={form.formState.errors.email?.message}>
                <Input type="email" placeholder="you@example.com" autoComplete="email" {...form.register("email")} />
              </Field>
            </div>
            <div className="form-grid-2-responsive">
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
              <div className="color-swatches">
                {COLORS.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => form.setValue("avatarColor", swatch)}
                    aria-label={`Use avatar color ${swatch}`}
                    aria-pressed={color === swatch}
                    className={cn("color-swatch", color === swatch && "is-selected")}
                    style={{ backgroundColor: swatch }}
                  />
                ))}
              </div>
            </Field>
            <div className="form-footer-right">
              <Button type="submit" size="sm">
                <Save className="icon-sm" /> Save profile
              </Button>
            </div>
          </form>
        </SectionCard>

        <div className="profile-side">
          <SectionCard title="Your card" subtitle="How you appear in Finora">
            <div className="profile-card-row">
              <Avatar name={previewName} color={color} size="lg" />
              <div className="profile-card-copy">
                <p className="profile-card-name">{previewName}</p>
                <p className="profile-card-role">{form.watch("role") || profile.role}</p>
                <div className="profile-card-badges">
                  <Badge variant="accent">Demo workspace</Badge>
                  <Badge variant="neutral">Local data</Badge>
                </div>
              </div>
            </div>
            <div className="profile-card-meta">
              <div className="profile-card-meta-row">
                <User className="icon-xs" /> {form.watch("email") || profile.email}
              </div>
              <div className="profile-card-meta-row">
                <MapPin className="icon-xs" /> {form.watch("timezone") || profile.timezone}
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Shortcuts" subtitle="Fine-tune your workspace">
            <div className="profile-shortcuts">
              {[
                { label: "Preferences", description: "Theme, currency, dates and privacy", href: "/preferences", icon: SlidersHorizontal },
                { label: "Security", description: "Password, sessions and 2FA", href: "/settings/security", icon: ShieldCheck },
                { label: "Notification settings", description: "Choose what reaches you", href: "/settings/notifications", icon: Bell },
                { label: "Connected accounts", description: "Manage demo bank links", href: "/settings/connected-accounts", icon: Link2 },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group list-row"
                >
                  <span className="profile-shortcut-icon">
                    <item.icon className="icon-sm" />
                  </span>
                  <span className="profile-shortcut-copy">
                    <span className="profile-shortcut-title">{item.label}</span>
                    <span className="profile-shortcut-description">{item.description}</span>
                  </span>
                  <ArrowUpRight className="profile-shortcut-arrow" />
                </Link>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
