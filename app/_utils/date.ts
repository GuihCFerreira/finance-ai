import { addMonths, startOfMonth } from "date-fns";

export const getMonthDateRange = (
  month: string,
  year = new Date().getFullYear(),
) => {
  const start = startOfMonth(new Date(year, Number(month) - 1, 1));
  return { gte: start, lt: addMonths(start, 1) };
};
