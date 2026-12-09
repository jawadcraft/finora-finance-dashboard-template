"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format, parseISO } from "date-fns";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import { EXPENSE_CATEGORIES } from "@/lib/categories";
import type { Bill } from "@/lib/types";
import { cn } from "@/lib/utils";

const COLORS = ["#8FB94E", "#5F8A76", "#D98E7A", "#F0B67F", "#C9A6D8", "#9DB7C9"];

const schema = z.object({
  name: z.string().trim().min(2, "Name this bill."),
  amount: z
    .string()
    .min(1, "Enter an amount.")
    .refine((value) => Number(value) > 0, "Amount must be greater than zero."),
  dueDate: z.string().min(1, "Choose a due date."),
  frequency: z.enum(["monthly", "yearly", "weekly", "once"]),
  category: z.string().min(1, "Choose a category."),
  accountId: z.string().min(1, "Choose an account."),
  kind: z.enum(["bill", "subscription"]),
  autopay: z.boolean(),
  reminders: z.boolean(),
  color: z.string(),
});

type FormValues = z.infer<typeof schema>;

export function BillForm({
  bill,
  onSaved,
  onCancel,
}: {
  bill?: Bill | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const accounts = useFinanceStore((state) => state.accounts);
  const addBill = useFinanceStore((state) => state.addBill);
  const updateBill = useFinanceStore((state) => state.updateBill);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: bill
      ? {
          name: bill.name,
          amount: String(bill.amount),
          dueDate: format(parseISO(bill.dueDate), "yyyy-MM-dd"),
          frequency: bill.frequency,
          category: bill.category,
          accountId: bill.accountId,
          kind: bill.kind,
          autopay: bill.autopay,
          reminders: bill.reminders,
          color: bill.color,
        }
      : {
          name: "",
          amount: "",
          dueDate: format(new Date(), "yyyy-MM-dd"),
          frequency: "monthly",
          category: "Utilities",
          accountId: accounts[0]?.id ?? "",
          kind: "bill",
          autopay: false,
          reminders: true,
          color: COLORS[0],
        },
  });
  const color = form.watch("color");

  const onSubmit = (values: FormValues) => {
    const payload = {
      name: values.name.trim(),
      amount: Number(values.amount),
      dueDate: new Date(`${values.dueDate}T12:00:00`).toISOString(),
      frequency: values.frequency,
      category: values.category,
      accountId: values.accountId,
      kind: values.kind,
      autopay: values.autopay,
      reminders: values.reminders,
      color: values.color,
    };
    if (bill) {
      updateBill(bill.id, payload);
      toast.success("Bill updated");
    } else {
      addBill(payload);
      toast.success("Bill added", "It now appears in your payment schedule.");
    }
    onSaved();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Field label="Name" error={form.formState.errors.name?.message}>
        <Input placeholder="e.g. Internet" {...form.register("name")} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Amount" error={form.formState.errors.amount?.message}>
          <Input type="number" min="0" step="0.01" placeholder="0.00" {...form.register("amount")} />
        </Field>
        <Field label="Due date" error={form.formState.errors.dueDate?.message}>
          <Input type="date" {...form.register("dueDate")} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Type">
          <Select {...form.register("kind")}>
            <option value="bill">Bill</option>
            <option value="subscription">Subscription</option>
          </Select>
        </Field>
        <Field label="Frequency">
          <Select {...form.register("frequency")}>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
            <option value="weekly">Weekly</option>
            <option value="once">One time</option>
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Category">
          <Select {...form.register("category")}>
            {EXPENSE_CATEGORIES.map((category) => (
              <option key={category.name} value={category.name}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Pay from">
          <Select {...form.register("accountId")}>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Color">
        <div className="flex flex-wrap items-center gap-2">
          {COLORS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => form.setValue("color", swatch)}
              aria-label={`Use color ${swatch}`}
              aria-pressed={color === swatch}
              className={cn(
                "h-8 w-8 rounded-full border-2 transition",
                color === swatch ? "border-ink" : "border-transparent hover:scale-110",
              )}
              style={{ backgroundColor: swatch }}
            />
          ))}
        </div>
      </Field>

      <div className="space-y-3 rounded-2xl bg-ink/[0.03] p-3">
        <Switch
          checked={form.watch("autopay")}
          onCheckedChange={(checked) => form.setValue("autopay", checked)}
          label="Autopay"
          description="Label this commitment as automatic."
        />
        <Switch
          checked={form.watch("reminders")}
          onCheckedChange={(checked) => form.setValue("reminders", checked)}
          label="Reminders"
          description="Show it in your reminders and notification settings."
        />
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-ink/[0.06] pt-4">
        <Button type="button" variant="soft" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          <Save className="h-3.5 w-3.5" /> {bill ? "Save changes" : "Add bill"}
        </Button>
      </div>
    </form>
  );
}
