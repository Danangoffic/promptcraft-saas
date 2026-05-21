import { prisma } from "@/lib/prisma";
import type { AccessLevel, GenerationFrequency } from "../../generated/prisma/client/client";

export const scheduleRepository = {
  findAll() {
    return prisma.generationSchedule.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { id: true, name: true } },
        _count: { select: { jobs: true } },
      },
    });
  },

  findById(id: string) {
    return prisma.generationSchedule.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true } },
        jobs: { orderBy: { createdAt: "desc" }, take: 5, select: { id: true, status: true, createdAt: true } },
      },
    });
  },

  create(input: {
    name: string;
    accessLevel: AccessLevel;
    categoryId?: string | null;
    frequency: GenerationFrequency;
    topic: string;
    modelTarget?: string | null;
    isActive?: boolean;
    nextRunAt?: Date | null;
  }) {
    return prisma.generationSchedule.create({ data: input });
  },

  update(
    id: string,
    input: {
      name?: string;
      accessLevel?: AccessLevel;
      categoryId?: string | null;
      frequency?: GenerationFrequency;
      topic?: string;
      modelTarget?: string | null;
      isActive?: boolean;
    }
  ) {
    return prisma.generationSchedule.update({
      where: { id },
      data: { ...input, updatedAt: new Date() },
    });
  },

  toggleActive(id: string) {
    return prisma.$transaction(async (tx) => {
      const schedule = await tx.generationSchedule.findUnique({ where: { id } });
      if (!schedule) throw new Error("Schedule not found");
      return tx.generationSchedule.update({
        where: { id },
        data: { isActive: !schedule.isActive, updatedAt: new Date() },
      });
    });
  },

  triggerNow(id: string) {
    return prisma.generationSchedule.update({
      where: { id },
      data: { nextRunAt: new Date(), updatedAt: new Date() },
    });
  },
};
