import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { subscriptionRepository } from "@/lib/db/subscriptions";
import PricingClient from "./PricingClient";

export default async function PricingPage() {
  const session = await getSession();

  const plans = await prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { price: "asc" },
  });

  let currentPlanId: string | null = null;
  if (session) {
    const subscription = await subscriptionRepository.findActiveByUserId(session.userId);
    currentPlanId = subscription?.planId || null;
  }

  return (
    <PricingClient
      plans={plans.map(p => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        interval: p.interval,
        description: p.description,
        features: Array.isArray(p.features) ? p.features as string[] : [],
      }))}
      isLoggedIn={Boolean(session)}
      currentPlanId={currentPlanId}
    />
  );
}
