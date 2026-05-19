import { prisma } from "@/lib/prisma";

export const planRepository = {
  findActive() {
    return prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { price: "asc" }
    });
  },

  findActiveById(id: string) {
    return prisma.plan.findFirst({
      where: { id, isActive: true }
    });
  },

  findBySlug(slug: string) {
    return prisma.plan.findUnique({
      where: { slug }
    });
  }
};
