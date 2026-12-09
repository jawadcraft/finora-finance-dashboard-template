"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { useMoney } from "@/components/finance/money";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import type { Holding } from "@/lib/types";

const schema = z.object({
  symbol: z.string().trim().min(1, "Add a ticker.").max(10),
  name: z.string().trim().min(2, "Name this asset."),
  assetType: z.enum(["stock", "etf", "fund", "bond", "crypto"]),
  shares: z
    .string()
    .min(1, "Enter shares.")
    .refine((value) => Number(value) > 0, "Shares must be greater than zero."),
  avgCost: z
    .string()
    .min(1, "Enter the average cost.")
    .refine((value) => Number(value) >= 0, "Use a positive number."),
  price: z
    .string()
    .min(1, "Enter the current price.")
    .refine((value) => Number(value) > 0, "Price must be greater than zero."),
  sector: z.string().trim().min(2, "Add a sector or category."),
});

type FormValues = z.infer<typeof schema>;

export function HoldingForm({
  holding,
  onSaved,
  onCancel,
}: {
  holding?: Holding | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const addHolding = useFinanceStore((state) => state.addHolding);
  const updateHolding = useFinanceStore((state) => state.updateHolding);
  const money = useMoney();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: holding
      ? {
          symbol: holding.symbol,
          name: holding.name,
          assetType: holding.assetType,
          shares: String(holding.shares),
          avgCost: String(holding.avgCost),
          price: String(holding.price),
          sector: holding.sector,
        }
      : {
          symbol: "",
          name: "",
          assetType: "stock",
          shares: "",
          avgCost: "",
          price: "",
          sector: "",
        },
  });
  const shares = Number(form.watch("shares")) || 0;
  const price = Number(form.watch("price")) || 0;
  const value = shares * price;

  const onSubmit = (values: FormValues) => {
    const payload = {
      symbol: values.symbol.trim().toUpperCase(),
      name: values.name.trim(),
      assetType: values.assetType,
      shares: Number(values.shares),
      avgCost: Number(values.avgCost),
      price: Number(values.price),
      sector: values.sector.trim(),
    };
    if (holding) {
      updateHolding(holding.id, payload);
      toast.success("Holding updated");
    } else {
      addHolding(payload);
      toast.success("Holding added", "Your allocation and P/L were recalculated.");
    }
    onSaved();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Ticker" error={form.formState.errors.symbol?.message}>
          <Input placeholder="VTI" maxLength={10} {...form.register("symbol")} />
        </Field>
        <Field label="Asset type">
          <Select {...form.register("assetType")}>
            <option value="stock">Stock</option>
            <option value="etf">ETF</option>
            <option value="fund">Fund</option>
            <option value="bond">Bond</option>
            <option value="crypto">Crypto</option>
          </Select>
        </Field>
      </div>
      <Field label="Asset name" error={form.formState.errors.name?.message}>
        <Input placeholder="e.g. Vanguard Total Stock Market ETF" {...form.register("name")} />
      </Field>
      <Field label="Sector / category" error={form.formState.errors.sector?.message}>
        <Input placeholder="e.g. Technology" {...form.register("sector")} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Shares" error={form.formState.errors.shares?.message}>
          <Input type="number" step="any" min="0" placeholder="0" {...form.register("shares")} />
        </Field>
        <Field label="Average cost" error={form.formState.errors.avgCost?.message}>
          <Input type="number" step="0.01" min="0" placeholder="0.00" {...form.register("avgCost")} />
        </Field>
      </div>
      <Field label="Current price" error={form.formState.errors.price?.message}>
        <Input type="number" step="0.01" min="0" placeholder="0.00" {...form.register("price")} />
      </Field>

      <div className="flex items-center justify-between rounded-2xl bg-ink/[0.03] px-3 py-2.5">
        <span className="text-[10px] font-semibold text-muted">Position value</span>
        <span className="money text-sm font-extrabold text-ink">{money(value)}</span>
      </div>
      <p className="text-[9px] leading-4 text-muted">
        Prices are sample values you enter yourself. Finora does not connect to a live market feed.
      </p>

      <div className="flex items-center justify-end gap-2 border-t border-ink/[0.06] pt-4">
        <Button type="button" variant="soft" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          <Save className="h-3.5 w-3.5" /> {holding ? "Save changes" : "Add holding"}
        </Button>
      </div>
    </form>
  );
}
