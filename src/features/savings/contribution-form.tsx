"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { PiggyBank, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import type { Goal } from "@/lib/types";

const schema = z.object({
  amount: z
    .string()
    .min(1, "Enter an amount.")
    .refine((value) => Number(value) > 0, "Amount must be greater than zero."),
  date: z.string().min(1, "Choose a date."),
  accountId: z.string().optional(),
  note: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function ContributionForm({
  goal,
  onSaved,
  onCancel,
}: {
  goal: Goal;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const accounts = useFinanceStore((state) => state.accounts);
  const contribute = useFinanceStore((state) => state.contributeToGoal);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: "",
      date: format(new Date(), "yyyy-MM-dd"),
      accountId: "",
      note: "",
    },
  });

  const onSubmit = (values: FormValues) => {
    contribute(goal.id, {
      amount: Number(values.amount),
      date: new Date(`${values.date}T12:00:00`).toISOString(),
      accountId: values.accountId || undefined,
      note: values.note?.trim() || undefined,
    });
    toast.success("Contribution added", `Progress on ${goal.name} was updated.`);
    onSaved();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="form-stack">
      <div className="contribution-preview">
        <span className="contribution-preview-icon" style={{ backgroundColor: goal.color }}>
          <PiggyBank />
        </span>
        <div>
          <p className="contribution-preview-name">{goal.name}</p>
          <p className="contribution-preview-hint">Add to your progress</p>
        </div>
      </div>

      <div className="form-grid-2">
        <Field label="Amount" error={form.formState.errors.amount?.message}>
          <Input type="number" min="0" step="0.01" placeholder="0.00" {...form.register("amount")} />
        </Field>
        <Field label="Date" error={form.formState.errors.date?.message}>
          <Input type="date" {...form.register("date")} />
        </Field>
      </div>

      <Field label="Earmark from account (optional)" hint="For your own reference. This doesn't move money.">
        <Select {...form.register("accountId")}>
          <option value="">No account</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Note (optional)">
        <Textarea rows={2} placeholder="e.g. Monthly savings" {...form.register("note")} />
      </Field>

      <p className="form-note form-note-caption">
        Contributions update goal progress only. To actually move the money, use the transfer tool
        on the Accounts page.
      </p>

      <div className="form-actions">
        <Button type="button" variant="soft" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          <Save className="icon-sm" /> Add contribution
        </Button>
      </div>
    </form>
  );
}
