import { prisma } from "@/lib/prisma";

export const adminUserRepository = {
  async findAll(options: { search?: string; role?: string; page?: number; limit?: number } = {}) {
    const { search, role, page = 1, limit = 20 } = options;
    const where = {
      ...(search && { OR: [{ email: { contains: search, mode: "insensitive" as const } }, { fullName: { contains: search, mode: "insensitive" as const } }] }),
      ...(role && { role }),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return { users, total };
  },

  async findById(id: bigint) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return null;

    const [subscription, orderCount, bookmarkCount] = await Promise.all([
      prisma.subscription.findFirst({ where: { userId: id }, include: { plan: true } }),
      prisma.order.count({ where: { userId: id } }),
      prisma.bookmark.count({ where: { userId: id } }),
    ]);

    return { user, subscription, orderCount, bookmarkCount };
  },

  updateRole(id: bigint, role: string) {
    return prisma.user.update({
      where: { id },
      data: { role, updatedAt: new Date() },
    });
  },
};
