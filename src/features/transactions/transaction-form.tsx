"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format, parseISO } from "date-fns";
import { ArrowLeftRight, ArrowDownLeft, ArrowUpRight, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, getCategory } from "@/lib/categories";
import type { Transaction, TransactionInput } from "@/lib/types";

const schema = z
  .object({
    type: z.enum(["expense", "income", "transfer"]),
    description: z.string().trim().min(2, "Give this transaction a short description."),
    merchant: z.string().optional(),
    amount: z
      .string()
      .min(1, "Enter an amount.")
      .refine((value) => Number(value) > 0, "Amount must be greater than zero."),
    date: z.string().min(1, "Choose a date."),
    category: z.string().min(1, "Choose a category."),
    subcategory: z.string().optional(),
    accountId: z.string().min(1, "Choose an account."),
    toAccountId: z.string().optional(),
    status: z.enum(["cleared", "pending"]),
    notes: z.string().optional(),
    recurring: z.boolean().optional(),
  })
  .superRefine((values, context) => {
    if (values.type === "transfer") {
      if (!values.toAccountId) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["toAccountId"],
          message: "Choose the destination account.",
        });
      }
      if (values.toAccountId && values.toAccountId === values.accountId) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["toAccountId"],
          message: "Choose a different destination account.",
        });
      }
    }
  });

type FormValues = z.infer<typeof schema>;

export function TransactionForm({
  transaction,
  onSaved,
  onCancel,
}: {
  transaction?: Transaction | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const accounts = useFinanceStore((state) => state.accounts);
  const addTransaction = useFinanceStore((state) => state.addTransaction);
  const updateTransaction = useFinanceStore((state) => state.updateTransaction);

  const defaultValues: FormValues = transaction
    ? {
        type: transaction.type,
        description: transaction.description,
        merchant: transaction.merchant ?? "",
        amount: String(transaction.amount),
        date: format(parseISO(transaction.date), "yyyy-MM-dd"),
        category: transaction.category,
        subcategory: transaction.subcategory ?? "",
        accountId: transaction.accountId,
        toAccountId: transaction.toAccountId ?? "",
        status: transaction.status,
        notes: transaction.notes ?? "",
        recurring: transaction.recurring ?? false,
      }
    : {
        type: "expense",
        description: "",
        merchant: "",
        amount: "",
        date: format(new Date(), "yyyy-MM-dd"),
        category: "Groceries",
        subcategory: "",
        accountId: accounts[0]?.id ?? "",
        toAccountId: "",
        status: "cleared",
        notes: "",
        recurring: false,
      };

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });
  const type = form.watch("type");
  const category = form.watch("category");
  const subcategories = getCategory(category).subcategories;

  const categoryOptions: { name: string }[] =
    type === "transfer"
      ? [{ name: "Transfer" }]
      : type === "income"
        ? INCOME_CATEGORIES
        : EXPENSE_CATEGORIES;

  const changeType = (value: string) => {
    const next = value as FormValues["type"];
    form.setValue("type", next);
    form.setValue(
      "category",
      next === "transfer" ? "Transfer" : next === "income" ? "Salary" : "Groceries",
    );
    form.setValue("subcategory", "");
    if (next !== "transfer") form.setValue("toAccountId", "");
  };

  const onSubmit = (values: FormValues) => {
    const payload: TransactionInput = {
      type: values.type,
      description: values.description.trim(),
      merchant: values.merchant?.trim() || undefined,
      amount: Number(values.amount),
      date: new Date(`${values.date}T12:00:00`).toISOString(),
      category: values.category,
      subcategory: values.subcategory || undefined,
      accountId: values.accountId,
      toAccountId: values.type === "transfer" ? values.toAccountId : undefined,
      status: values.status,
      notes: values.notes?.trim() || undefined,
      recurring: values.recurring,
    };

    if (transaction) {
      updateTransaction(transaction.id, payload);
      toast.success("Transaction updated", "Account balances and reports were recalculated.");
    } else {
      addTransaction(payload);
      toast.success("Transaction added", "Account balances and reports were recalculated.");
    }
    onSaved();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="fin-space-y-4">
      <Tabs
        items={[
          { value: "expense", label: "Expense", icon: ArrowUpRight },
          { value: "income", label: "Income", icon: ArrowDownLeft },
          { value: "transfer", label: "Transfer", icon: ArrowLeftRight },
        ]}
        value={type}
        onValueChange={changeType}
        fullWidth
      />

      <div className="fin-grid fin-grid-cols-2 fin-gap-3">
        <Field label="Amount" error={form.formState.errors.amount?.message} htmlFor="tx-amount">
          <Input
            id="tx-amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            placeholder="0.00"
            {...form.register("amount")}
          />
        </Field>
        <Field label="Date" error={form.formState.errors.date?.message} htmlFor="tx-date">
          <Input id="tx-date" type="date" {...form.register("date")} />
        </Field>
      </div>

      <Field label="Description" error={form.formState.errors.description?.message} htmlFor="tx-description">
        <Input
          id="tx-description"
          placeholder="e.g. Whole Foods grocery run"
          {...form.register("description")}
        />
      </Field>

      <div className="fin-grid fin-grid-cols-2 fin-gap-3">
        <Field label="Category" error={form.formState.errors.category?.message}>
          <Select
            value={category}
            onChange={(event) => {
              form.setValue("category", event.target.value);
              form.setValue("subcategory", "");
            }}
          >
            {categoryOptions.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Subcategory">
          <Select
            {...form.register("subcategory")}
            disabled={subcategories.length === 0}
          >
            <option value="">Optional</option>
            {subcategories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="fin-grid fin-grid-cols-2 fin-gap-3">
        <Field label={type === "transfer" ? "From account" : "Account"} error={form.formState.errors.accountId?.message}>
          <Select {...form.register("accountId")}>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </Select>
        </Field>
        {type === "transfer" ? (
          <Field label="To account" error={form.formState.errors.toAccountId?.message}>
            <Select {...form.register("toAccountId")}>
              <option value="">Choose account</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </Select>
          </Field>
        ) : (
          <Field label="Status">
            <Select {...form.register("status")}>
              <option value="cleared">Cleared</option>
              <option value="pending">Pending</option>
            </Select>
          </Field>
        )}
      </div>

      {type === "transfer" ? (
        <Field label="Status">
          <Select {...form.register("status")}>
            <option value="cleared">Cleared</option>
            <option value="pending">Pending</option>
          </Select>
        </Field>
      ) : null}

      <Field label="Merchant (optional)">
        <Input placeholder="Who was paid?" {...form.register("merchant")} />
      </Field>

      <Field label="Notes (optional)">
        <Textarea rows={3} placeholder="Anything worth remembering?" {...form.register("notes")} />
      </Field>

      <div className="fin-rounded-2xl fin-bg-ink-0-03 fin-p-3">
        <Switch
          checked={Boolean(form.watch("recurring"))}
          onCheckedChange={(checked) => form.setValue("recurring", checked)}
          label="Recurring transaction"
          description="Mark it so you can spot repeat payments later."
        />
      </div>

      <div className="fin-flex fin-items-center fin-justify-end fin-gap-2 fin-border-t fin-border-ink-0-06 fin-pt-4">
        <Button type="button" variant="soft" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" loading={form.formState.isSubmitting}>
          <Save className="fin-h-3-5 fin-w-3-5" />
          {transaction ? "Save changes" : "Add transaction"}
        </Button>
      </div>
    </form>
  );
}
