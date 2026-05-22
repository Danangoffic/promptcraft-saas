import { prisma } from "@/lib/prisma";

export const subscriptionRepository = {
  async hasActiveSubscription(userId: bigint) {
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

  findActiveByUserId(userId: bigint) {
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
    userId: bigint;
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

  cancelSubscription(userId: bigint) {
    return prisma.subscription.update({
      where: { userId },
      data: { status: "cancelled", updatedAt: new Date() }
    });
  },

  async hasAccess(userId: bigint) {
    const subscription = await prisma.subscription.findFirst({
      where: {
        userId,
        OR: [
          { status: "active" },
          { status: "cancelled", currentPeriodEnd: { gt: new Date() } }
        ]
      },
      include: { plan: true }
    });
    return { hasAccess: Boolean(subscription), subscription };
  }
};
