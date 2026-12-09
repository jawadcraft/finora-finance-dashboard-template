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
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="flex items-center gap-3 rounded-2xl bg-accent/15 p-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: goal.color }}>
          <PiggyBank className="h-4 w-4 text-[#14201A]" />
        </span>
        <div>
          <p className="text-[11px] font-bold text-ink">{goal.name}</p>
          <p className="text-[9px] text-muted">Add to your progress</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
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

      <p className="rounded-2xl bg-ink/[0.03] p-3 text-[9px] leading-4 text-muted">
        Contributions update goal progress only. To actually move the money, use the transfer tool
        on the Accounts page.
      </p>

      <div className="flex items-center justify-end gap-2 border-t border-ink/[0.06] pt-4">
        <Button type="button" variant="soft" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          <Save className="h-3.5 w-3.5" /> Add contribution
        </Button>
      </div>
    </form>
  );
}
