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
          <Button onClick={() => setAddOpen(true)} className="btn-tight">
            <Plus className="icon-md" /> Add connection
          </Button>
        }
      />

      <div className="stat-grid">
        <Card className="summary-card">
          <span className="summary-icon summary-icon-positive">
            <CheckCircle2 className="icon-md" />
          </span>
          <div>
            <p className="summary-label">Connected</p>
            <p className="summary-value">{connected.length}</p>
          </div>
        </Card>
        <Card className="summary-card">
          <span className="summary-icon summary-icon-sand">
            <TriangleAlert className="icon-md" />
          </span>
          <div>
            <p className="summary-label">Need attention</p>
            <p className="summary-value">{attention.length}</p>
          </div>
        </Card>
        <Card className="summary-card">
          <span className="summary-icon summary-icon-accent">
            <RefreshCw className="icon-md" />
          </span>
          <div>
            <p className="summary-label">Latest sync</p>
            <p className="summary-value summary-value-sm">
              {latest ? relativeTime(latest.lastSynced) : "Never"}
            </p>
          </div>
        </Card>
        <Card className="summary-card">
          <span className="summary-icon summary-icon-muted">
            <Link2 className="icon-md" />
          </span>
          <div>
            <p className="summary-label">Total connections</p>
            <p className="summary-value">{connections.length}</p>
          </div>
        </Card>
      </div>

      <div className="settings-grid">
        <SectionCard className="connected-card" title="Your connections" subtitle="Institutions linked to Finora">
          {connections.length === 0 ? (
            <EmptyState
              icon={Link2}
              title="No connections yet"
              description="Add a demo institution to organize your accounts."
              action={<Button size="sm" onClick={() => setAddOpen(true)}>Add connection</Button>}
              compact
            />
          ) : (
            <div className="connections-grid">
              {connections.map((connection) => {
                const Icon = TYPE_ICONS[connection.type];
                return (
                  <div key={connection.id} className="connection-card">
                    <div className="connection-head">
                      <span className="connection-icon">
                        <Icon className="icon-md" />
                      </span>
                      <div className="connection-copy">
                        <p className="connection-name">{connection.label}</p>
                        <p className="connection-meta">
                          {connection.institution} · ••{connection.last4}
                        </p>
                      </div>
                      <Badge variant={connection.status === "connected" ? "positive" : "warning"} dot>
                        {connection.status === "connected" ? "Linked" : "Attention"}
                      </Badge>
                    </div>
                    <div className="connection-foot">
                      <span className="connection-synced">
                        Synced {relativeTime(connection.lastSynced)}
                      </span>
                      <div className="connection-actions">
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
                          className="connection-action"
                        >
                          <RefreshCw className="icon-xs" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDisconnectTarget(connection)}
                          aria-label={`Disconnect ${connection.label}`}
                          className="connection-action-danger"
                        >
                          <Trash2 className="icon-xs" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="connection-add"
              >
                <span className="connection-add-icon">
                  <Plus className="icon-sm" />
                </span>
                <span className="connection-add-title">Add another connection</span>
                <span className="connection-add-hint">Bank, card or investment</span>
              </button>
            </div>
          )}
        </SectionCard>

        <div className="connections-side">
          <SectionCard title="How this works" subtitle="Demo connections only">
            <div className="connection-steps">
              {[
                { step: "1", title: "Choose an institution", description: "Add a bank, card or investment provider." },
                { step: "2", title: "Link the account", description: "Finora organizes accounts and balances." },
                { step: "3", title: "Keep it in sync", description: "Refresh the demo timestamp anytime." },
              ].map((item) => (
                <div key={item.step} className="connection-step">
                  <span className="connection-step-index">
                    {item.step}
                  </span>
                  <div>
                    <p className="connection-step-title">{item.title}</p>
                    <p className="connection-step-text">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="connection-note">
              <span className="connection-note-title">
                <ShieldCheck className="icon-xs" /> No real bank access
              </span>
              This workspace does not connect to financial institutions, request credentials, or
              retrieve live balances. Connections are labels stored in your browser.
            </div>
          </SectionCard>

          <div className="dark-panel">
            <Link2 className="dark-panel-icon" />
            <p className="dark-panel-title">One organized workspace</p>
            <p className="dark-panel-text">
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
              <Plus className="icon-sm" /> Add connection
            </Button>
          </>
        }
      >
        <div className="form-grid-stack">
          <Field label="Institution">
            <Input value={institution} onChange={(event) => setInstitution(event.target.value)} placeholder="e.g. Northwind Bank" />
          </Field>
          <Field label="Account label">
            <Input value={label} onChange={(event) => setLabel(event.target.value)} placeholder="e.g. Main checking" />
          </Field>
          <div className="form-grid-2">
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
