"use server";

import { db } from "@/app/_lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { UpsertTransactionSchema, upsertTransactionSchema } from "./schema";
import { revalidatePath } from "next/cache";
import { canUserAddTransaction } from "@/app/_data/can-user-add-transaction";

export const upsertTransaction = async (params: UpsertTransactionSchema) => {
  const { id, ...data } = upsertTransactionSchema.parse(params);
  const { userId } = await auth();

  if (!userId) throw new Error("Usuário não autenticado");

  if (id) {
    const { count } = await db.transaction.updateMany({
      where: { id, userId },
      data,
    });
    if (count === 0) throw new Error("Transação não encontrada");
  } else {
    if (!(await canUserAddTransaction())) {
      throw new Error("Limite de transações do plano atingido");
    }
    await db.transaction.create({
      data: { ...data, userId },
    });
  }

  revalidatePath("/transactions");
  revalidatePath("/");
};
