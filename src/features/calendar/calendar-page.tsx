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
            className="btn-tight"
          >
            <CalendarDays className="icon-md" /> Today
          </Button>
        }
      />

      <div className="content-grid">
        <SectionCard className="calendar-main-card">
          <div className="calendar-head">
            <div>
              <h2 className="calendar-month-title">
                {format(month, "MMMM yyyy")}
              </h2>
              <p className="calendar-month-count">
                {events.filter((event) => isSameMonth(event.date, month)).length} money events this
                month
              </p>
            </div>
            <div className="calendar-controls">
              <button
                type="button"
                onClick={() => setMonth((current) => subMonths(current, 1))}
                aria-label="Previous month"
                className="calendar-control"
              >
                <ChevronLeft className="icon-sm" />
              </button>
              <button
                type="button"
                onClick={() => setMonth(startOfMonth(new Date()))}
                className="calendar-today"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setMonth((current) => addMonths(current, 1))}
                aria-label="Next month"
                className="calendar-control"
              >
                <ChevronRight className="icon-sm" />
              </button>
            </div>
          </div>

          <div className="calendar-grid">
            {Array.from({ length: 7 }, (_, index) => (
              <div key={index} className="calendar-weekday">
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
                    "calendar-day",
                    inMonth ? "calendar-day-in-month" : "calendar-day-outside",
                    selected && "is-selected",
                  )}
                  aria-label={format(day, "MMMM d, yyyy")}
                  aria-pressed={selected}
                >
                  <span
                    className={cn(
                      "calendar-day-number",
                      today && "is-today",
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  <span className="calendar-day-events">
                    {dayEvents.slice(0, 2).map((event) => (
                      <span
                        key={event.id}
                        className="calendar-event-chip"
                        style={{ backgroundColor: TYPE_META[event.type].color }}
                      >
                        {event.title}
                      </span>
                    ))}
                    {dayEvents.length > 2 ? (
                      <span className="calendar-more">
                        +{dayEvents.length - 2} more
                      </span>
                    ) : null}
                  </span>
                  <span className="calendar-day-dots">
                    {dayEvents.slice(0, 3).map((event) => (
                      <span
                        key={event.id}
                        className="calendar-dot"
                        style={{ backgroundColor: TYPE_META[event.type].color }}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="calendar-legend">
            {(Object.entries(TYPE_META) as [EventType, (typeof TYPE_META)[EventType]][]).map(
              ([type, meta]) => (
                <span key={type} className="calendar-legend-item">
                  <span className="calendar-legend-dot" style={{ backgroundColor: meta.color }} />
                  {meta.label}
                </span>
              ),
            )}
          </div>
        </SectionCard>

        <div className="calendar-side">
          <SectionCard title={format(selectedDay, "EEEE, MMM d")} subtitle="Money events on this day">
            {selectedEvents.length === 0 ? (
              <div className="calendar-empty">
                <CalendarDays className="calendar-empty-icon" />
                <p className="calendar-empty-title">Nothing scheduled</p>
                <p className="calendar-empty-text">A quiet day for your money.</p>
              </div>
            ) : (
              <div className="event-list">
                {selectedEvents.map((event) => {
                  const meta = TYPE_META[event.type];
                  const Icon = meta.icon;
                  return (
                    <Link
                      key={event.id}
                      href={event.href}
                      className="group event-row"
                    >
                      <span
                        className="event-row-icon"
                        style={{ backgroundColor: meta.color }}
                      >
                        <Icon className="icon-sm" />
                      </span>
                      <div className="event-row-copy">
                        <p className="event-row-title">{event.title}</p>
                        <p className="event-row-detail">{event.detail}</p>
                      </div>
                      {event.amount ? (
                        <Money value={event.amount} className="event-row-amount" />
                      ) : null}
                      <ChevronRightIcon className="event-row-arrow" />
                    </Link>
                  );
                })}
              </div>
            )}
          </SectionCard>

          <SectionCard title="Coming up" subtitle="Next scheduled money events">
            {upcoming.length === 0 ? (
              <p className="calendar-upcoming-empty">No upcoming events.</p>
            ) : (
              <div className="event-list">
                {upcoming.map((event) => {
                  const meta = TYPE_META[event.type];
                  return (
                    <Link
                      key={event.id}
                      href={event.href}
                      className="event-row"
                    >
                      <span className="upcoming-date">
                        <span className="upcoming-date-month">
                          {format(event.date, "MMM")}
                        </span>
                        <span className="upcoming-date-day">
                          {format(event.date, "d")}
                        </span>
                      </span>
                      <div className="event-row-copy">
                        <p className="event-row-title">{event.title}</p>
                        <p className="event-row-detail">{meta.label}</p>
                      </div>
                      {event.amount ? (
                        <Money value={event.amount} className="event-row-amount" />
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
