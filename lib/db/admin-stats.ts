import { prisma } from "@/lib/prisma";

export const adminStatsRepository = {
  async getOverview() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalUsers,
      totalActiveSubscriptions,
      totalPublishedPrompts,
      promptsThisMonth,
      totalRevenue,
      revenueThisMonth,
      activeSchedules,
      pendingReviews,
      totalChallengeSubmissions,
    ] = await Promise.all([
      prisma.profile.count(),
      prisma.subscription.count({ where: { status: "active" } }),
      prisma.prompt.count({ where: { isPublished: true } }),
      prisma.prompt.count({ where: { isPublished: true, createdAt: { gte: startOfMonth } } }),
      prisma.order.aggregate({ where: { status: "paid" }, _sum: { amount: true } }),
      prisma.order.aggregate({ where: { status: "paid", createdAt: { gte: startOfMonth } }, _sum: { amount: true } }),
      prisma.generationSchedule.count({ where: { isActive: true } }),
      prisma.generatedPromptJob.count({ where: { status: "needs_review" } }),
      prisma.promptChallengeSubmission.count({ where: { createdAt: { gte: startOfMonth } } }),
    ]);

    return {
      totalUsers,
      totalActiveSubscriptions,
      totalPublishedPrompts,
      promptsThisMonth,
      totalRevenue: totalRevenue._sum.amount || 0,
      revenueThisMonth: revenueThisMonth._sum.amount || 0,
      activeSchedules,
      pendingReviews,
      totalChallengeSubmissions,
    };
  },

  async getRecentActivity(limit = 8) {
    const [recentPrompts, recentOrders, recentJobs] = await Promise.all([
      prisma.prompt.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, title: true, createdAt: true, accessLevel: true },
      }),
      prisma.order.findMany({
        where: { status: "paid" },
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, amount: true, createdAt: true, plan: { select: { name: true } } },
      }),
      prisma.generatedPromptJob.findMany({
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, status: true, createdAt: true, schedule: { select: { name: true } } },
      }),
    ]);

    type ActivityItem = { id: string; type: string; description: string; timestamp: Date };
    const activities: ActivityItem[] = [];

    for (const p of recentPrompts) {
      activities.push({
        id: p.id,
        type: "prompt",
        description: `Prompt "${p.title}" published (${p.accessLevel})`,
        timestamp: p.createdAt,
      });
    }
    for (const o of recentOrders) {
      activities.push({
        id: o.id,
        type: "order",
        description: `Payment Rp${o.amount.toLocaleString("id-ID")} — ${o.plan?.name || "Unknown"}`,
        timestamp: o.createdAt,
      });
    }
    for (const j of recentJobs) {
      activities.push({
        id: j.id,
        type: "job",
        description: `Schedule "${j.schedule?.name || "Manual"}" → ${j.status}`,
        timestamp: j.createdAt,
      });
    }

    return activities
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  },
};
