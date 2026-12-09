"use client";

import { useState } from "react";
import Link from "next/link";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronRight as ChevronRightIcon,
  PiggyBank,
  Receipt,
  Repeat,
  TrendingUp,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Money } from "@/components/finance/money";
import { useFinanceStore } from "@/store/finance-store";
import { cn } from "@/lib/utils";

type EventType = "bill" | "subscription" | "income" | "goal";

interface CalendarEvent {
  id: string;
  date: Date;
  title: string;
  amount?: number;
  type: EventType;
  href: string;
  detail: string;
}

const TYPE_META: Record<EventType, { color: string; label: string; icon: React.ElementType }> = {
  bill: { color: "#8FB94E", label: "Bill", icon: Receipt },
  subscription: { color: "#C9A6D8", label: "Subscription", icon: Repeat },
  income: { color: "#5F8A76", label: "Income", icon: TrendingUp },
  goal: { color: "#D9C56A", label: "Goal", icon: PiggyBank },
};

export function CalendarPage() {
  const bills = useFinanceStore((state) => state.bills);
  const incomeSources = useFinanceStore((state) => state.incomeSources);
  const goals = useFinanceStore((state) => state.goals);
  const weekStartsOn = useFinanceStore((state) => state.preferences.weekStartsOn);
  const [month, setMonth] = useState(startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState(new Date());

  const events: CalendarEvent[] = [
    ...bills.map((bill) => ({
      id: `bill-${bill.id}`,
      date: parseISO(bill.dueDate),
      title: bill.name,
      amount: bill.amount,
      type: bill.kind === "subscription" ? ("subscription" as const) : ("bill" as const),
      href: "/bills",
      detail: bill.paidAt ? "Paid" : "Payment due",
    })),
    ...incomeSources.map((source) => ({
      id: `income-${source.id}`,
      date: parseISO(source.nextDate),
      title: source.name,
      amount: source.amount,
      type: "income" as const,
      href: "/income",
      detail: `Expected ${source.frequency} income`,
    })),
    ...goals.map((goal) => ({
      id: `goal-${goal.id}`,
      date: parseISO(goal.deadline),
      title: `${goal.name} deadline`,
      type: "goal" as const,
      href: "/savings",
      detail: "Savings goal target date",
    })),
  ].sort((a, b) => a.date.getTime() - b.date.getTime());

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn }),
  });
  const selectedEvents = events.filter((event) => isSameDay(event.date, selectedDay));
  const upcoming = events
    .filter((event) => event.date >= startOfDay(new Date()))
    .slice(0, 7);

  return (
    <div>
      <PageHeader
        title="Financial calendar"
        description="Bills, income dates and goal deadlines laid out across the month."
        breadcrumbs={[{ label: "Calendar" }]}
        actions={
          <Button
            variant="soft"
            size="md"
            onClick={() => {
              setMonth(startOfMonth(new Date()));
              setSelectedDay(new Date());
            }}
            className="gap-1.5"
          >
            <CalendarDays className="h-4 w-4" /> Today
          </Button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-12">
        <SectionCard className="xl:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-extrabold tracking-tight text-ink">
                {format(month, "MMMM yyyy")}
              </h2>
              <p className="mt-0.5 text-[10px] text-muted">
                {events.filter((event) => isSameMonth(event.date, month)).length} money events this
                month
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-ink/[0.04] p-1">
              <button
                type="button"
                onClick={() => setMonth((current) => subMonths(current, 1))}
                aria-label="Previous month"
                className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition hover:bg-surface hover:text-ink"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setMonth(startOfMonth(new Date()))}
                className="rounded-full px-2 text-[9px] font-bold text-muted transition hover:text-ink"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setMonth((current) => addMonths(current, 1))}
                aria-label="Next month"
                className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition hover:bg-surface hover:text-ink"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 7 }, (_, index) => (
              <div key={index} className="pb-1.5 text-center text-[8px] font-bold uppercase tracking-[0.08em] text-muted">
                {format(days[index], "EEE")}
              </div>
            ))}
            {days.map((day) => {
              const dayEvents = events.filter((event) => isSameDay(event.date, day));
              const selected = isSameDay(day, selectedDay);
              const today = isSameDay(day, new Date());
              const inMonth = isSameMonth(day, month);
              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={cn(
                    "relative flex min-h-[64px] flex-col items-stretch rounded-xl p-1.5 text-left transition sm:min-h-[86px]",
                    inMonth ? "bg-ink/[0.02] hover:bg-ink/[0.05]" : "opacity-40 hover:opacity-70",
                    selected && "bg-accent/20 ring-1 ring-inset ring-accent-strong/50",
                  )}
                  aria-label={format(day, "MMMM d, yyyy")}
                  aria-pressed={selected}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold",
                      today ? "bg-ink text-bg" : "text-ink/70",
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  <span className="mt-1 hidden flex-1 flex-col gap-0.5 overflow-hidden sm:flex">
                    {dayEvents.slice(0, 2).map((event) => (
                      <span
                        key={event.id}
                        className="truncate rounded-md px-1 py-0.5 text-[7px] font-bold text-[#14201A]"
                        style={{ backgroundColor: TYPE_META[event.type].color }}
                      >
                        {event.title}
                      </span>
                    ))}
                    {dayEvents.length > 2 ? (
                      <span className="pl-1 text-[7px] font-semibold text-muted">
                        +{dayEvents.length - 2} more
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-auto flex gap-0.5 pt-1 sm:hidden">
                    {dayEvents.slice(0, 3).map((event) => (
                      <span
                        key={event.id}
                        className="h-1 w-1 rounded-full"
                        style={{ backgroundColor: TYPE_META[event.type].color }}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-ink/[0.06] pt-3">
            {(Object.entries(TYPE_META) as [EventType, (typeof TYPE_META)[EventType]][]).map(
              ([type, meta]) => (
                <span key={type} className="flex items-center gap-1.5 text-[8px] font-semibold text-muted">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                  {meta.label}
                </span>
              ),
            )}
          </div>
        </SectionCard>

        <div className="space-y-4 xl:col-span-4">
          <SectionCard title={format(selectedDay, "EEEE, MMM d")} subtitle="Money events on this day">
            {selectedEvents.length === 0 ? (
              <div className="rounded-2xl bg-ink/[0.03] px-4 py-8 text-center">
                <CalendarDays className="mx-auto h-5 w-5 text-muted" />
                <p className="mt-2 text-[11px] font-bold text-ink">Nothing scheduled</p>
                <p className="mt-1 text-[9px] text-muted">A quiet day for your money.</p>
              </div>
            ) : (
              <div className="space-y-1">
                {selectedEvents.map((event) => {
                  const meta = TYPE_META[event.type];
                  const Icon = meta.icon;
                  return (
                    <Link
                      key={event.id}
                      href={event.href}
                      className="group flex items-center gap-2.5 rounded-2xl px-1.5 py-2 transition hover:bg-ink/[0.03]"
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#14201A]"
                        style={{ backgroundColor: meta.color }}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[10px] font-bold text-ink">{event.title}</p>
                        <p className="text-[8px] text-muted">{event.detail}</p>
                      </div>
                      {event.amount ? (
                        <Money value={event.amount} className="text-[9px] font-bold text-muted" />
                      ) : null}
                      <ChevronRightIcon className="h-3 w-3 text-muted/40 transition group-hover:text-muted" />
                    </Link>
                  );
                })}
              </div>
            )}
          </SectionCard>

          <SectionCard title="Coming up" subtitle="Next scheduled money events">
            {upcoming.length === 0 ? (
              <p className="py-6 text-center text-[10px] text-muted">No upcoming events.</p>
            ) : (
              <div className="space-y-1">
                {upcoming.map((event) => {
                  const meta = TYPE_META[event.type];
                  return (
                    <Link
                      key={event.id}
                      href={event.href}
                      className="flex items-center gap-2.5 rounded-2xl px-1.5 py-2 transition hover:bg-ink/[0.03]"
                    >
                      <span className="flex w-8 shrink-0 flex-col items-center rounded-lg bg-ink/[0.04] py-0.5">
                        <span className="text-[7px] font-bold uppercase text-muted">
                          {format(event.date, "MMM")}
                        </span>
                        <span className="text-[11px] font-extrabold leading-none text-ink">
                          {format(event.date, "d")}
                        </span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[10px] font-bold text-ink">{event.title}</p>
                        <p className="text-[8px] text-muted">{meta.label}</p>
                      </div>
                      {event.amount ? (
                        <Money value={event.amount} className="text-[9px] font-bold text-muted" />
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
