CREATE TABLE "AiReport" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiReport_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AiReport_userId_createdAt_idx" ON "AiReport"("userId", "createdAt");

CREATE INDEX "Transaction_userId_date_idx" ON "Transaction"("userId", "date");

