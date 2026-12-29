import { getCurrentMonthTransaction } from "../get-current-month-transactions";
import { getCurrentUser, hasPremiumPlan } from "../get-current-user";
import { FREE_PLAN_MONTHLY_TRANSACTION_LIMIT } from "@/app/_constants/subscription";

export const canUserAddTransaction = async () => {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  if (hasPremiumPlan(user)) return true;

  const currentMonthTransactions = await getCurrentMonthTransaction();
  return currentMonthTransactions < FREE_PLAN_MONTHLY_TRANSACTION_LIMIT;
};
