import { db } from "@/app/_lib/prisma";
import { TransactionType } from "@prisma/client";
import { TotalExpensePerCategory, TransactionPercentagePerType } from "./types";
import { auth } from "@clerk/nextjs/server";
import { getMonthDateRange } from "@/app/_utils/date";

const getPercentage = (value: number, total: number) =>
  total > 0 ? Math.round((value / total) * 100) : 0;

export const getDashboard = async (month: string) => {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }
  const where = {
    userId,
    date: getMonthDateRange(month),
  };
  const [totalsPerType, expensesPerCategory, lastTransactions] =
    await Promise.all([
      db.transaction.groupBy({
        by: ["type"],
        where,
        _sum: { amount: true },
      }),
      db.transaction.groupBy({
        by: ["category"],
        where: { ...where, type: TransactionType.EXPENSE },
        _sum: { amount: true },
      }),
      db.transaction.findMany({
        where,
        orderBy: { date: "desc" },
        take: 15,
      }),
    ]);
  const getTotalByType = (type: TransactionType) =>
    Number(
      totalsPerType.find((total) => total.type === type)?._sum.amount ?? 0,
    );
  const depositsTotal = getTotalByType(TransactionType.DEPOSIT);
  const investmentsTotal = getTotalByType(TransactionType.INVESTMENT);
  const expensesTotal = getTotalByType(TransactionType.EXPENSE);
  const balance = depositsTotal - investmentsTotal - expensesTotal;
  const transactionsTotal = depositsTotal + investmentsTotal + expensesTotal;
  const typesPercentage: TransactionPercentagePerType = {
    [TransactionType.DEPOSIT]: getPercentage(depositsTotal, transactionsTotal),
    [TransactionType.EXPENSE]: getPercentage(expensesTotal, transactionsTotal),
    [TransactionType.INVESTMENT]: getPercentage(
      investmentsTotal,
      transactionsTotal,
    ),
  };
  const totalExpensePerCategory: TotalExpensePerCategory[] =
    expensesPerCategory.map((category) => ({
      category: category.category,
      totalAmount: Number(category._sum.amount ?? 0),
      percentageOfTotal: getPercentage(
        Number(category._sum.amount ?? 0),
        expensesTotal,
      ),
    }));
  return {
    balance,
    depositsTotal,
    investmentsTotal,
    expensesTotal,
    typesPercentage,
    totalExpensePerCategory,
    lastTransactions: JSON.parse(JSON.stringify(lastTransactions)),
  };
};
