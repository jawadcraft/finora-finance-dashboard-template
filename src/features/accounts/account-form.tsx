"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Landmark, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import { ACCOUNT_TYPE_LABEL } from "@/lib/categories";
import type { Account, AccountType } from "@/lib/types";
import { cn } from "@/lib/utils";

const COLORS = ["#8FB94E", "#5F8A76", "#D98E7A", "#F0B67F", "#C9A6D8", "#9DB7C9"];

const schema = z.object({
  name: z.string().trim().min(2, "Give the account a name."),
  institution: z.string().trim().min(2, "Where is this account held?"),
  type: z.enum(["checking", "savings", "cash", "credit", "investment"]),
  last4: z.string().trim().min(2, "Add the last digits or a short label.").max(8),
  openingBalance: z
    .string()
    .min(1, "Enter an opening balance.")
    .refine((value) => !Number.isNaN(Number(value)), "Use a valid number."),
  color: z.string(),
});

type FormValues = z.infer<typeof schema>;

export function AccountForm({
  account,
  onSaved,
  onCancel,
}: {
  account?: Account | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const addAccount = useFinanceStore((state) => state.addAccount);
  const updateAccount = useFinanceStore((state) => state.updateAccount);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: account
      ? {
          name: account.name,
          institution: account.institution,
          type: account.type,
          last4: account.last4,
          openingBalance: String(account.openingBalance),
          color: account.color,
        }
      : {
          name: "",
          institution: "",
          type: "checking",
          last4: "",
          openingBalance: "0",
          color: COLORS[0],
        },
  });

  const color = form.watch("color");

  const onSubmit = (values: FormValues) => {
    const payload = {
      name: values.name.trim(),
      institution: values.institution.trim(),
      type: values.type as AccountType,
      last4: values.last4.trim().toUpperCase(),
      openingBalance: Number(values.openingBalance),
      color: values.color,
    };
    if (account) {
      updateAccount(account.id, payload);
      toast.success("Account updated", "Balances were recalculated from your ledger.");
    } else {
      addAccount(payload);
      toast.success("Account added", "You can now record transactions against it.");
    }
    onSaved();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="fin-space-y-4">
      <div className="fin-rounded-2xl fin-bg-accent-10 fin-p-3 fin-text-10px fin-leading-5 fin-text-muted">
        <span className="fin-flex fin-items-center fin-gap-1-5 fin-font-bold fin-text-ink">
          <Landmark className="fin-h-3-5 fin-w-3-5" /> How balances work
        </span>
        Current balance = opening balance + every transaction on this account. Editing the opening
        balance shifts the account immediately.
      </div>

      <Field label="Account name" error={form.formState.errors.name?.message}>
        <Input placeholder="e.g. Everyday Checking" {...form.register("name")} />
      </Field>
      <Field label="Institution" error={form.formState.errors.institution?.message}>
        <Input placeholder="e.g. Finora Bank" {...form.register("institution")} />
      </Field>

      <div className="fin-grid fin-grid-cols-2 fin-gap-3">
        <Field label="Account type" error={form.formState.errors.type?.message}>
          <Select {...form.register("type")}>
            {(["checking", "savings", "cash", "credit", "investment"] as AccountType[]).map(
              (type) => (
                <option key={type} value={type}>
                  {ACCOUNT_TYPE_LABEL[type]}
                </option>
              ),
            )}
          </Select>
        </Field>
        <Field label="Last digits / label" error={form.formState.errors.last4?.message}>
          <Input placeholder="4821" maxLength={8} {...form.register("last4")} />
        </Field>
      </div>

      <Field
        label="Opening balance"
        hint="Use a negative number for money owed on a credit card."
        error={form.formState.errors.openingBalance?.message}
      >
        <Input type="number" step="0.01" placeholder="0.00" {...form.register("openingBalance")} />
      </Field>

      <Field label="Account color">
        <div className="fin-flex fin-flex-wrap fin-items-center fin-gap-2">
          {COLORS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => form.setValue("color", swatch)}
              aria-label={`Use color ${swatch}`}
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

      <div className="fin-flex fin-items-center fin-justify-end fin-gap-2 fin-border-t fin-border-ink-0-06 fin-pt-4">
        <Button type="button" variant="soft" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          <Save className="fin-h-3-5 fin-w-3-5" /> {account ? "Save changes" : "Add account"}
        </Button>
      </div>
    </form>
  );
}
