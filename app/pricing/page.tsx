import { createClient } from "@/lib/supabase/server";
import { subscriptionRepository } from "@/lib/db/subscriptions";
import PricingClient from "./PricingClient";

export default async function PricingPage() {
  const supabase = await createClient();

  const { data: plans } = await supabase
    .from("plans")
    .select("id,name,slug,price,interval,description,features")
    .eq("is_active", true)
    .order("price", { ascending: true });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let currentPlanId: string | null = null;
  if (user) {
    const subscription = await subscriptionRepository.findActiveByUserId(user.id);
    currentPlanId = subscription?.planId || null;
  }

  return (
    <PricingClient
      plans={(plans || []) as {
        id: string;
        name: string;
        slug: string;
        price: number;
        interval: string;
        description: string | null;
        features: string[];
      }[]}
      isLoggedIn={Boolean(user)}
      currentPlanId={currentPlanId}
    />
  );
}
