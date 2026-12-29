"use server";

import { db } from "@/app/_lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { DeleteTransactionSchema, deleteTransactionSchema } from "./schema";
import { revalidatePath } from "next/cache";

export const deleteTransaction = async (params: DeleteTransactionSchema) => {
  const { transactionId } = deleteTransactionSchema.parse(params);
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { count } = await db.transaction.deleteMany({
    where: {
      id: transactionId,
      userId,
    },
  });
  if (count === 0) throw new Error("Transaction not found");

  revalidatePath("/transactions");
  revalidatePath("/");
};
