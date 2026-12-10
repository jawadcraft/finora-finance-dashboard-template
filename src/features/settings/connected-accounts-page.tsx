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
          <Button onClick={() => setAddOpen(true)} className="fin-gap-1-5">
            <Plus className="fin-h-4 fin-w-4" /> Add connection
          </Button>
        }
      />

      <div className="fin-mb-4 fin-grid fin-grid-cols-1 fin-gap-3 fin-sm-grid-cols-2 fin-xl-grid-cols-4">
        <Card className="fin-flex fin-items-center fin-gap-3 fin-p-4">
          <span className="fin-flex fin-h-9 fin-w-9 fin-items-center fin-justify-center fin-rounded-xl fin-bg-positive-15 fin-text-positive">
            <CheckCircle2 className="fin-h-4 fin-w-4" />
          </span>
          <div>
            <p className="fin-text-9px fin-font-medium fin-text-muted">Connected</p>
            <p className="fin-text-lg fin-font-extrabold fin-leading-none fin-text-ink">{connected.length}</p>
          </div>
        </Card>
        <Card className="fin-flex fin-items-center fin-gap-3 fin-p-4">
          <span className="fin-flex fin-h-9 fin-w-9 fin-items-center fin-justify-center fin-rounded-xl fin-bg-sand-50 fin-text-7a5e1e fin-dark-text-sand">
            <TriangleAlert className="fin-h-4 fin-w-4" />
          </span>
          <div>
            <p className="fin-text-9px fin-font-medium fin-text-muted">Need attention</p>
            <p className="fin-text-lg fin-font-extrabold fin-leading-none fin-text-ink">{attention.length}</p>
          </div>
        </Card>
        <Card className="fin-flex fin-items-center fin-gap-3 fin-p-4">
          <span className="fin-flex fin-h-9 fin-w-9 fin-items-center fin-justify-center fin-rounded-xl fin-bg-accent-25 fin-text-accent-strong fin-dark-text-accent">
            <RefreshCw className="fin-h-4 fin-w-4" />
          </span>
          <div>
            <p className="fin-text-9px fin-font-medium fin-text-muted">Latest sync</p>
            <p className="fin-text-xs fin-font-extrabold fin-leading-none fin-text-ink">
              {latest ? relativeTime(latest.lastSynced) : "Never"}
            </p>
          </div>
        </Card>
        <Card className="fin-flex fin-items-center fin-gap-3 fin-p-4">
          <span className="fin-flex fin-h-9 fin-w-9 fin-items-center fin-justify-center fin-rounded-xl fin-bg-ink-0-05 fin-text-muted">
            <Link2 className="fin-h-4 fin-w-4" />
          </span>
          <div>
            <p className="fin-text-9px fin-font-medium fin-text-muted">Total connections</p>
            <p className="fin-text-lg fin-font-extrabold fin-leading-none fin-text-ink">{connections.length}</p>
          </div>
        </Card>
      </div>

      <div className="fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <SectionCard className="fin-xl-col-span-8" title="Your connections" subtitle="Institutions linked to Finora">
          {connections.length === 0 ? (
            <EmptyState
              icon={Link2}
              title="No connections yet"
              description="Add a demo institution to organize your accounts."
              action={<Button size="sm" onClick={() => setAddOpen(true)}>Add connection</Button>}
              compact
            />
          ) : (
            <div className="fin-grid fin-gap-2 fin-sm-grid-cols-2">
              {connections.map((connection) => {
                const Icon = TYPE_ICONS[connection.type];
                return (
                  <div key={connection.id} className="fin-rounded-2xl fin-border fin-border-ink-0-07 fin-bg-surface-2-50 fin-p-3-5">
                    <div className="fin-flex fin-items-start fin-gap-2-5">
                      <span className="fin-flex fin-h-9 fin-w-9 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl fin-bg-accent-20 fin-text-accent-strong fin-dark-text-accent">
                        <Icon className="fin-h-4 fin-w-4" />
                      </span>
                      <div className="fin-min-w-0 fin-flex-1">
                        <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">{connection.label}</p>
                        <p className="fin-truncate fin-text-9px fin-text-muted">
                          {connection.institution} · ••{connection.last4}
                        </p>
                      </div>
                      <Badge variant={connection.status === "connected" ? "positive" : "warning"} dot>
                        {connection.status === "connected" ? "Linked" : "Attention"}
                      </Badge>
                    </div>
                    <div className="fin-mt-3 fin-flex fin-items-center fin-justify-between fin-gap-2">
                      <span className="fin-text-8px fin-font-medium fin-text-muted">
                        Synced {relativeTime(connection.lastSynced)}
                      </span>
                      <div className="fin-flex fin-items-center fin-gap-1">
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
                          className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-transition fin-hover-bg-ink-5 fin-hover-text-ink"
                        >
                          <RefreshCw className="fin-h-3 fin-w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDisconnectTarget(connection)}
                          aria-label={`Disconnect ${connection.label}`}
                          className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-transition fin-hover-bg-negative-10 fin-hover-text-negative"
                        >
                          <Trash2 className="fin-h-3 fin-w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="fin-flex fin-min-h-126px fin-flex-col fin-items-center fin-justify-center fin-gap-1-5 fin-rounded-2xl fin-border fin-border-dashed fin-border-ink-15 fin-bg-surface-40 fin-text-muted fin-transition fin-hover-border-accent-strong-50 fin-hover-bg-accent-0-04 fin-hover-text-ink"
              >
                <span className="fin-flex fin-h-8 fin-w-8 fin-items-center fin-justify-center fin-rounded-full fin-bg-ink-0-04">
                  <Plus className="fin-h-3-5 fin-w-3-5" />
                </span>
                <span className="fin-text-10px fin-font-bold">Add another connection</span>
                <span className="fin-text-8px">Bank, card or investment</span>
              </button>
            </div>
          )}
        </SectionCard>

        <div className="fin-space-y-4 fin-xl-col-span-4">
          <SectionCard title="How this works" subtitle="Demo connections only">
            <div className="fin-space-y-3">
              {[
                { step: "1", title: "Choose an institution", description: "Add a bank, card or investment provider." },
                { step: "2", title: "Link the account", description: "Finora organizes accounts and balances." },
                { step: "3", title: "Keep it in sync", description: "Refresh the demo timestamp anytime." },
              ].map((item) => (
                <div key={item.step} className="fin-flex fin-gap-2-5">
                  <span className="fin-flex fin-h-6 fin-w-6 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-full fin-bg-ink fin-text-9px fin-font-extrabold fin-text-bg">
                    {item.step}
                  </span>
                  <div>
                    <p className="fin-text-10px fin-font-bold fin-text-ink">{item.title}</p>
                    <p className="fin-mt-0-5 fin-text-9px fin-leading-4 fin-text-muted">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="fin-mt-4 fin-rounded-2xl fin-bg-sand-30 fin-p-3 fin-text-9px fin-leading-4 fin-text-muted">
              <span className="fin-flex fin-items-center fin-gap-1-5 fin-font-bold fin-text-ink">
                <ShieldCheck className="fin-h-3 fin-w-3" /> No real bank access
              </span>
              This workspace does not connect to financial institutions, request credentials, or
              retrieve live balances. Connections are labels stored in your browser.
            </div>
          </SectionCard>

          <div className="fin-rounded-card fin-bg-dark fin-p-5 fin-text-white fin-shadow-card">
            <Link2 className="fin-h-5 fin-w-5 fin-text-accent" />
            <p className="fin-mt-3 fin-text-sm fin-font-extrabold">One organized workspace</p>
            <p className="fin-mt-1 fin-text-10px fin-leading-5 fin-text-white-55">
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
              <Plus className="fin-h-3-5 fin-w-3-5" /> Add connection
            </Button>
          </>
        }
      >
        <div className="fin-grid fin-gap-3">
          <Field label="Institution">
            <Input value={institution} onChange={(event) => setInstitution(event.target.value)} placeholder="e.g. Northwind Bank" />
          </Field>
          <Field label="Account label">
            <Input value={label} onChange={(event) => setLabel(event.target.value)} placeholder="e.g. Main checking" />
          </Field>
          <div className="fin-grid fin-grid-cols-2 fin-gap-3">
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
