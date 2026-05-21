import { prisma } from "@/lib/prisma";
import type { AccessLevel, PromptDifficulty, Prisma } from "../../generated/prisma/client/client";

const PAGE_SIZE = 20;

export const adminPromptsRepository = {
  async findAll(options: {
    search?: string;
    categoryId?: string;
    accessLevel?: AccessLevel;
    isPublished?: boolean;
    page?: number;
  } = {}) {
    const { search, categoryId, accessLevel, isPublished, page = 1 } = options;
    const skip = (page - 1) * PAGE_SIZE;

    const where: Prisma.PromptWhereInput = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { slug: { contains: search, mode: "insensitive" } },
      ];
    }
    if (categoryId) where.categoryId = categoryId;
    if (accessLevel) where.accessLevel = accessLevel;
    if (isPublished !== undefined) where.isPublished = isPublished;

    const [prompts, total] = await Promise.all([
      prisma.prompt.findMany({
        where,
        include: {
          category: { select: { name: true } },
          _count: { select: { bookmarks: true, variations: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: PAGE_SIZE,
      }),
      prisma.prompt.count({ where }),
    ]);

    return { prompts, total, totalPages: Math.ceil(total / PAGE_SIZE) };
  },

  findByIdFull(id: string) {
    return prisma.prompt.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true } },
        variations: true,
        _count: { select: { bookmarks: true } },
      },
    });
  },

  create(input: {
    title: string;
    slug: string;
    categoryId?: string | null;
    excerpt?: string | null;
    content: string;
    negativePrompt?: string | null;
    modelTarget?: string | null;
    useCase?: string | null;
    difficulty?: PromptDifficulty | null;
    accessLevel: AccessLevel;
    awarenessLesson?: string | null;
    breakdown?: Prisma.InputJsonValue;
    variables?: Prisma.InputJsonValue;
    testingChecklist?: Prisma.InputJsonValue;
    failureModes?: Prisma.InputJsonValue;
    coverImageUrl?: string | null;
    isPublished?: boolean;
    createdBy?: string | null;
  }) {
    return prisma.prompt.create({ data: input });
  },

  update(id: string, input: {
    title?: string;
    slug?: string;
    categoryId?: string | null;
    excerpt?: string | null;
    content?: string;
    negativePrompt?: string | null;
    modelTarget?: string | null;
    useCase?: string | null;
    difficulty?: PromptDifficulty | null;
    accessLevel?: AccessLevel;
    awarenessLesson?: string | null;
    breakdown?: Prisma.InputJsonValue;
    variables?: Prisma.InputJsonValue;
    testingChecklist?: Prisma.InputJsonValue;
    failureModes?: Prisma.InputJsonValue;
    coverImageUrl?: string | null;
    isPublished?: boolean;
  }) {
    return prisma.prompt.update({
      where: { id },
      data: { ...input, updatedAt: new Date() },
    });
  },

  togglePublish(id: string) {
    return prisma.$transaction(async (tx) => {
      const prompt = await tx.prompt.findUnique({ where: { id } });
      if (!prompt) throw new Error("Prompt not found");
      return tx.prompt.update({
        where: { id },
        data: { isPublished: !prompt.isPublished, updatedAt: new Date() },
      });
    });
  },

  delete(id: string) {
    return prisma.prompt.delete({ where: { id } });
  },

  async slugExists(slug: string, excludeId?: string) {
    const existing = await prisma.prompt.findUnique({ where: { slug } });
    if (!existing) return false;
    if (excludeId && existing.id === excludeId) return false;
    return true;
  },

  // Variations
  addVariation(promptId: string, input: { title: string; content: string; notes?: string }) {
    return prisma.promptVariation.create({
      data: { promptId, ...input },
    });
  },

  deleteVariation(variationId: string) {
    return prisma.promptVariation.delete({ where: { id: variationId } });
  },
};
