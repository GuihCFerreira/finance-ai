import { z } from "zod";

export const deleteTransactionSchema = z.object({
  transactionId: z.cuid(),
});

export type DeleteTransactionSchema = z.infer<typeof deleteTransactionSchema>;
