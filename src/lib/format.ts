import { differenceInCalendarDays, format } from "date-fns";

// A deadline is stored as midnight at the start of its day, and applicants
// have until the end of that day, so it only counts as closed the day after.
export function isClosed(deadline: Date | string | null): boolean {
  return deadline !== null && differenceInCalendarDays(new Date(deadline), new Date()) < 0;
}

export function formatDeadline(deadline: Date | string | null): string {
  if (!deadline) return "Rolling / No fixed deadline";
  const date = new Date(deadline);
  const daysLeft = differenceInCalendarDays(date, new Date());

  if (isClosed(date)) return `Closed — ${format(date, "MMM d, yyyy")}`;
  if (daysLeft === 0) return "Closes today";
  if (daysLeft <= 14) return `Closing soon — ${daysLeft}d left`;
  return format(date, "MMM d, yyyy");
}

export function formatDate(date: Date | string | null): string {
  if (!date) return "";
  return format(new Date(date), "MMM d, yyyy");
}
