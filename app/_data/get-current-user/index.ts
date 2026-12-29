import { auth, clerkClient, type User } from "@clerk/nextjs/server";
import { cache } from "react";

export const getCurrentUser = cache(async () => {
  const { userId } = await auth();
  if (!userId) return null;

  const client = await clerkClient();
  return client.users.getUser(userId);
});

export const hasPremiumPlan = (user: User) =>
  user.publicMetadata.subscriptionPlan === "premium";
