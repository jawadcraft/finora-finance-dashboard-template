"use client";

import { useState } from "react";
import {
  Check,
  Database,
  Download,
  EyeOff,
  LayoutDashboard,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Balance, Money } from "@/components/finance/money";
import { useFinanceStore } from "@/store/finance-store";
import { useIsDark } from "@/hooks/use-is-dark";
import { toast } from "@/store/ui-store";
import { DEFAULT_DASHBOARD_WIDGETS } from "@/lib/defaults";
import { formatDateValue } from "@/lib/format";
import { downloadFile, cn } from "@/lib/utils";
import type { CurrencyCode, DateFormat, ThemeMode } from "@/lib/types";

const THEMES: { value: ThemeMode; label: string; icon: React.ElementType; hint: string }[] = [
  { value: "light", label: "Light", icon: Sun, hint: "Sage paper canvas" },
  { value: "dark", label: "Dark", icon: Moon, hint: "Deep botanical workspace" },
];

export function PreferencesPage() {
  const preferences = useFinanceStore((state) => state.preferences);
  const setPreferences = useFinanceStore((state) => state.setPreferences);
  const resetDemoData = useFinanceStore((state) => state.resetDemoData);
  const isDark = useIsDark();
  const [resetOpen, setResetOpen] = useState(false);

  const exportWorkspace = () => {
    const state = useFinanceStore.getState();
    const payload = {
      exportedAt: new Date().toISOString(),
      note: "Finora demo workspace export. Sample data only.",
      accounts: state.accounts,
      transactions: state.transactions,
      budgets: state.budgets,
      goals: state.goals,
      bills: state.bills,
      holdings: state.holdings,
      watchlist: state.watchlist,
      incomeSources: state.incomeSources,
      notifications: state.notifications,
      activity: state.activity,
      profile: state.profile,
      preferences: state.preferences,
    };
    downloadFile(
      `finora-workspace-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      "application/json",
    );
    toast.success("Workspace exported", "A JSON backup was downloaded.");
  };

  return (
    <div>
      <PageHeader
        title="Preferences"
        description="Make Finora feel like yours. Changes apply instantly and persist locally."
        breadcrumbs={[{ label: "Preferences" }]}
      />

      <div className="space-y-4">
        <SectionCard title="Appearance" subtitle="Theme, motion and navigation density">
          <div className="grid gap-2 sm:grid-cols-2">
            {THEMES.map((theme) => {
              const active = preferences.theme === theme.value;
              return (
                <button
                  key={theme.value}
                  type="button"
                  onClick={() => setPreferences({ theme: theme.value })}
                  aria-pressed={active}
                  className={cn(
                    "rounded-2xl border p-3 text-left transition",
                    active
                      ? "border-accent-strong/60 bg-accent/10"
                      : "border-ink/10 hover:bg-ink/[0.03]",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-20 w-full flex-col justify-between overflow-hidden rounded-xl border border-ink/5 p-2",
                      theme.value === "dark" ? "bg-[#0F1913]" : "bg-[#EEF1E9]",
                    )}
                  >
                    <span className="flex gap-1">
                      <span className={cn("h-14 w-3 rounded-full", theme.value === "light" ? "bg-[#14201A]" : "bg-[#0A120D]")} />
                      <span className="flex flex-1 flex-col gap-1">
                        <span className={cn("h-3 w-8 rounded-full", theme.value === "dark" ? "bg-white/20" : "bg-[#14201A]/10")} />
                        <span className="flex gap-1">
                          <span className={cn("h-8 flex-1 rounded-md", theme.value === "dark" ? "bg-white/10" : "bg-white")} />
                          <span className={cn("h-8 flex-1 rounded-md", theme.value === "dark" ? "bg-white/10" : "bg-white")} />
                        </span>
                      </span>
                    </span>
                  </span>
                  <span className="mt-2 flex items-center justify-between">
                    <span>
                      <span className="flex items-center gap-1 text-[11px] font-bold text-ink">
                        <theme.icon className="h-3 w-3" /> {theme.label}
                      </span>
                      <span className="mt-0.5 block text-[8px] text-muted">{theme.hint}</span>
                    </span>
                    {active ? <Check className="h-3.5 w-3.5 text-accent-strong dark:text-accent" /> : null}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 space-y-3 border-t border-ink/[0.06] pt-4">
            <Switch
              checked={preferences.theme === "system"}
              onCheckedChange={(checked) =>
                setPreferences({ theme: checked ? "system" : isDark ? "dark" : "light" })
              }
              label="Match system appearance"
              description="Follow your device's light or dark setting automatically."
            />
            <Switch
              checked={preferences.reduceMotion}
              onCheckedChange={(checked) => setPreferences({ reduceMotion: checked })}
              label="Reduce motion"
              description="Limit transitions and animated chart changes."
            />
            <Switch
              checked={preferences.sidebarCollapsed}
              onCheckedChange={(checked) => setPreferences({ sidebarCollapsed: checked })}
              label="Collapse sidebar"
              description="Use the compact icon rail on desktop."
            />
          </div>
        </SectionCard>

        <div className="grid gap-4 xl:grid-cols-2">
          <SectionCard title="Regional" subtitle="Currency, dates and week start">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="pref-currency">Currency</label>
                <Select
                  id="pref-currency"
                  value={preferences.currency}
                  onChange={(event) =>
                    setPreferences({ currency: event.target.value as CurrencyCode })
                  }
                >
                  <option value="USD">USD · US Dollar</option>
                  <option value="EUR">EUR · Euro</option>
                  <option value="GBP">GBP · British Pound</option>
                  <option value="PKR">PKR · Pakistani Rupee</option>
                  <option value="AED">AED · UAE Dirham</option>
                </Select>
              </div>
              <div>
                <label className="field-label" htmlFor="pref-date">Date format</label>
                <Select
                  id="pref-date"
                  value={preferences.dateFormat}
                  onChange={(event) =>
                    setPreferences({ dateFormat: event.target.value as DateFormat })
                  }
                >
                  <option value="MMM d, yyyy">Dec 7, 2026</option>
                  <option value="dd MMM yyyy">07 Dec 2026</option>
                  <option value="MM/dd/yyyy">12/07/2026</option>
                </Select>
              </div>
              <div>
                <label className="field-label" htmlFor="pref-week">Week starts on</label>
                <Select
                  id="pref-week"
                  value={String(preferences.weekStartsOn)}
                  onChange={(event) =>
                    setPreferences({ weekStartsOn: Number(event.target.value) as 0 | 1 })
                  }
                >
                  <option value="0">Sunday</option>
                  <option value="1">Monday</option>
                </Select>
              </div>
              <div className="flex flex-col justify-end">
                <div className="rounded-2xl bg-ink/[0.03] px-3 py-2.5">
                  <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-muted">Preview</p>
                  <p className="mt-1 text-sm font-extrabold text-ink">
                    <Money value={12480.55} />
                  </p>
                  <p className="text-[9px] text-muted">
                    {formatDateValue(new Date(), preferences.dateFormat)}
                  </p>
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Privacy & display" subtitle="What the app shows at a glance">
            <div className="space-y-3">
              <Switch
                checked={preferences.hideBalances}
                onCheckedChange={(checked) => setPreferences({ hideBalances: checked })}
                label="Hide balances"
                description="Mask account totals and net worth in public spaces."
              />
              <div className="flex items-center justify-between rounded-2xl bg-ink/[0.03] px-3 py-2.5">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold text-muted">
                  <EyeOff className="h-3 w-3" /> Total balance preview
                </span>
                <Balance value={38250.3} className="text-[11px] font-extrabold text-ink" />
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-ink/[0.03] px-3 py-2.5">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold text-muted">
                  <Zap className="h-3 w-3" /> Motion
                </span>
                <Badge variant={preferences.reduceMotion ? "neutral" : "positive"}>
                  {preferences.reduceMotion ? "Reduced" : "Full"}
                </Badge>
              </div>
            </div>
          </SectionCard>
        </div>

        <SectionCard title="Dashboard layout" subtitle="Widgets on your overview">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold text-ink">
                {preferences.dashboardWidgets.length} widgets visible
              </p>
              <p className="mt-0.5 text-[9px] text-muted">
                Reorder and hide widgets from the dashboard's Customize mode.
              </p>
            </div>
            <Button
              variant="soft"
              size="sm"
              onClick={() => {
                setPreferences({ dashboardWidgets: DEFAULT_DASHBOARD_WIDGETS });
                toast.success("Dashboard layout restored");
              }}
              className="gap-1.5"
            >
              <LayoutDashboard className="h-3.5 w-3.5" /> Restore default layout
            </Button>
          </div>
        </SectionCard>

        <SectionCard
          title="Data & workspace"
          subtitle="Your demo data lives in this browser"
          action={<Badge variant="neutral">Local only</Badge>}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-ink/[0.03] p-4">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-accent-strong dark:text-accent" />
                <p className="text-[11px] font-bold text-ink">Export workspace</p>
              </div>
              <p className="mt-1 text-[9px] leading-4 text-muted">
                Download a JSON backup of accounts, transactions, goals, settings and more.
              </p>
              <Button variant="soft" size="sm" onClick={exportWorkspace} className="mt-3 gap-1.5">
                <Download className="h-3.5 w-3.5" /> Export JSON
              </Button>
            </div>
            <div className="rounded-2xl bg-negative/[0.05] p-4">
              <div className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-negative" />
                <p className="text-[11px] font-bold text-ink">Reset demo workspace</p>
              </div>
              <p className="mt-1 text-[9px] leading-4 text-muted">
                Restore the original sample data and preferences. Your local changes are discarded.
              </p>
              <Button variant="danger" size="sm" onClick={() => setResetOpen(true)} className="mt-3 gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" /> Reset everything
              </Button>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[9px] text-muted">
            <SlidersHorizontal className="h-3 w-3" /> Preferences save automatically to localStorage.
          </div>
        </SectionCard>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset the entire workspace?"
        description="All local accounts, transactions, budgets, goals, bills, holdings and preferences return to their demo defaults."
        confirmLabel="Reset workspace"
        onConfirm={() => {
          resetDemoData();
          toast.success("Workspace reset", "The original demo data was restored.");
        }}
      />
    </div>
  );
}
