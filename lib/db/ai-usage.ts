import { prisma } from "@/lib/prisma";

export const aiUsageRepository = {
  log(input: {
    provider?: string;
    model: string;
    jobId?: string | null;
    promptTokens?: number | null;
    completionTokens?: number | null;
    totalTokens?: number | null;
    estimatedCost?: number | null;
  }) {
    return prisma.aiUsageLog.create({
      data: {
        provider: input.provider || "xai",
        model: input.model,
        jobId: input.jobId || null,
        promptTokens: input.promptTokens || null,
        completionTokens: input.completionTokens || null,
        totalTokens: input.totalTokens || null,
        estimatedCost: input.estimatedCost || null,
      },
    });
  },

  async getTotalUsage(daysBack = 30) {
    const since = new Date();
    since.setDate(since.getDate() - daysBack);

    const logs = await prisma.aiUsageLog.findMany({
      where: { createdAt: { gte: since } },
    });

    const totals = logs.reduce(
      (acc, log) => ({
        promptTokens: acc.promptTokens + (log.promptTokens || 0),
        completionTokens: acc.completionTokens + (log.completionTokens || 0),
        totalTokens: acc.totalTokens + (log.totalTokens || 0),
        estimatedCost: acc.estimatedCost + Number(log.estimatedCost || 0),
        count: acc.count + 1,
      }),
      { promptTokens: 0, completionTokens: 0, totalTokens: 0, estimatedCost: 0, count: 0 }
    );

    return totals;
  },

  async getUsageByModel(daysBack = 30) {
    const since = new Date();
    since.setDate(since.getDate() - daysBack);

    const logs = await prisma.aiUsageLog.findMany({
      where: { createdAt: { gte: since } },
    });

    const byModel: Record<string, { totalTokens: number; estimatedCost: number; count: number }> = {};

    for (const log of logs) {
      const model = log.model;
      if (!byModel[model]) byModel[model] = { totalTokens: 0, estimatedCost: 0, count: 0 };
      byModel[model].totalTokens += log.totalTokens || 0;
      byModel[model].estimatedCost += Number(log.estimatedCost || 0);
      byModel[model].count += 1;
    }

    return byModel;
  },

  async getDailyBreakdown(daysBack = 30) {
    const since = new Date();
    since.setDate(since.getDate() - daysBack);

    const logs = await prisma.aiUsageLog.findMany({
      where: { createdAt: { gte: since } },
      orderBy: { createdAt: "asc" },
    });

    const daily: Record<string, { totalTokens: number; estimatedCost: number; count: number }> = {};

    for (const log of logs) {
      const day = log.createdAt.toISOString().slice(0, 10);
      if (!daily[day]) daily[day] = { totalTokens: 0, estimatedCost: 0, count: 0 };
      daily[day].totalTokens += log.totalTokens || 0;
      daily[day].estimatedCost += Number(log.estimatedCost || 0);
      daily[day].count += 1;
    }

    return Object.entries(daily).map(([date, data]) => ({ date, ...data }));
  },
};
