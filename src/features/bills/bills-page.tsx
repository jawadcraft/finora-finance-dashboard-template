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
            className="gap-1.5"
          >
            <Plus className="h-4 w-4" /> Add bill
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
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

      <div className="grid gap-4 xl:grid-cols-12">
        <SectionCard
          className="xl:col-span-8"
          title="Payment schedule"
          subtitle={`${money(recurring, { decimals: false })} in recurring commitments each month`}
          headerClassName="flex-col items-start sm:flex-row sm:items-start"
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
                  <Plus className="h-3.5 w-3.5" /> Add bill
                </Button>
              }
              compact
            />
          ) : (
            <div className="divide-y divide-ink/[0.05]">
              {filtered.map((bill) => {
                const status = billStatus(bill);
                const days = daysUntil(bill.dueDate);
                return (
                  <div key={bill.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#14201A]"
                      style={{ backgroundColor: bill.color }}
                    >
                      {bill.kind === "subscription" ? <Repeat className="h-3.5 w-3.5" /> : <Receipt className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-[11px] font-bold text-ink">{bill.name}</p>
                        <Badge variant={STATUS_VARIANT[status]} dot>
                          {status === "due-soon" ? "due soon" : status}
                        </Badge>
                        {bill.autopay ? <Badge variant="accent">autopay</Badge> : null}
                      </div>
                      <p className="mt-0.5 truncate text-[9px] text-muted">
                        {bill.category} · {formatDate(bill.dueDate)}
                        {!bill.paidAt
                          ? ` · ${days < 0 ? `${Math.abs(days)} days late` : days === 0 ? "due today" : `in ${days} days`}`
                          : ` · paid ${formatDate(bill.paidAt)}`}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <Money value={bill.amount} className="block text-[11px] font-extrabold text-ink" />
                      <p className="text-[8px] text-muted">{accountName(bill.accountId)}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {bill.paidAt ? (
                        <Button variant="soft" size="sm" onClick={() => setConfirm({ bill, action: "unpay" })} className="gap-1">
                          <Undo2 className="h-3 w-3" /> Undo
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
                          "rounded-full p-1.5 transition hover:bg-ink/5",
                          bill.reminders ? "text-accent-strong dark:text-accent" : "text-muted",
                        )}
                      >
                        {bill.reminders ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
                      </button>
                      <Dropdown
                        label={`Actions for ${bill.name}`}
                        trigger={<MoreHorizontal className="h-3.5 w-3.5" />}
                        triggerClassName="h-7 w-7 text-muted hover:bg-ink/5 hover:text-ink"
                        contentClassName="w-48"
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

        <div className="space-y-4 xl:col-span-4">
          <SectionCard
            title="Due-date calendar"
            subtitle={format(calendarMonth, "MMMM yyyy")}
            action={
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setCalendarMonth((month) => subMonths(month, 1))}
                  aria-label="Previous month"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarMonth((month) => addMonths(month, 1))}
                  aria-label="Next month"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            }
          >
            <div className="grid grid-cols-7 gap-1 text-center">
              {Array.from({ length: 7 }, (_, index) => (
                <span key={index} className="pb-1 text-[8px] font-bold uppercase text-muted">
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
                      "relative flex h-8 flex-col items-center justify-center rounded-xl text-[10px] font-semibold transition",
                      !isSameMonth(day, calendarMonth) && "text-muted",
                      isSameMonth(day, calendarMonth) && !selected && "text-ink/75 hover:bg-ink/5",
                      today && !selected && "ring-1 ring-inset ring-accent-strong/50",
                      selected && "bg-ink text-bg",
                    )}
                    aria-label={format(day, "MMMM d, yyyy")}
                    aria-pressed={selected}
                  >
                    {format(day, "d")}
                    {dayBills.length > 0 ? (
                      <span className="absolute bottom-1 flex gap-0.5">
                        {dayBills.slice(0, 3).map((bill) => (
                          <span
                            key={bill.id}
                            className={cn(
                              "h-1 w-1 rounded-full",
                              selected
                                ? "bg-bg/70"
                                : bill.paidAt
                                  ? "bg-positive"
                                  : billStatus(bill) === "overdue"
                                    ? "bg-negative"
                                    : "bg-accent-strong",
                            )}
                          />
                        ))}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 rounded-2xl bg-ink/[0.03] p-3">
              <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-muted">
                <CalendarDays className="h-3 w-3" /> {format(selectedDay, "EEEE, MMM d")}
              </p>
              {selectedBills.length === 0 ? (
                <p className="mt-2 text-[10px] text-muted">No bills due on this day.</p>
              ) : (
                <div className="mt-2 space-y-1.5">
                  {selectedBills.map((bill) => (
                    <div key={bill.id} className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate text-[10px] font-semibold text-ink">{bill.name}</span>
                      <Money value={bill.amount} className="shrink-0 text-[9px] font-bold text-muted" />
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
              <div className="space-y-1">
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
                      className="flex w-full items-center gap-2 rounded-xl px-1.5 py-2 text-left transition hover:bg-ink/[0.03]"
                    >
                      <Bell className="h-3 w-3 shrink-0 text-accent-strong dark:text-accent" />
                      <span className="min-w-0 flex-1 truncate text-[10px] font-semibold text-ink">{bill.name}</span>
                      <span className="shrink-0 text-[8px] text-muted">{formatDate(bill.dueDate)}</span>
                    </button>
                  ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => router.push("/settings/notifications")}
              className="mt-3 flex w-full items-center justify-center rounded-xl bg-ink/[0.03] py-2 text-[9px] font-bold text-muted transition hover:bg-ink/[0.06] hover:text-ink"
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
