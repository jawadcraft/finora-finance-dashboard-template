import type { Metadata } from "next";
import { CalendarPage } from "@/features/calendar/calendar-page";

export const metadata: Metadata = {
  title: "Financial calendar",
  description: "Bills, income dates and savings goal deadlines across the month.",
};

export default function Page() {
  return <CalendarPage />;
}
