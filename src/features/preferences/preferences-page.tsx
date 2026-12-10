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

      <div className="fin-space-y-4">
        <SectionCard title="Appearance" subtitle="Theme, motion and navigation density">
          <div className="fin-grid fin-gap-2 fin-sm-grid-cols-2">
            {THEMES.map((theme) => {
              const active = preferences.theme === theme.value;
              return (
                <button
                  key={theme.value}
                  type="button"
                  onClick={() => setPreferences({ theme: theme.value })}
                  aria-pressed={active}
                  className={cn(
                    "fin-rounded-2xl fin-border fin-p-3 fin-text-left fin-transition",
                    active
                      ? "fin-border-accent-strong-60 fin-bg-accent-10"
                      : "fin-border-ink-10 fin-hover-bg-ink-0-03",
                  )}
                >
                  <span
                    className={cn(
                      "fin-flex fin-h-20 fin-w-full fin-flex-col fin-justify-between fin-overflow-hidden fin-rounded-xl fin-border fin-border-ink-5 fin-p-2",
                      theme.value === "dark" ? "fin-bg-0f1913" : "fin-bg-eef1e9",
                    )}
                  >
                    <span className="fin-flex fin-gap-1">
                      <span className={cn("fin-h-14 fin-w-3 fin-rounded-full", theme.value === "light" ? "fin-bg-14201a" : "fin-bg-0a120d")} />
                      <span className="fin-flex fin-flex-1 fin-flex-col fin-gap-1">
                        <span className={cn("fin-h-3 fin-w-8 fin-rounded-full", theme.value === "dark" ? "fin-bg-white-20" : "fin-bg-14201a-10")} />
                        <span className="fin-flex fin-gap-1">
                          <span className={cn("fin-h-8 fin-flex-1 fin-rounded-md", theme.value === "dark" ? "fin-bg-white-10" : "fin-bg-white")} />
                          <span className={cn("fin-h-8 fin-flex-1 fin-rounded-md", theme.value === "dark" ? "fin-bg-white-10" : "fin-bg-white")} />
                        </span>
                      </span>
                    </span>
                  </span>
                  <span className="fin-mt-2 fin-flex fin-items-center fin-justify-between">
                    <span>
                      <span className="fin-flex fin-items-center fin-gap-1 fin-text-11px fin-font-bold fin-text-ink">
                        <theme.icon className="fin-h-3 fin-w-3" /> {theme.label}
                      </span>
                      <span className="fin-mt-0-5 fin-block fin-text-8px fin-text-muted">{theme.hint}</span>
                    </span>
                    {active ? <Check className="fin-h-3-5 fin-w-3-5 fin-text-accent-strong fin-dark-text-accent" /> : null}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="fin-mt-4 fin-space-y-3 fin-border-t fin-border-ink-0-06 fin-pt-4">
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

        <div className="fin-grid fin-gap-4 fin-xl-grid-cols-2">
          <SectionCard title="Regional" subtitle="Currency, dates and week start">
            <div className="fin-grid fin-gap-3 fin-sm-grid-cols-2">
              <div>
                <label className="fin-field-label" htmlFor="pref-currency">Currency</label>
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
                <label className="fin-field-label" htmlFor="pref-date">Date format</label>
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
                <label className="fin-field-label" htmlFor="pref-week">Week starts on</label>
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
              <div className="fin-flex fin-flex-col fin-justify-end">
                <div className="fin-rounded-2xl fin-bg-ink-0-03 fin-px-3 fin-py-2-5">
                  <p className="fin-text-8px fin-font-semibold fin-uppercase fin-tracking-0-1em fin-text-muted">Preview</p>
                  <p className="fin-mt-1 fin-text-sm fin-font-extrabold fin-text-ink">
                    <Money value={12480.55} />
                  </p>
                  <p className="fin-text-9px fin-text-muted">
                    {formatDateValue(new Date(), preferences.dateFormat)}
                  </p>
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Privacy & fin-display" subtitle="What the app shows at a glance">
            <div className="fin-space-y-3">
              <Switch
                checked={preferences.hideBalances}
                onCheckedChange={(checked) => setPreferences({ hideBalances: checked })}
                label="Hide balances"
                description="Mask account totals and net worth in public spaces."
              />
              <div className="fin-flex fin-items-center fin-justify-between fin-rounded-2xl fin-bg-ink-0-03 fin-px-3 fin-py-2-5">
                <span className="fin-flex fin-items-center fin-gap-1-5 fin-text-10px fin-font-semibold fin-text-muted">
                  <EyeOff className="fin-h-3 fin-w-3" /> Total balance preview
                </span>
                <Balance value={38250.3} className="fin-text-11px fin-font-extrabold fin-text-ink" />
              </div>
              <div className="fin-flex fin-items-center fin-justify-between fin-rounded-2xl fin-bg-ink-0-03 fin-px-3 fin-py-2-5">
                <span className="fin-flex fin-items-center fin-gap-1-5 fin-text-10px fin-font-semibold fin-text-muted">
                  <Zap className="fin-h-3 fin-w-3" /> Motion
                </span>
                <Badge variant={preferences.reduceMotion ? "neutral" : "positive"}>
                  {preferences.reduceMotion ? "Reduced" : "Full"}
                </Badge>
              </div>
            </div>
          </SectionCard>
        </div>

        <SectionCard title="Dashboard layout" subtitle="Widgets on your overview">
          <div className="fin-flex fin-flex-wrap fin-items-center fin-justify-between fin-gap-3">
            <div>
              <p className="fin-text-11px fin-font-bold fin-text-ink">
                {preferences.dashboardWidgets.length} widgets visible
              </p>
              <p className="fin-mt-0-5 fin-text-9px fin-text-muted">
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
              className="fin-gap-1-5"
            >
              <LayoutDashboard className="fin-h-3-5 fin-w-3-5" /> Restore default layout
            </Button>
          </div>
        </SectionCard>

        <SectionCard
          title="Data & workspace"
          subtitle="Your demo data lives in this browser"
          action={<Badge variant="neutral">Local only</Badge>}
        >
          <div className="fin-grid fin-gap-3 fin-sm-grid-cols-2">
            <div className="fin-rounded-2xl fin-bg-ink-0-03 fin-p-4">
              <div className="fin-flex fin-items-center fin-gap-2">
                <Database className="fin-h-4 fin-w-4 fin-text-accent-strong fin-dark-text-accent" />
                <p className="fin-text-11px fin-font-bold fin-text-ink">Export workspace</p>
              </div>
              <p className="fin-mt-1 fin-text-9px fin-leading-4 fin-text-muted">
                Download a JSON backup of accounts, transactions, goals, settings and more.
              </p>
              <Button variant="soft" size="sm" onClick={exportWorkspace} className="fin-mt-3 fin-gap-1-5">
                <Download className="fin-h-3-5 fin-w-3-5" /> Export JSON
              </Button>
            </div>
            <div className="fin-rounded-2xl fin-bg-negative-0-05 fin-p-4">
              <div className="fin-flex fin-items-center fin-gap-2">
                <RotateCcw className="fin-h-4 fin-w-4 fin-text-negative" />
                <p className="fin-text-11px fin-font-bold fin-text-ink">Reset demo workspace</p>
              </div>
              <p className="fin-mt-1 fin-text-9px fin-leading-4 fin-text-muted">
                Restore the original sample data and preferences. Your local changes are discarded.
              </p>
              <Button variant="danger" size="sm" onClick={() => setResetOpen(true)} className="fin-mt-3 fin-gap-1-5">
                <RotateCcw className="fin-h-3-5 fin-w-3-5" /> Reset everything
              </Button>
            </div>
          </div>
          <div className="fin-mt-3 fin-flex fin-items-center fin-gap-1-5 fin-text-9px fin-text-muted">
            <SlidersHorizontal className="fin-h-3 fin-w-3" /> Preferences save automatically to localStorage.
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
