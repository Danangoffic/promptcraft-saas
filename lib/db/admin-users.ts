import { prisma } from "@/lib/prisma";
import type { ProfileRole } from "../../generated/prisma/client/client";

export const adminUsersRepository = {
  async findAll(options: { search?: string; role?: ProfileRole; page?: number; limit?: number } = {}) {
    const { search, role, page = 1, limit = 20 } = options;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (role) where.role = role;
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { id: search.length === 36 ? search : undefined },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.profile.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.profile.count({ where }),
    ]);

    return { users, total, totalPages: Math.ceil(total / limit) };
  },

  async findById(id: string) {
    const profile = await prisma.profile.findUnique({ where: { id } });
    if (!profile) return null;

    const [subscription, orderCount, bookmarkCount] = await Promise.all([
      prisma.subscription.findFirst({
        where: { userId: id },
        include: { plan: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.order.count({ where: { userId: id } }),
      prisma.bookmark.count({ where: { userId: id } }),
    ]);

    return { profile, subscription, orderCount, bookmarkCount };
  },

  updateRole(id: string, role: ProfileRole) {
    return prisma.profile.update({
      where: { id },
      data: { role, updatedAt: new Date() },
    });
  },
};
