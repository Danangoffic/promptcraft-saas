import { prisma } from "@/lib/prisma";

export const bookmarkRepository = {
  findByUserId(userId: bigint, limit = 50) {
    return prisma.bookmark.findMany({
      where: { userId },
      include: {
        prompt: {
          select: {
            id: true,
            title: true,
            slug: true,
            excerpt: true,
            accessLevel: true,
            modelTarget: true,
            awarenessLesson: true,
            coverImageUrl: true,
            category: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },

  isBookmarked(userId: bigint, promptId: string) {
    return prisma.bookmark
      .findUnique({ where: { userId_promptId: { userId, promptId } } })
      .then(Boolean);
  },

  async toggle(userId: bigint, promptId: string) {
    const existing = await prisma.bookmark.findUnique({
      where: { userId_promptId: { userId, promptId } },
    });
    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } });
      return { bookmarked: false };
    }
    await prisma.bookmark.create({ data: { userId, promptId } });
    return { bookmarked: true };
  },

  countByUserId(userId: bigint) {
    return prisma.bookmark.count({ where: { userId } });
  },
};
