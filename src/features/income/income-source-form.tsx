"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import type { IncomeSource } from "@/lib/types";

const COLORS = ["#5F8A76", "#8FB94E", "#F0B67F", "#D98E7A", "#C9A6D8", "#9DB7C9"];

const schema = z.object({
  name: z.string().trim().min(2, "Name this income source."),
  type: z.enum(["salary", "freelance", "dividends", "rental", "other"]),
  amount: z
    .string()
    .min(1, "Enter an amount.")
    .refine((value) => Number(value) > 0, "Amount must be greater than zero."),
  frequency: z.enum(["monthly", "biweekly", "quarterly", "yearly"]),
  nextDate: z.string().min(1, "Choose the next date."),
  accountId: z.string().min(1, "Choose where it lands."),
  active: z.boolean(),
  color: z.string(),
});

type FormValues = z.infer<typeof schema>;

export function IncomeSourceForm({
  source,
  onSaved,
  onCancel,
}: {
  source?: IncomeSource | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const accounts = useFinanceStore((state) => state.accounts);
  const addSource = useFinanceStore((state) => state.addIncomeSource);
  const updateSource = useFinanceStore((state) => state.updateIncomeSource);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: source
      ? {
          name: source.name,
          type: source.type,
          amount: String(source.amount),
          frequency: source.frequency,
          nextDate: format(new Date(source.nextDate), "yyyy-MM-dd"),
          accountId: source.accountId,
          active: source.active,
          color: source.color,
        }
      : {
          name: "",
          type: "salary",
          amount: "",
          frequency: "monthly",
          nextDate: format(new Date(), "yyyy-MM-dd"),
          accountId: accounts[0]?.id ?? "",
          active: true,
          color: COLORS[0],
        },
  });
  const color = form.watch("color");

  const onSubmit = (values: FormValues) => {
    const payload = {
      name: values.name.trim(),
      type: values.type,
      amount: Number(values.amount),
      frequency: values.frequency,
      nextDate: new Date(`${values.nextDate}T12:00:00`).toISOString(),
      accountId: values.accountId,
      active: values.active,
      color: values.color,
    };
    if (source) {
      updateSource(source.id, payload);
      toast.success("Income source updated");
    } else {
      addSource(payload);
      toast.success("Income source added", "You can record income from it anytime.");
    }
    onSaved();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="fin-space-y-4">
      <Field label="Source name" error={form.formState.errors.name?.message}>
        <Input placeholder="e.g. TechNova salary" {...form.register("name")} />
      </Field>
      <div className="fin-grid fin-grid-cols-2 fin-gap-3">
        <Field label="Type">
          <Select {...form.register("type")}>
            <option value="salary">Salary</option>
            <option value="freelance">Freelance</option>
            <option value="dividends">Dividends</option>
            <option value="rental">Rental</option>
            <option value="other">Other</option>
          </Select>
        </Field>
        <Field label="Frequency">
          <Select {...form.register("frequency")}>
            <option value="monthly">Monthly</option>
            <option value="biweekly">Biweekly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
          </Select>
        </Field>
      </div>
      <div className="fin-grid fin-grid-cols-2 fin-gap-3">
        <Field label="Amount" error={form.formState.errors.amount?.message}>
          <Input type="number" min="0" step="0.01" placeholder="0.00" {...form.register("amount")} />
        </Field>
        <Field label="Next date" error={form.formState.errors.nextDate?.message}>
          <Input type="date" {...form.register("nextDate")} />
        </Field>
      </div>
      <Field label="Deposit account" error={form.formState.errors.accountId?.message}>
        <Select {...form.register("accountId")}>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Color">
        <div className="fin-flex fin-flex-wrap fin-items-center fin-gap-2">
          {COLORS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => form.setValue("color", swatch)}
              aria-label={`Use color ${swatch}`}
              aria-pressed={color === swatch}
              className={`fin-h-8 fin-w-8 fin-rounded-full fin-border-2 fin-transition ${color === swatch ? "border-ink" : "border-transparent hover:scale-110"}`}
              style={{ backgroundColor: swatch }}
            />
          ))}
        </div>
      </Field>
      <div className="fin-rounded-2xl fin-bg-ink-0-03 fin-p-3">
        <Switch
          checked={form.watch("active")}
          onCheckedChange={(checked) => form.setValue("active", checked)}
          label="Active source"
          description="Paused sources stay in your history but can't be received."
        />
      </div>

      <div className="fin-flex fin-items-center fin-justify-end fin-gap-2 fin-border-t fin-border-ink-0-06 fin-pt-4">
        <Button type="button" variant="soft" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          <Save className="fin-h-3-5 fin-w-3-5" /> {source ? "Save changes" : "Add source"}
        </Button>
      </div>
    </form>
  );
}
