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
  },

  cancelSubscription(userId: string) {
    return prisma.subscription.update({
      where: { userId },
      data: {
        status: "cancelled",
        updatedAt: new Date()
      }
    });
  },

  /**
   * Check if user still has access (active OR cancelled but period not ended yet)
   */
  async hasAccess(userId: string) {
    const subscription = await prisma.subscription.findFirst({
      where: {
        userId,
        OR: [
          { status: "active" },
          {
            status: "cancelled",
            currentPeriodEnd: { gt: new Date() }
          }
        ]
      },
      include: { plan: true }
    });

    return { hasAccess: Boolean(subscription), subscription };
  }
};
