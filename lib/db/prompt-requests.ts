import { prisma } from "@/lib/prisma";
import type { PromptRequestStatus } from "@/generated/prisma/client/client";

export const promptRequestRepository = {
  create(userId: string, data: { title: string; description: string; useCase?: string }) {
    return prisma.promptRequest.create({
      data: {
        userId,
        title: data.title,
        description: data.description,
        useCase: data.useCase,
      },
    });
  },

  findByUserId(userId: string) {
    return prisma.promptRequest.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  },

  findAll(status?: PromptRequestStatus) {
    return prisma.promptRequest.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: "desc" },
    });
  },

  findById(id: string) {
    return prisma.promptRequest.findUnique({
      where: { id },
    });
  },

  updateStatus(id: string, status: PromptRequestStatus, adminNotes?: string) {
    return prisma.promptRequest.update({
      where: { id },
      data: {
        status,
        adminNotes,
        updatedAt: new Date(),
      },
    });
  },
};
