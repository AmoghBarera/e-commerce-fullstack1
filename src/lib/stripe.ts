import Stripe from "stripe";
import { requireStripeSecret } from "@/lib/env";

let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeInstance) {
    stripeInstance = new Stripe(requireStripeSecret(), {
      typescript: true,
    });
  }
  return stripeInstance;
}
