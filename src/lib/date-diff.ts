import { addMonths, differenceInCalendarDays, differenceInMonths, startOfDay } from "date-fns";

export type DateDifference = {
  totalDays: number;
  weeks: number;
  weekDays: number;
  years: number;
  months: number;
  days: number;
  backwards: boolean;
};

export function dateDifference(from: Date, to: Date): DateDifference {
  const backwards = to < from;
  const start = startOfDay(backwards ? to : from);
  const end = startOfDay(backwards ? from : to);
  let totalMonths = differenceInMonths(end, start);
  while (totalMonths > 0 && addMonths(start, totalMonths) > end) totalMonths--;
  while (addMonths(start, totalMonths + 1) <= end) totalMonths++;
  const totalDays = differenceInCalendarDays(end, start);
  return {
    totalDays,
    weeks: Math.floor(totalDays / 7),
    weekDays: totalDays % 7,
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days: differenceInCalendarDays(end, addMonths(start, totalMonths)),
    backwards,
  };
}
