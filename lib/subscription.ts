import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getSubscriptionStatus() {
  const session = await getSession();
  if (!session) return { user: null, isPremium: false };

  const subscription = await prisma.subscription.findFirst({
    where: {
      userId: session.userId,
      OR: [
        { status: "active" },
        { status: "cancelled", currentPeriodEnd: { gt: new Date() } },
      ],
    },
  });

  return {
    user: { id: session.userId, email: session.email, role: session.role },
    isPremium: Boolean(subscription),
    subscription,
  };
}
