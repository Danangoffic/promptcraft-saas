import { prisma } from "@/lib/prisma";

export const subscriptionRepository = {
  async hasActiveSubscription(userId: string) {
    const subscription = await prisma.subscription.findFirst({
      where: {
        userId,
        status: "active",
        OR: [
          { currentPeriodEnd: null },
          { currentPeriodEnd: { gt: new Date() } }
        ]
      },
      include: { plan: true }
    });

    return Boolean(subscription);
  },

  findActiveByUserId(userId: string) {
    return prisma.subscription.findFirst({
      where: {
        userId,
        status: "active",
        OR: [
          { currentPeriodEnd: null },
          { currentPeriodEnd: { gt: new Date() } }
        ]
      },
      include: { plan: true }
    });
  },

  upsertActive(input: {
    userId: string;
    planId: string;
    midtransOrderId: string;
    currentPeriodStart: Date;
    currentPeriodEnd: Date;
  }) {
    return prisma.subscription.upsert({
      where: { userId: input.userId },
      create: {
        userId: input.userId,
        planId: input.planId,
        status: "active",
        currentPeriodStart: input.currentPeriodStart,
        currentPeriodEnd: input.currentPeriodEnd,
        midtransOrderId: input.midtransOrderId
      },
      update: {
        planId: input.planId,
        status: "active",
        currentPeriodStart: input.currentPeriodStart,
        currentPeriodEnd: input.currentPeriodEnd,
        midtransOrderId: input.midtransOrderId,
        updatedAt: new Date()
      }
    });
  }
};
