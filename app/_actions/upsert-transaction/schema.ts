import {
  TransactionCategory,
  TransactionPaymentMethod,
  TransactionType,
} from "@prisma/client";
import { z } from "zod";

export const upsertTransactionSchema = z.object({
  id: z.cuid().optional(),
  name: z.string().trim().min(1).max(255),
  amount: z.number().positive().max(99_999_999.99),
  type: z.enum(TransactionType),
  category: z.enum(TransactionCategory),
  paymentMethod: z.enum(TransactionPaymentMethod),
  date: z.date(),
});

export type UpsertTransactionSchema = z.infer<typeof upsertTransactionSchema>;
