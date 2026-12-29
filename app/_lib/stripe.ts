import Stripe from "stripe";
import { getEnv } from "./env";

export const getStripe = () =>
  new Stripe(getEnv().STRIPE_SECRET_KEY, {
    apiVersion: "2024-12-18.acacia",
  });
