import { prisma } from "@/lib/prisma";

export const categoryRepository = {
  findAll() {
    return prisma.promptCategory.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { prompts: true, generationSchedules: true },
        },
      },
    });
  },

  findById(id: string) {
    return prisma.promptCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: { prompts: true, generationSchedules: true },
        },
      },
    });
  },

  create(input: { name: string; slug: string; description?: string; imageUrl?: string | null }) {
    return prisma.promptCategory.create({ data: input });
  },

  update(id: string, input: { name?: string; slug?: string; description?: string; imageUrl?: string | null }) {
    return prisma.promptCategory.update({
      where: { id },
      data: { ...input, updatedAt: new Date() },
    });
  },

  async delete(id: string) {
    const category = await prisma.promptCategory.findUnique({
      where: { id },
      include: { _count: { select: { prompts: true } } },
    });
    if (!category) throw new Error("Category not found");
    if (category._count.prompts > 0) {
      throw new Error("Cannot delete category that still has prompts");
    }
    return prisma.promptCategory.delete({ where: { id } });
  },

  async slugExists(slug: string, excludeId?: string) {
    const existing = await prisma.promptCategory.findUnique({ where: { slug } });
    if (!existing) return false;
    if (excludeId && existing.id === excludeId) return false;
    return true;
  },
};
