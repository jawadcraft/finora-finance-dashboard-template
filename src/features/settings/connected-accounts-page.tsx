"use client";

import { useState } from "react";
import { subDays, subHours } from "date-fns";
import {
  CheckCircle2,
  CreditCard,
  Landmark,
  LineChart,
  Link2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Select } from "@/components/ui/input";
import { useLocalStorageState } from "@/hooks/use-local-storage-state";
import { toast } from "@/store/ui-store";
import { relativeTime } from "@/lib/format";
import type { ConnectedBank } from "@/lib/types";

const DEFAULT_CONNECTIONS: ConnectedBank[] = [
  {
    id: "conn-1",
    institution: "Finora Bank",
    label: "Everyday Checking",
    last4: "4821",
    type: "bank",
    status: "connected",
    lastSynced: subHours(new Date(), 2).toISOString(),
  },
  {
    id: "conn-2",
    institution: "Aurora",
    label: "Credit Card",
    last4: "2734",
    type: "card",
    status: "connected",
    lastSynced: subHours(new Date(), 6).toISOString(),
  },
  {
    id: "conn-3",
    institution: "Meridian Invest",
    label: "Brokerage",
    last4: "6620",
    type: "investment",
    status: "attention",
    lastSynced: subDays(new Date(), 3).toISOString(),
  },
];

const TYPE_ICONS = {
  bank: Landmark,
  card: CreditCard,
  investment: LineChart,
};

export function ConnectedAccountsPage() {
  const [connections, setConnections] = useLocalStorageState<ConnectedBank[]>(
    "finora-connected-accounts",
    DEFAULT_CONNECTIONS,
  );
  const [addOpen, setAddOpen] = useState(false);
  const [institution, setInstitution] = useState("");
  const [label, setLabel] = useState("");
  const [last4, setLast4] = useState("");
  const [type, setType] = useState<ConnectedBank["type"]>("bank");
  const [disconnectTarget, setDisconnectTarget] = useState<ConnectedBank | null>(null);

  const connected = connections.filter((connection) => connection.status === "connected");
  const attention = connections.filter((connection) => connection.status === "attention");
  const latest = [...connections].sort(
    (a, b) => new Date(b.lastSynced).getTime() - new Date(a.lastSynced).getTime(),
  )[0];

  const addConnection = () => {
    if (!institution.trim() || !label.trim() || last4.trim().length < 2) {
      toast.error("Missing details", "Institution, label and last digits are required.");
      return;
    }
    const connection: ConnectedBank = {
      id: `conn-${Date.now()}`,
      institution: institution.trim(),
      label: label.trim(),
      last4: last4.trim().toUpperCase(),
      type,
      status: "connected",
      lastSynced: new Date().toISOString(),
    };
    setConnections((current) => [...current, connection]);
    toast.success("Connection added", "This is a demo connection stored locally.");
    setAddOpen(false);
    setInstitution("");
    setLabel("");
    setLast4("");
    setType("bank");
  };

  return (
    <div>
      <PageHeader
        title="Connected accounts"
        description="A single view of the institutions linked to this workspace."
        breadcrumbs={[{ label: "Settings", href: "/preferences" }, { label: "Connected accounts" }]}
        actions={
          <Button onClick={() => setAddOpen(true)} className="gap-1.5">
            <Plus className="h-4 w-4" /> Add connection
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-positive/15 text-positive">
            <CheckCircle2 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-medium text-muted">Connected</p>
            <p className="text-lg font-extrabold leading-none text-ink">{connected.length}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sand/50 text-[#7A5E1E] dark:text-sand">
            <TriangleAlert className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-medium text-muted">Need attention</p>
            <p className="text-lg font-extrabold leading-none text-ink">{attention.length}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/25 text-accent-strong dark:text-accent">
            <RefreshCw className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-medium text-muted">Latest sync</p>
            <p className="text-xs font-extrabold leading-none text-ink">
              {latest ? relativeTime(latest.lastSynced) : "Never"}
            </p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink/[0.05] text-muted">
            <Link2 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-medium text-muted">Total connections</p>
            <p className="text-lg font-extrabold leading-none text-ink">{connections.length}</p>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <SectionCard className="xl:col-span-8" title="Your connections" subtitle="Institutions linked to Finora">
          {connections.length === 0 ? (
            <EmptyState
              icon={Link2}
              title="No connections yet"
              description="Add a demo institution to organize your accounts."
              action={<Button size="sm" onClick={() => setAddOpen(true)}>Add connection</Button>}
              compact
            />
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {connections.map((connection) => {
                const Icon = TYPE_ICONS[connection.type];
                return (
                  <div key={connection.id} className="rounded-2xl border border-ink/[0.07] bg-surface-2/50 p-3.5">
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/20 text-accent-strong dark:text-accent">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-bold text-ink">{connection.label}</p>
                        <p className="truncate text-[9px] text-muted">
                          {connection.institution} · ••{connection.last4}
                        </p>
                      </div>
                      <Badge variant={connection.status === "connected" ? "positive" : "warning"} dot>
                        {connection.status === "connected" ? "Linked" : "Attention"}
                      </Badge>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-[8px] font-medium text-muted">
                        Synced {relativeTime(connection.lastSynced)}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setConnections((current) =>
                              current.map((item) =>
                                item.id === connection.id
                                  ? { ...item, status: "connected", lastSynced: new Date().toISOString() }
                                  : item,
                              ),
                            );
                            toast.success("Demo sync complete", "Timestamps were refreshed locally.");
                          }}
                          aria-label={`Sync ${connection.label}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition hover:bg-ink/5 hover:text-ink"
                        >
                          <RefreshCw className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDisconnectTarget(connection)}
                          aria-label={`Disconnect ${connection.label}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition hover:bg-negative/10 hover:text-negative"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="flex min-h-[126px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-ink/15 bg-surface/40 text-muted transition hover:border-accent-strong/50 hover:bg-accent/[0.04] hover:text-ink"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink/[0.04]">
                  <Plus className="h-3.5 w-3.5" />
                </span>
                <span className="text-[10px] font-bold">Add another connection</span>
                <span className="text-[8px]">Bank, card or investment</span>
              </button>
            </div>
          )}
        </SectionCard>

        <div className="space-y-4 xl:col-span-4">
          <SectionCard title="How this works" subtitle="Demo connections only">
            <div className="space-y-3">
              {[
                { step: "1", title: "Choose an institution", description: "Add a bank, card or investment provider." },
                { step: "2", title: "Link the account", description: "Finora organizes accounts and balances." },
                { step: "3", title: "Keep it in sync", description: "Refresh the demo timestamp anytime." },
              ].map((item) => (
                <div key={item.step} className="flex gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-[9px] font-extrabold text-bg">
                    {item.step}
                  </span>
                  <div>
                    <p className="text-[10px] font-bold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[9px] leading-4 text-muted">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl bg-sand/30 p-3 text-[9px] leading-4 text-muted">
              <span className="flex items-center gap-1.5 font-bold text-ink">
                <ShieldCheck className="h-3 w-3" /> No real bank access
              </span>
              This workspace does not connect to financial institutions, request credentials, or
              retrieve live balances. Connections are labels stored in your browser.
            </div>
          </SectionCard>

          <div className="rounded-card bg-dark p-5 text-white shadow-card">
            <Link2 className="h-5 w-5 text-accent" />
            <p className="mt-3 text-sm font-extrabold">One organized workspace</p>
            <p className="mt-1 text-[10px] leading-5 text-white/55">
              Connections help you group your accounts by institution. All balances still come from
              your own local transaction data.
            </p>
          </div>
        </div>
      </div>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add a demo connection"
        description="No credentials are requested. This just organizes your workspace."
        size="sm"
        footer={
          <>
            <Button variant="soft" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={addConnection}>
              <Plus className="h-3.5 w-3.5" /> Add connection
            </Button>
          </>
        }
      >
        <div className="grid gap-3">
          <Field label="Institution">
            <Input value={institution} onChange={(event) => setInstitution(event.target.value)} placeholder="e.g. Northwind Bank" />
          </Field>
          <Field label="Account label">
            <Input value={label} onChange={(event) => setLabel(event.target.value)} placeholder="e.g. Main checking" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Last digits">
              <Input value={last4} maxLength={8} onChange={(event) => setLast4(event.target.value)} placeholder="1234" />
            </Field>
            <Field label="Type">
              <Select value={type} onChange={(event) => setType(event.target.value as ConnectedBank["type"])}>
                <option value="bank">Bank account</option>
                <option value="card">Card</option>
                <option value="investment">Investment</option>
              </Select>
            </Field>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(disconnectTarget)}
        onOpenChange={(open) => !open && setDisconnectTarget(null)}
        title={`Disconnect ${disconnectTarget?.label ?? "account"}?`}
        description="This removes the demo connection label. Your accounts and transactions stay untouched."
        confirmLabel="Disconnect"
        onConfirm={() => {
          if (disconnectTarget) {
            setConnections((current) => current.filter((item) => item.id !== disconnectTarget.id));
            toast.success("Connection removed");
            setDisconnectTarget(null);
          }
        }}
      />
    </div>
  );
}
