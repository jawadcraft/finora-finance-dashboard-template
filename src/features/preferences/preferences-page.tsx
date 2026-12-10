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

      <div className="page-stack">
        <SectionCard title="Appearance" subtitle="Theme, motion and navigation density">
          <div className="theme-grid">
            {THEMES.map((theme) => {
              const active = preferences.theme === theme.value;
              return (
                <button
                  key={theme.value}
                  type="button"
                  onClick={() => setPreferences({ theme: theme.value })}
                  aria-pressed={active}
                  className={cn("theme-option", active && "is-active")}
                >
                  <span
                    className={cn(
                      "theme-preview",
                      theme.value === "dark" ? "theme-preview-dark" : "theme-preview-light",
                    )}
                  >
                    <span className="theme-preview-columns">
                      <span className={cn("theme-preview-rail", theme.value === "light" ? "theme-preview-rail-light" : "theme-preview-rail-dark")} />
                      <span className="theme-preview-content">
                        <span className={cn("theme-preview-bar", theme.value === "dark" ? "theme-preview-bar-dark" : "theme-preview-bar-light")} />
                        <span className="theme-preview-tiles">
                          <span className={cn("theme-preview-tile", theme.value === "dark" ? "theme-preview-tile-dark" : "theme-preview-tile-light")} />
                          <span className={cn("theme-preview-tile", theme.value === "dark" ? "theme-preview-tile-dark" : "theme-preview-tile-light")} />
                        </span>
                      </span>
                    </span>
                  </span>
                  <span className="theme-option-foot">
                    <span>
                      <span className="theme-option-name">
                        <theme.icon className="icon-xs" /> {theme.label}
                      </span>
                      <span className="theme-option-hint">{theme.hint}</span>
                    </span>
                    {active ? <Check className="theme-option-check" /> : null}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="prefs-divider-list">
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

        <div className="prefs-grid-2">
          <SectionCard title="Regional" subtitle="Currency, dates and week start">
            <div className="form-grid-2-responsive">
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
              <div className="prefs-preview-wrap">
                <div className="prefs-preview">
                  <p className="prefs-preview-label">Preview</p>
                  <p className="prefs-preview-value">
                    <Money value={12480.55} />
                  </p>
                  <p className="prefs-preview-date">
                    {formatDateValue(new Date(), preferences.dateFormat)}
                  </p>
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Privacy & display" subtitle="What the app shows at a glance">
            <div className="prefs-switch-list">
              <Switch
                checked={preferences.hideBalances}
                onCheckedChange={(checked) => setPreferences({ hideBalances: checked })}
                label="Hide balances"
                description="Mask account totals and net worth in public spaces."
              />
              <div className="prefs-inline-row">
                <span className="prefs-inline-label">
                  <EyeOff className="icon-xs" /> Total balance preview
                </span>
                <Balance value={38250.3} className="prefs-balance" />
              </div>
              <div className="prefs-inline-row">
                <span className="prefs-inline-label">
                  <Zap className="icon-xs" /> Motion
                </span>
                <Badge variant={preferences.reduceMotion ? "neutral" : "positive"}>
                  {preferences.reduceMotion ? "Reduced" : "Full"}
                </Badge>
              </div>
            </div>
          </SectionCard>
        </div>

        <SectionCard title="Dashboard layout" subtitle="Widgets on your overview">
          <div className="prefs-layout-row">
            <div>
              <p className="prefs-layout-title">
                {preferences.dashboardWidgets.length} widgets visible
              </p>
              <p className="prefs-layout-note">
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
              className="btn-tight"
            >
              <LayoutDashboard className="icon-sm" /> Restore default layout
            </Button>
          </div>
        </SectionCard>

        <SectionCard
          title="Data & workspace"
          subtitle="Your demo data lives in this browser"
          action={<Badge variant="neutral">Local only</Badge>}
        >
          <div className="prefs-data-grid">
            <div className="prefs-data-card">
              <div className="prefs-data-head">
                <Database className="prefs-export-icon" />
                <p className="prefs-data-title">Export workspace</p>
              </div>
              <p className="prefs-data-text">
                Download a JSON backup of accounts, transactions, goals, settings and more.
              </p>
              <Button variant="soft" size="sm" onClick={exportWorkspace} className="prefs-data-action">
                <Download className="icon-sm" /> Export JSON
              </Button>
            </div>
            <div className="prefs-data-card-danger">
              <div className="prefs-data-head">
                <RotateCcw className="prefs-reset-icon" />
                <p className="prefs-data-title">Reset demo workspace</p>
              </div>
              <p className="prefs-data-text">
                Restore the original sample data and preferences. Your local changes are discarded.
              </p>
              <Button variant="danger" size="sm" onClick={() => setResetOpen(true)} className="prefs-data-action">
                <RotateCcw className="icon-sm" /> Reset everything
              </Button>
            </div>
          </div>
          <div className="prefs-footer-note">
            <SlidersHorizontal className="icon-xs" /> Preferences save automatically to localStorage.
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
