"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { Gift, Home, Laptop, Plane, Save, Shield, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import type { Goal } from "@/lib/types";
import { cn } from "@/lib/utils";

const COLORS = ["#8FB94E", "#5F8A76", "#D98E7A", "#F0B67F", "#C9A6D8", "#9DB7C9"];

const ICONS = [
  { value: "target", label: "Target", icon: Target },
  { value: "shield", label: "Safety", icon: Shield },
  { value: "plane", label: "Travel", icon: Plane },
  { value: "laptop", label: "Tech", icon: Laptop },
  { value: "home", label: "Home", icon: Home },
  { value: "gift", label: "Gift", icon: Gift },
] as const;

const schema = z.object({
  name: z.string().trim().min(2, "Name this goal."),
  target: z
    .string()
    .min(1, "Enter a target.")
    .refine((value) => Number(value) > 0, "Target must be greater than zero."),
  deadline: z.string().min(1, "Choose a deadline."),
  color: z.string(),
  icon: z.enum(["target", "shield", "plane", "laptop", "home", "gift"]),
  emergencyFund: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export function GoalForm({
  goal,
  onSaved,
  onCancel,
}: {
  goal?: Goal | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const addGoal = useFinanceStore((state) => state.addGoal);
  const updateGoal = useFinanceStore((state) => state.updateGoal);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: goal
      ? {
          name: goal.name,
          target: String(goal.target),
          deadline: format(new Date(goal.deadline), "yyyy-MM-dd"),
          color: goal.color,
          icon: (goal.icon as FormValues["icon"]) ?? "target",
          emergencyFund: Boolean(goal.emergencyFund),
        }
      : {
          name: "",
          target: "",
          deadline: format(new Date(new Date().getFullYear() + 1, 0, 1), "yyyy-MM-dd"),
          color: COLORS[0],
          icon: "target" as const,
          emergencyFund: false,
        },
  });
  const color = form.watch("color");
  const icon = form.watch("icon");
  const emergency = form.watch("emergencyFund");

  const onSubmit = (values: FormValues) => {
    const payload = {
      name: values.name.trim(),
      target: Number(values.target),
      deadline: new Date(`${values.deadline}T12:00:00`).toISOString(),
      color: values.color,
      icon: values.icon,
      emergencyFund: values.emergencyFund,
    };
    if (goal) {
      updateGoal(goal.id, { ...payload, contributions: goal.contributions });
      toast.success("Goal updated");
    } else {
      addGoal({ ...payload, contributions: [] });
      toast.success("Goal created", "Add a contribution whenever you save toward it.");
    }
    onSaved();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="fin-space-y-4">
      <Field label="Goal name" error={form.formState.errors.name?.message}>
        <Input placeholder="e.g. Japan trip" {...form.register("name")} />
      </Field>
      <div className="fin-grid fin-grid-cols-2 fin-gap-3">
        <Field label="Target amount" error={form.formState.errors.target?.message}>
          <Input type="number" min="0" step="0.01" placeholder="0.00" {...form.register("target")} />
        </Field>
        <Field label="Deadline" error={form.formState.errors.deadline?.message}>
          <Input type="date" {...form.register("deadline")} />
        </Field>
      </div>

      <Field label="Icon">
        <div className="fin-flex fin-flex-wrap fin-gap-2">
          {ICONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => form.setValue("icon", option.value)}
              aria-label={option.label}
              aria-pressed={icon === option.value}
              className={cn(
                "fin-flex fin-h-9 fin-w-9 fin-items-center fin-justify-center fin-rounded-xl fin-border fin-transition",
                icon === option.value
                  ? "fin-border-ink fin-bg-ink fin-text-bg"
                  : "fin-border-ink-10 fin-bg-ink-0-03 fin-text-muted fin-hover-text-ink",
              )}
            >
              <option.icon className="fin-h-4 fin-w-4" />
            </button>
          ))}
        </div>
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
              className={cn(
                "fin-h-8 fin-w-8 fin-rounded-full fin-border-2 fin-transition",
                color === swatch ? "fin-border-ink" : "fin-border-transparent fin-hover-scale-110",
              )}
              style={{ backgroundColor: swatch }}
            />
          ))}
        </div>
      </Field>

      <div className="fin-rounded-2xl fin-bg-ink-0-03 fin-p-3">
        <Switch
          checked={emergency}
          onCheckedChange={(checked) => form.setValue("emergencyFund", checked)}
          label="Emergency fund"
          description="Featured at the top of Savings with runway tracking."
        />
      </div>

      <div className="fin-flex fin-items-center fin-justify-end fin-gap-2 fin-border-t fin-border-ink-0-06 fin-pt-4">
        <Button type="button" variant="soft" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          <Save className="fin-h-3-5 fin-w-3-5" /> {goal ? "Save changes" : "Create goal"}
        </Button>
      </div>
    </form>
  );
}
