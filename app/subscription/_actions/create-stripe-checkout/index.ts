"use server";

import { getEnv } from "@/app/_lib/env";
import { getStripe } from "@/app/_lib/stripe";
import { getCurrentUser, hasPremiumPlan } from "@/app/_data/get-current-user";

export const createStripeCheckout = async () => {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  if (hasPremiumPlan(user)) throw new Error("User already has a premium plan");

  const { APP_URL, STRIPE_PREMIUM_PLAN_PRICE_ID } = getEnv();

  const session = await getStripe().checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "subscription",
    success_url: APP_URL,
    cancel_url: APP_URL,
    subscription_data: {
      metadata: {
        clerk_user_id: user.id,
      },
    },
    line_items: [
      {
        price: STRIPE_PREMIUM_PLAN_PRICE_ID,
        quantity: 1,
      },
    ],
  });

  if (!session.url) throw new Error("Stripe checkout URL not found");

  return { url: session.url };
};
