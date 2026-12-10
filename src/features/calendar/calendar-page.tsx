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
            className="fin-gap-1-5"
          >
            <CalendarDays className="fin-h-4 fin-w-4" /> Today
          </Button>
        }
      />

      <div className="fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <SectionCard className="fin-xl-col-span-8">
          <div className="fin-mb-4 fin-flex fin-flex-wrap fin-items-center fin-justify-between fin-gap-2">
            <div>
              <h2 className="fin-text-15px fin-font-extrabold fin-tracking-tight fin-text-ink">
                {format(month, "MMMM yyyy")}
              </h2>
              <p className="fin-mt-0-5 fin-text-10px fin-text-muted">
                {events.filter((event) => isSameMonth(event.date, month)).length} money events this
                month
              </p>
            </div>
            <div className="fin-flex fin-items-center fin-gap-1 fin-rounded-full fin-bg-ink-0-04 fin-p-1">
              <button
                type="button"
                onClick={() => setMonth((current) => subMonths(current, 1))}
                aria-label="Previous month"
                className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-transition fin-hover-bg-surface fin-hover-text-ink"
              >
                <ChevronLeft className="fin-h-3-5 fin-w-3-5" />
              </button>
              <button
                type="button"
                onClick={() => setMonth(startOfMonth(new Date()))}
                className="fin-rounded-full fin-px-2 fin-text-9px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setMonth((current) => addMonths(current, 1))}
                aria-label="Next month"
                className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-transition fin-hover-bg-surface fin-hover-text-ink"
              >
                <ChevronRight className="fin-h-3-5 fin-w-3-5" />
              </button>
            </div>
          </div>

          <div className="fin-grid fin-grid-cols-7 fin-gap-1">
            {Array.from({ length: 7 }, (_, index) => (
              <div key={index} className="fin-pb-1-5 fin-text-center fin-text-8px fin-font-bold fin-uppercase fin-tracking-0-08em fin-text-muted">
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
                    "fin-relative fin-flex fin-min-h-64px fin-flex-col fin-items-stretch fin-rounded-xl fin-p-1-5 fin-text-left fin-transition fin-sm-min-h-86px",
                    inMonth ? "fin-bg-ink-0-02 fin-hover-bg-ink-0-05" : "fin-opacity-40 fin-hover-opacity-70",
                    selected && "fin-bg-accent-20 fin-ring-1 fin-ring-inset fin-ring-accent-strong-50",
                  )}
                  aria-label={format(day, "MMMM d, yyyy")}
                  aria-pressed={selected}
                >
                  <span
                    className={cn(
                      "fin-flex fin-h-5 fin-w-5 fin-items-center fin-justify-center fin-rounded-full fin-text-9px fin-font-bold",
                      today ? "fin-bg-ink fin-text-bg" : "fin-text-ink-70",
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  <span className="fin-mt-1 fin-hidden fin-flex-1 fin-flex-col fin-gap-0-5 fin-overflow-hidden fin-sm-flex">
                    {dayEvents.slice(0, 2).map((event) => (
                      <span
                        key={event.id}
                        className="fin-truncate fin-rounded-md fin-px-1 fin-py-0-5 fin-text-7px fin-font-bold fin-text-14201a"
                        style={{ backgroundColor: TYPE_META[event.type].color }}
                      >
                        {event.title}
                      </span>
                    ))}
                    {dayEvents.length > 2 ? (
                      <span className="fin-pl-1 fin-text-7px fin-font-semibold fin-text-muted">
                        +{dayEvents.length - 2} more
                      </span>
                    ) : null}
                  </span>
                  <span className="fin-mt-auto fin-flex fin-gap-0-5 fin-pt-1 fin-sm-hidden">
                    {dayEvents.slice(0, 3).map((event) => (
                      <span
                        key={event.id}
                        className="fin-h-1 fin-w-1 fin-rounded-full"
                        style={{ backgroundColor: TYPE_META[event.type].color }}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="fin-mt-4 fin-flex fin-flex-wrap fin-items-center fin-gap-3 fin-border-t fin-border-ink-0-06 fin-pt-3">
            {(Object.entries(TYPE_META) as [EventType, (typeof TYPE_META)[EventType]][]).map(
              ([type, meta]) => (
                <span key={type} className="fin-flex fin-items-center fin-gap-1-5 fin-text-8px fin-font-semibold fin-text-muted">
                  <span className="fin-h-1-5 fin-w-1-5 fin-rounded-full" style={{ backgroundColor: meta.color }} />
                  {meta.label}
                </span>
              ),
            )}
          </div>
        </SectionCard>

        <div className="fin-space-y-4 fin-xl-col-span-4">
          <SectionCard title={format(selectedDay, "EEEE, MMM d")} subtitle="Money events on this day">
            {selectedEvents.length === 0 ? (
              <div className="fin-rounded-2xl fin-bg-ink-0-03 fin-px-4 fin-py-8 fin-text-center">
                <CalendarDays className="fin-mx-auto fin-h-5 fin-w-5 fin-text-muted" />
                <p className="fin-mt-2 fin-text-11px fin-font-bold fin-text-ink">Nothing scheduled</p>
                <p className="fin-mt-1 fin-text-9px fin-text-muted">A quiet day for your money.</p>
              </div>
            ) : (
              <div className="fin-space-y-1">
                {selectedEvents.map((event) => {
                  const meta = TYPE_META[event.type];
                  const Icon = meta.icon;
                  return (
                    <Link
                      key={event.id}
                      href={event.href}
                      className="fin-group fin-flex fin-items-center fin-gap-2-5 fin-rounded-2xl fin-px-1-5 fin-py-2 fin-transition fin-hover-bg-ink-0-03"
                    >
                      <span
                        className="fin-flex fin-h-8 fin-w-8 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl fin-text-14201a"
                        style={{ backgroundColor: meta.color }}
                      >
                        <Icon className="fin-h-3-5 fin-w-3-5" />
                      </span>
                      <div className="fin-min-w-0 fin-flex-1">
                        <p className="fin-truncate fin-text-10px fin-font-bold fin-text-ink">{event.title}</p>
                        <p className="fin-text-8px fin-text-muted">{event.detail}</p>
                      </div>
                      {event.amount ? (
                        <Money value={event.amount} className="fin-text-9px fin-font-bold fin-text-muted" />
                      ) : null}
                      <ChevronRightIcon className="fin-h-3 fin-w-3 fin-text-muted-40 fin-transition fin-group-hover-text-muted" />
                    </Link>
                  );
                })}
              </div>
            )}
          </SectionCard>

          <SectionCard title="Coming up" subtitle="Next scheduled money events">
            {upcoming.length === 0 ? (
              <p className="fin-py-6 fin-text-center fin-text-10px fin-text-muted">No upcoming events.</p>
            ) : (
              <div className="fin-space-y-1">
                {upcoming.map((event) => {
                  const meta = TYPE_META[event.type];
                  return (
                    <Link
                      key={event.id}
                      href={event.href}
                      className="fin-flex fin-items-center fin-gap-2-5 fin-rounded-2xl fin-px-1-5 fin-py-2 fin-transition fin-hover-bg-ink-0-03"
                    >
                      <span className="fin-flex fin-w-8 fin-shrink-0 fin-flex-col fin-items-center fin-rounded-lg fin-bg-ink-0-04 fin-py-0-5">
                        <span className="fin-text-7px fin-font-bold fin-uppercase fin-text-muted">
                          {format(event.date, "MMM")}
                        </span>
                        <span className="fin-text-11px fin-font-extrabold fin-leading-none fin-text-ink">
                          {format(event.date, "d")}
                        </span>
                      </span>
                      <div className="fin-min-w-0 fin-flex-1">
                        <p className="fin-truncate fin-text-10px fin-font-bold fin-text-ink">{event.title}</p>
                        <p className="fin-text-8px fin-text-muted">{meta.label}</p>
                      </div>
                      {event.amount ? (
                        <Money value={event.amount} className="fin-text-9px fin-font-bold fin-text-muted" />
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
