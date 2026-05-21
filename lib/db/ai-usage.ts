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

  async getUsageBySchedule(daysBack = 30) {
    const since = new Date();
    since.setDate(since.getDate() - daysBack);

    const logs = await prisma.aiUsageLog.findMany({
      where: { createdAt: { gte: since }, jobId: { not: null } },
      include: {
        job: {
          select: { schedule: { select: { name: true } } },
        },
      },
    });

    const bySchedule: Record<string, { totalTokens: number; estimatedCost: number; count: number }> = {};

    for (const log of logs) {
      const name = log.job?.schedule?.name || "Manual / No Schedule";
      if (!bySchedule[name]) bySchedule[name] = { totalTokens: 0, estimatedCost: 0, count: 0 };
      bySchedule[name].totalTokens += log.totalTokens || 0;
      bySchedule[name].estimatedCost += Number(log.estimatedCost || 0);
      bySchedule[name].count += 1;
    }

    return Object.entries(bySchedule)
      .map(([scheduleName, data]) => ({ scheduleName, ...data }))
      .sort((a, b) => b.estimatedCost - a.estimatedCost);
  },

  async getRecentLogs(limit = 30) {
    const logs = await prisma.aiUsageLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        job: {
          select: { schedule: { select: { name: true } } },
        },
      },
    });

    return logs.map((log) => ({
      id: log.id,
      model: log.model,
      promptTokens: log.promptTokens,
      completionTokens: log.completionTokens,
      totalTokens: log.totalTokens,
      estimatedCost: log.estimatedCost,
      createdAt: log.createdAt,
      scheduleName: log.job?.schedule?.name || null,
    }));
  },
};
