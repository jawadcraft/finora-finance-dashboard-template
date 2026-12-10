"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import {
  AlertTriangle,
  Bell,
  BellOff,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MoreHorizontal,
  Pencil,
  Plus,
  Receipt,
  Repeat,
  Trash2,
  Undo2,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs } from "@/components/ui/tabs";
import { StatCard } from "@/components/finance/stat-card";
import { Money, useMoney } from "@/components/finance/money";
import { Drawer } from "@/components/ui/drawer";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import {
  billStatus,
  daysUntil,
  monthlyRecurringTotal,
} from "@/lib/selectors";
import { sum, cn } from "@/lib/utils";
import type { Bill } from "@/lib/types";
import { BillForm } from "./bill-form";

const STATUS_VARIANT = {
  paid: "positive",
  overdue: "negative",
  "due-soon": "warning",
  upcoming: "neutral",
} as const;

export function BillsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bills = useFinanceStore((state) => state.bills);
  const accounts = useFinanceStore((state) => state.accounts);
  const preferences = useFinanceStore((state) => state.preferences);
  const payBill = useFinanceStore((state) => state.payBill);
  const unpayBill = useFinanceStore((state) => state.unpayBill);
  const toggleReminder = useFinanceStore((state) => state.toggleBillReminder);
  const deleteBill = useFinanceStore((state) => state.deleteBill);
  const formatDate = useDateFormatter();
  const money = useMoney();

  const [tab, setTab] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Bill | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Bill | null>(null);
  const [confirm, setConfirm] = useState<{ bill: Bill; action: "pay" | "unpay" } | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState(new Date());

  useEffect(() => {
    const filter = searchParams.get("filter");
    if (filter) {
      setTab(filter);
      router.replace("/bills");
    }
  }, [searchParams, router]);

  const now = new Date();
  const paid = bills.filter((bill) => bill.paidAt);
  const unpaid = bills.filter((bill) => !bill.paidAt);
  const overdue = unpaid.filter((bill) => billStatus(bill) === "overdue");
  const subscriptions = bills.filter((bill) => bill.kind === "subscription");
  const paidThisMonth = paid.filter((bill) => isSameMonth(parseISO(bill.paidAt!), now));
  const recurring = monthlyRecurringTotal(bills);
  const subscriptionRecurring = monthlyRecurringTotal(subscriptions);
  const accountName = (id: string) => accounts.find((account) => account.id === id)?.name ?? "Account";

  const filtered = (
    tab === "all"
      ? bills
      : tab === "unpaid"
        ? unpaid
        : tab === "paid"
          ? paid
          : subscriptions
  )
    .slice()
    .sort((a, b) => {
      if (a.paidAt && !b.paidAt) return 1;
      if (!a.paidAt && b.paidAt) return -1;
      return parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime();
    });

  const weekStartsOn = preferences.weekStartsOn;
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(calendarMonth), { weekStartsOn }),
    end: endOfWeek(endOfMonth(calendarMonth), { weekStartsOn }),
  });
  const selectedBills = bills.filter((bill) => isSameDay(parseISO(bill.dueDate), selectedDay));

  return (
    <div>
      <PageHeader
        title="Bills & subscriptions"
        description="Never miss a due date. Track commitments, pay them, and keep reminders tidy."
        breadcrumbs={[{ label: "Bills & subscriptions" }]}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="fin-gap-1-5"
          >
            <Plus className="fin-h-4 fin-w-4" /> Add bill
          </Button>
        }
      />

      <div className="fin-mb-4 fin-grid fin-grid-cols-1 fin-gap-3 fin-sm-grid-cols-2 fin-xl-grid-cols-4">
        <StatCard
          label="Unpaid commitments"
          value={<Money value={sum(unpaid.map((bill) => bill.amount))} />}
          hint={`${unpaid.length} bills remaining`}
          icon={Clock}
        />
        <StatCard
          label="Paid this month"
          value={<Money value={sum(paidThisMonth.map((bill) => bill.amount))} />}
          hint={`${paidThisMonth.length} payments settled`}
          icon={Wallet}
          accent="rgb(var(--positive) / 0.2)"
        />
        <StatCard
          label="Overdue"
          value={<Money value={sum(overdue.map((bill) => bill.amount))} />}
          hint={`${overdue.length} need attention`}
          icon={AlertTriangle}
          accent="rgb(var(--negative) / 0.15)"
        />
        <StatCard
          label="Subscriptions"
          value={<Money value={subscriptionRecurring} />}
          hint={`${subscriptions.length} recurring · per month`}
          icon={Repeat}
          accent="rgb(var(--sand))"
        />
      </div>

      <div className="fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <SectionCard
          className="fin-xl-col-span-8"
          title="Payment schedule"
          subtitle={`${money(recurring, { decimals: false })} in recurring commitments each month`}
          headerClassName="fin-flex-col fin-items-start fin-sm-flex-row fin-sm-items-start"
          action={
            <Tabs
              items={[
                { value: "all", label: "All", count: bills.length },
                { value: "unpaid", label: "Unpaid", count: unpaid.length },
                { value: "paid", label: "Paid", count: paid.length },
                { value: "subscriptions", label: "Subscriptions", count: subscriptions.length },
              ]}
              value={tab}
              onValueChange={setTab}
              size="sm"
            />
          }
        >
          {filtered.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title={tab === "paid" ? "No paid bills yet" : tab === "subscriptions" ? "No subscriptions yet" : "No bills here"}
              description="Add a bill or switch to another view."
              action={
                <Button size="sm" onClick={() => setFormOpen(true)}>
                  <Plus className="fin-h-3-5 fin-w-3-5" /> Add bill
                </Button>
              }
              compact
            />
          ) : (
            <div className="fin-divide-y fin-divide-ink-0-05">
              {filtered.map((bill) => {
                const status = billStatus(bill);
                const days = daysUntil(bill.dueDate);
                return (
                  <div key={bill.id} className="fin-flex fin-flex-wrap fin-items-center fin-gap-x-3 fin-gap-y-2 fin-py-3">
                    <span
                      className="fin-flex fin-h-9 fin-w-9 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl fin-text-14201a"
                      style={{ backgroundColor: bill.color }}
                    >
                      {bill.kind === "subscription" ? <Repeat className="fin-h-3-5 fin-w-3-5" /> : <Receipt className="fin-h-3-5 fin-w-3-5" />}
                    </span>
                    <div className="fin-min-w-0 fin-flex-1">
                      <div className="fin-flex fin-flex-wrap fin-items-center fin-gap-1-5">
                        <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">{bill.name}</p>
                        <Badge variant={STATUS_VARIANT[status]} dot>
                          {status === "due-soon" ? "due soon" : status}
                        </Badge>
                        {bill.autopay ? <Badge variant="accent">autopay</Badge> : null}
                      </div>
                      <p className="fin-mt-0-5 fin-truncate fin-text-9px fin-text-muted">
                        {bill.category} · {formatDate(bill.dueDate)}
                        {!bill.paidAt
                          ? ` · ${days < 0 ? `${Math.abs(days)} days late` : days === 0 ? "due today" : `in ${days} days`}`
                          : ` · paid ${formatDate(bill.paidAt)}`}
                      </p>
                    </div>
                    <div className="fin-shrink-0 fin-text-right">
                      <Money value={bill.amount} className="fin-block fin-text-11px fin-font-extrabold fin-text-ink" />
                      <p className="fin-text-8px fin-text-muted">{accountName(bill.accountId)}</p>
                    </div>
                    <div className="fin-flex fin-shrink-0 fin-items-center fin-gap-1">
                      {bill.paidAt ? (
                        <Button variant="soft" size="sm" onClick={() => setConfirm({ bill, action: "unpay" })} className="fin-gap-1">
                          <Undo2 className="fin-h-3 fin-w-3" /> Undo
                        </Button>
                      ) : (
                        <Button size="sm" onClick={() => setConfirm({ bill, action: "pay" })}>
                          Pay
                        </Button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          toggleReminder(bill.id);
                          toast.success(bill.reminders ? "Reminder turned off" : "Reminder turned on");
                        }}
                        aria-label={bill.reminders ? "Turn reminder off" : "Turn reminder on"}
                        className={cn(
                          "fin-rounded-full fin-p-1-5 fin-transition fin-hover-bg-ink-5",
                          bill.reminders ? "fin-text-accent-strong fin-dark-text-accent" : "fin-text-muted",
                        )}
                      >
                        {bill.reminders ? <Bell className="fin-h-3-5 fin-w-3-5" /> : <BellOff className="fin-h-3-5 fin-w-3-5" />}
                      </button>
                      <Dropdown
                        label={`Actions for ${bill.name}`}
                        trigger={<MoreHorizontal className="fin-h-3-5 fin-w-3-5" />}
                        triggerClassName="fin-h-7 fin-w-7 fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink"
                        contentClassName="fin-w-48"
                      >
                        <DropdownItem
                          icon={Pencil}
                          onSelect={() => {
                            setEditing(bill);
                            setFormOpen(true);
                          }}
                        >
                          Edit bill
                        </DropdownItem>
                        <DropdownItem
                          icon={Receipt}
                          onSelect={() => router.push(`/transactions?q=${encodeURIComponent(bill.name)}`)}
                        >
                          View transactions
                        </DropdownItem>
                        <DropdownItem
                          icon={bill.reminders ? BellOff : Bell}
                          onSelect={() => {
                            toggleReminder(bill.id);
                            toast.success(bill.reminders ? "Reminder turned off" : "Reminder turned on");
                          }}
                        >
                          {bill.reminders ? "Turn off reminder" : "Turn on reminder"}
                        </DropdownItem>
                        <DropdownSeparator />
                        <DropdownItem icon={Trash2} destructive onSelect={() => setDeleteTarget(bill)}>
                          Delete bill
                        </DropdownItem>
                      </Dropdown>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>

        <div className="fin-space-y-4 fin-xl-col-span-4">
          <SectionCard
            title="Due-date calendar"
            subtitle={format(calendarMonth, "MMMM yyyy")}
            action={
              <div className="fin-flex fin-items-center fin-gap-0-5">
                <button
                  type="button"
                  onClick={() => setCalendarMonth((month) => subMonths(month, 1))}
                  aria-label="Previous month"
                  className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink"
                >
                  <ChevronLeft className="fin-h-3-5 fin-w-3-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarMonth((month) => addMonths(month, 1))}
                  aria-label="Next month"
                  className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink"
                >
                  <ChevronRight className="fin-h-3-5 fin-w-3-5" />
                </button>
              </div>
            }
          >
            <div className="fin-grid fin-grid-cols-7 fin-gap-1 fin-text-center">
              {Array.from({ length: 7 }, (_, index) => (
                <span key={index} className="fin-pb-1 fin-text-8px fin-font-bold fin-uppercase fin-text-muted">
                  {format(days[index], "EEEEE")}
                </span>
              ))}
              {days.map((day) => {
                const dayBills = bills.filter((bill) => isSameDay(parseISO(bill.dueDate), day));
                const selected = isSameDay(day, selectedDay);
                const today = isSameDay(day, new Date());
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={cn(
                      "fin-relative fin-flex fin-h-8 fin-flex-col fin-items-center fin-justify-center fin-rounded-xl fin-text-10px fin-font-semibold fin-transition",
                      !isSameMonth(day, calendarMonth) && "fin-text-muted",
                      isSameMonth(day, calendarMonth) && !selected && "fin-text-ink-75 fin-hover-bg-ink-5",
                      today && !selected && "fin-ring-1 fin-ring-inset fin-ring-accent-strong-50",
                      selected && "fin-bg-ink fin-text-bg",
                    )}
                    aria-label={format(day, "MMMM d, yyyy")}
                    aria-pressed={selected}
                  >
                    {format(day, "d")}
                    {dayBills.length > 0 ? (
                      <span className="fin-absolute fin-bottom-1 fin-flex fin-gap-0-5">
                        {dayBills.slice(0, 3).map((bill) => (
                          <span
                            key={bill.id}
                            className={cn(
                              "fin-h-1 fin-w-1 fin-rounded-full",
                              selected
                                ? "fin-bg-bg-70"
                                : bill.paidAt
                                  ? "fin-bg-positive"
                                  : billStatus(bill) === "overdue"
                                    ? "fin-bg-negative"
                                    : "fin-bg-accent-strong",
                            )}
                          />
                        ))}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="fin-mt-3 fin-rounded-2xl fin-bg-ink-0-03 fin-p-3">
              <p className="fin-flex fin-items-center fin-gap-1-5 fin-text-9px fin-font-bold fin-uppercase fin-tracking-0-08em fin-text-muted">
                <CalendarDays className="fin-h-3 fin-w-3" /> {format(selectedDay, "EEEE, MMM d")}
              </p>
              {selectedBills.length === 0 ? (
                <p className="fin-mt-2 fin-text-10px fin-text-muted">No bills due on this day.</p>
              ) : (
                <div className="fin-mt-2 fin-space-y-1-5">
                  {selectedBills.map((bill) => (
                    <div key={bill.id} className="fin-flex fin-items-center fin-justify-between fin-gap-2">
                      <span className="fin-min-w-0 fin-truncate fin-text-10px fin-font-semibold fin-text-ink">{bill.name}</span>
                      <Money value={bill.amount} className="fin-shrink-0 fin-text-9px fin-font-bold fin-text-muted" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </SectionCard>

          <SectionCard title="Reminders" subtitle="Bills with reminders enabled">
            {bills.filter((bill) => bill.reminders && !bill.paidAt).length === 0 ? (
              <EmptyState icon={Bell} title="No reminders set" description="Turn on a reminder from any bill." compact />
            ) : (
              <div className="fin-space-y-1">
                {bills
                  .filter((bill) => bill.reminders && !bill.paidAt)
                  .slice(0, 5)
                  .map((bill) => (
                    <button
                      key={bill.id}
                      type="button"
                      onClick={() => {
                        setSelectedDay(parseISO(bill.dueDate));
                        setCalendarMonth(startOfMonth(parseISO(bill.dueDate)));
                      }}
                      className="fin-flex fin-w-full fin-items-center fin-gap-2 fin-rounded-xl fin-px-1-5 fin-py-2 fin-text-left fin-transition fin-hover-bg-ink-0-03"
                    >
                      <Bell className="fin-h-3 fin-w-3 fin-shrink-0 fin-text-accent-strong fin-dark-text-accent" />
                      <span className="fin-min-w-0 fin-flex-1 fin-truncate fin-text-10px fin-font-semibold fin-text-ink">{bill.name}</span>
                      <span className="fin-shrink-0 fin-text-8px fin-text-muted">{formatDate(bill.dueDate)}</span>
                    </button>
                  ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => router.push("/settings/notifications")}
              className="fin-mt-3 fin-flex fin-w-full fin-items-center fin-justify-center fin-rounded-xl fin-bg-ink-0-03 fin-py-2 fin-text-9px fin-font-bold fin-text-muted fin-transition fin-hover-bg-ink-0-06 fin-hover-text-ink"
            >
              Notification settings
            </button>
          </SectionCard>
        </div>
      </div>

      <Drawer
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit bill" : "Add bill or subscription"}
        description="Set the amount, due date and whether it repeats."
      >
        <BillForm
          key={editing?.id ?? "new"}
          bill={editing}
          onSaved={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onCancel={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      </Drawer>

      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={
          confirm?.action === "pay"
            ? `Pay ${confirm.bill.name}?`
            : `Mark ${confirm?.bill.name ?? "bill"} unpaid?`
        }
        description={
          confirm?.action === "pay"
            ? `A ${money(confirm.bill.amount)} expense transaction will be created from ${accountName(confirm.bill.accountId)}.`
            : "The linked payment transaction (if one exists) will be removed and the bill returns to unpaid."
        }
        confirmLabel={confirm?.action === "pay" ? "Pay bill" : "Mark unpaid"}
        tone={confirm?.action === "pay" ? "default" : "danger"}
        onConfirm={() => {
          if (!confirm) return;
          if (confirm.action === "pay") {
            payBill(confirm.bill.id);
            toast.success("Bill paid", "A payment transaction was added to your ledger.");
          } else {
            unpayBill(confirm.bill.id);
            toast.success("Bill marked unpaid");
          }
          setConfirm(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name ?? "bill"}?`}
        description="The bill is removed. Any payment transactions it created stay in your ledger."
        confirmLabel="Delete bill"
        onConfirm={() => {
          if (deleteTarget) {
            deleteBill(deleteTarget.id);
            toast.success("Bill deleted");
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
