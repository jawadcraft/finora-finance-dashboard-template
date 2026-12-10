"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import { EXPENSE_CATEGORIES } from "@/lib/categories";
import type { Budget } from "@/lib/types";
import { cn } from "@/lib/utils";

const COLORS = ["#8FB94E", "#5F8A76", "#D98E7A", "#F0B67F", "#C9A6D8", "#9DB7C9"];

const schema = z.object({
  name: z.string().trim().min(2, "Name this budget."),
  category: z.string().min(1, "Choose a category."),
  limit: z
    .string()
    .min(1, "Enter a limit.")
    .refine((value) => Number(value) > 0, "Limit must be greater than zero."),
  period: z.enum(["monthly", "yearly"]),
  color: z.string(),
});

type FormValues = z.infer<typeof schema>;

export function BudgetForm({
  budget,
  onSaved,
  onCancel,
}: {
  budget?: Budget | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const addBudget = useFinanceStore((state) => state.addBudget);
  const updateBudget = useFinanceStore((state) => state.updateBudget);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: budget
      ? {
          name: budget.name,
          category: budget.category,
          limit: String(budget.limit),
          period: budget.period,
          color: budget.color,
        }
      : {
          name: "",
          category: EXPENSE_CATEGORIES[0].name,
          limit: "",
          period: "monthly",
          color: COLORS[0],
        },
  });
  const color = form.watch("color");

  const onSubmit = (values: FormValues) => {
    const payload = {
      name: values.name.trim(),
      category: values.category,
      limit: Number(values.limit),
      period: values.period,
      color: values.color,
    };
    if (budget) {
      updateBudget(budget.id, payload);
      toast.success("Budget updated", "Progress recalculated from your transactions.");
    } else {
      addBudget(payload);
      toast.success("Budget created", "Spending in this category now counts against it.");
    }
    onSaved();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="fin-space-y-4">
      <Field label="Budget name" error={form.formState.errors.name?.message}>
        <Input placeholder="e.g. Dining out" {...form.register("name")} />
      </Field>
      <Field label="Category" error={form.formState.errors.category?.message}>
        <Select {...form.register("category")}>
          {EXPENSE_CATEGORIES.map((category) => (
            <option key={category.name} value={category.name}>
              {category.name}
            </option>
          ))}
        </Select>
      </Field>
      <div className="fin-grid fin-grid-cols-2 fin-gap-3">
        <Field label="Limit" error={form.formState.errors.limit?.message}>
          <Input type="number" min="0" step="0.01" placeholder="0.00" {...form.register("limit")} />
        </Field>
        <Field label="Period">
          <Select {...form.register("period")}>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </Select>
        </Field>
      </div>
      <Field label="Color">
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
          <Save className="fin-h-3-5 fin-w-3-5" /> {budget ? "Save changes" : "Create budget"}
        </Button>
      </div>
    </form>
  );
}
