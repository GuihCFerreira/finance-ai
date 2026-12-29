import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/app/_lib/prisma";
import { getEnv } from "@/app/_lib/env";
import { getStripe } from "@/app/_lib/stripe";

const CLERK_USER_ID_PATTERN = /^user_[A-Za-z0-9]+$/;

const cancelUserSubscriptions = async (userId: string) => {
  const stripe = getStripe();
  const subscriptions = await stripe.subscriptions.search({
    query: `metadata['clerk_user_id']:'${userId}' AND status:'active'`,
  });
  await Promise.all(
    subscriptions.data.map((subscription) =>
      stripe.subscriptions.cancel(subscription.id),
    ),
  );
};

const deleteUserData = async (userId: string) => {
  await db.$transaction([
    db.transaction.deleteMany({ where: { userId } }),
    db.aiReport.deleteMany({ where: { userId } }),
  ]);
};

export const POST = async (request: NextRequest) => {
  const { CLERK_WEBHOOK_SIGNING_SECRET } = getEnv();
  if (!CLERK_WEBHOOK_SIGNING_SECRET) {
    return NextResponse.json(
      { error: "Webhook not configured" },
      { status: 500 },
    );
  }

  let event: Awaited<ReturnType<typeof verifyWebhook>>;
  try {
    event = await verifyWebhook(request, {
      signingSecret: CLERK_WEBHOOK_SIGNING_SECRET,
    });
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "user.deleted") {
    const userId = event.data.id;
    if (!userId || !CLERK_USER_ID_PATTERN.test(userId)) {
      return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
    }
    await cancelUserSubscriptions(userId);
    await deleteUserData(userId);
  }

  return NextResponse.json({ received: true });
};
