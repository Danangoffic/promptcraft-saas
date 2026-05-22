import { Prisma } from "../../generated/prisma/client/client";
import { prisma } from "@/lib/prisma";

export const orderRepository = {
  createPending(input: {
    userId: bigint;
    planId: string;
    midtransOrderId: string;
    amount: number;
  }) {
    return prisma.order.create({
      data: {
        userId: input.userId,
        planId: input.planId,
        midtransOrderId: input.midtransOrderId,
        amount: input.amount,
        status: "pending"
      }
    });
  },

  updateFromMidtrans(input: {
    midtransOrderId: string;
    status: "pending" | "paid" | "failed" | "expired" | "cancelled";
    transactionStatus?: string | null;
    fraudStatus?: string | null;
    paymentType?: string | null;
    rawNotification?: Prisma.InputJsonValue;
  }) {
    return prisma.order.update({
      where: { midtransOrderId: input.midtransOrderId },
      data: {
        status: input.status,
        transactionStatus: input.transactionStatus,
        fraudStatus: input.fraudStatus,
        paymentType: input.paymentType,
        rawNotification: input.rawNotification,
        updatedAt: new Date()
      },
      include: { plan: true }
    });
  },

  findByMidtransOrderId(midtransOrderId: string) {
    return prisma.order.findUnique({
      where: { midtransOrderId },
      include: { plan: true }
    });
  },

  findByUserId(userId: bigint, limit = 10) {
    return prisma.order.findMany({
      where: { userId },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
      take: limit
    });
  }
};
