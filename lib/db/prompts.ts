import { AccessLevel, Prisma } from "../../generated/prisma/client/client";
import { prisma } from "@/lib/prisma";

export const promptInclude = {
  category: true,
  variations: true
} satisfies Prisma.PromptInclude;

export type PromptWithRelations = Prisma.PromptGetPayload<{
  include: typeof promptInclude;
}>;

export const promptRepository = {
  findPublished(limit = 20) {
    return prisma.prompt.findMany({
      where: { isPublished: true },
      include: promptInclude,
      orderBy: { createdAt: "desc" },
      take: limit
    });
  },

  async findWithFilters({
    q,
    categorySlug,
    accessLevel,
    difficulty,
    page = 1,
    pageSize = 12,
  }: {
    q?: string;
    categorySlug?: string;
    accessLevel?: string;
    difficulty?: string;
    page?: number;
    pageSize?: number;
  }) {
    const where: Prisma.PromptWhereInput = {
      isPublished: true,
      ...(q && {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { excerpt: { contains: q, mode: "insensitive" } },
        ],
      }),
      ...(categorySlug && { category: { slug: categorySlug } }),
      ...(accessLevel && { accessLevel: accessLevel as AccessLevel }),
      ...(difficulty && {
        difficulty: difficulty as Prisma.EnumPromptDifficultyNullableFilter["equals"],
      }),
    };

    const [prompts, total] = await Promise.all([
      prisma.prompt.findMany({
        where,
        include: { category: true },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.prompt.count({ where }),
    ]);

    return { prompts, total };
  },

  findBySlug(slug: string) {
    return prisma.prompt.findFirst({
      where: { slug, isPublished: true },
      include: promptInclude
    });
  },

  findByAccessLevel(accessLevel: AccessLevel, limit = 20) {
    return prisma.prompt.findMany({
      where: { accessLevel, isPublished: true },
      include: promptInclude,
      orderBy: { createdAt: "desc" },
      take: limit
    });
  },

  createDraft(input: Prisma.PromptCreateInput) {
    return prisma.prompt.create({
      data: input,
      include: promptInclude
    });
  },

  publish(promptId: string) {
    return prisma.prompt.update({
      where: { id: promptId },
      data: { isPublished: true, updatedAt: new Date() }
    });
  },

  unpublish(promptId: string) {
    return prisma.prompt.update({
      where: { id: promptId },
      data: { isPublished: false, updatedAt: new Date() }
    });
  }
};
