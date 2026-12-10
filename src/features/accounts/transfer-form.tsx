"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";

const schema = z
  .object({
    fromAccountId: z.string().min(1, "Choose the source account."),
    toAccountId: z.string().min(1, "Choose the destination account."),
    amount: z
      .string()
      .min(1, "Enter an amount.")
      .refine((value) => Number(value) > 0, "Amount must be greater than zero."),
    date: z.string().min(1, "Choose a date."),
    description: z.string().optional(),
    notes: z.string().optional(),
  })
  .refine((values) => values.fromAccountId !== values.toAccountId, {
    path: ["toAccountId"],
    message: "Choose two different accounts.",
  });

type FormValues = z.infer<typeof schema>;

export function TransferForm({ onDone }: { onDone?: () => void }) {
  const accounts = useFinanceStore((state) => state.accounts);
  const transfer = useFinanceStore((state) => state.transfer);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fromAccountId: accounts[0]?.id ?? "",
      toAccountId: accounts[1]?.id ?? "",
      amount: "",
      date: format(new Date(), "yyyy-MM-dd"),
      description: "",
      notes: "",
    },
  });

  const onSubmit = (values: FormValues) => {
    const result = transfer({
      fromAccountId: values.fromAccountId,
      toAccountId: values.toAccountId,
      amount: Number(values.amount),
      date: new Date(`${values.date}T12:00:00`).toISOString(),
      description: values.description,
      notes: values.notes,
    });
    if (!result) {
      toast.error("Transfer failed", "Check the accounts and amount and try again.");
      return;
    }
    toast.success("Transfer recorded", "Both account balances were updated.");
    form.reset({
      fromAccountId: values.fromAccountId,
      toAccountId: values.toAccountId,
      amount: "",
      date: format(new Date(), "yyyy-MM-dd"),
      description: "",
      notes: "",
    });
    onDone?.();
  };

  if (accounts.length < 2) {
    return (
      <div className="fin-rounded-2xl fin-bg-sand-30 fin-p-4 fin-text-xs fin-leading-5 fin-text-muted">
        You need at least two accounts to transfer money. Add another account first.
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="fin-space-y-4">
      <div className="fin-grid fin-gap-3 fin-sm-grid-cols-2">
        <Field label="From account" error={form.formState.errors.fromAccountId?.message}>
          <Select {...form.register("fromAccountId")}>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="To account" error={form.formState.errors.toAccountId?.message}>
          <Select {...form.register("toAccountId")}>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="fin-grid fin-gap-3 fin-sm-grid-cols-2">
        <Field label="Amount" error={form.formState.errors.amount?.message}>
          <Input type="number" min="0" step="0.01" placeholder="0.00" {...form.register("amount")} />
        </Field>
        <Field label="Date" error={form.formState.errors.date?.message}>
          <Input type="date" {...form.register("date")} />
        </Field>
      </div>

      <Field label="Description (optional)">
        <Input placeholder="e.g. Move to savings" {...form.register("description")} />
      </Field>
      <Field label="Notes (optional)">
        <Textarea rows={2} placeholder="Anything to remember?" {...form.register("notes")} />
      </Field>

      <Button type="submit" size="sm" className="fin-w-full fin-gap-1-5">
        <ArrowLeftRight className="fin-h-3-5 fin-w-3-5" /> Transfer money
      </Button>
    </form>
  );
}
