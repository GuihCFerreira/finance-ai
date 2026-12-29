import { addMonths, startOfMonth } from "date-fns";

export const getMonthDateRange = (
  month: string,
  year = new Date().getFullYear(),
) => {
  const start = startOfMonth(new Date(year, Number(month) - 1, 1));
  return { gte: start, lt: addMonths(start, 1) };
};

export const getCurrentMonth = () =>
  String(new Date().getMonth() + 1).padStart(2, "0");
