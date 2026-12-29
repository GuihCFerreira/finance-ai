"use client";

import { Button } from "@/app/_components/ui/button";
import { createStripeCheckout } from "../_actions/create-stripe-checkout";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2Icon } from "lucide-react";

const getCustomerPortalUrl = (email?: string) => {
  const portalUrl = process.env.NEXT_PUBLIC_STRIPE_CUSTOMER_PORTAL_URL ?? "";
  if (!email) return portalUrl;
  return `${portalUrl}?prefilled_email=${encodeURIComponent(email)}`;
};

const AcquirePlanButton = () => {
  const { user } = useUser();
  const [checkoutIsLoading, setCheckoutIsLoading] = useState(false);

  const handleAcquirePlanClick = async () => {
    try {
      setCheckoutIsLoading(true);
      const { url } = await createStripeCheckout();
      window.location.href = url;
    } catch (error) {
      console.error(error);
      toast.error("Não foi possível iniciar o pagamento. Tente novamente.");
      setCheckoutIsLoading(false);
    }
  };

  const hasPremiumPlan = user?.publicMetadata.subscriptionPlan === "premium";

  if (hasPremiumPlan) {
    return (
      <Button
        className="w-full rounded-full font-bold"
        variant={"link"}
        asChild
      >
        <Link
          href={getCustomerPortalUrl(user.primaryEmailAddress?.emailAddress)}
        >
          Gerenciar plano
        </Link>
      </Button>
    );
  }

  return (
    <Button
      onClick={handleAcquirePlanClick}
      disabled={checkoutIsLoading}
      className="w-full rounded-full font-bold"
      variant={"default"}
    >
      {checkoutIsLoading && <Loader2Icon className="animate-spin" />}
      Adquirir plano
    </Button>
  );
};

export default AcquirePlanButton;
