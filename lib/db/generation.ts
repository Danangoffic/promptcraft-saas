import { Prisma } from "../../generated/prisma/client/client";
import { prisma } from "@/lib/prisma";

export const generationRepository = {
  findDueSchedules(now = new Date(), limit = 5) {
    return prisma.generationSchedule.findMany({
      where: {
        isActive: true,
        nextRunAt: { lte: now }
      },
      include: { category: true },
      orderBy: { nextRunAt: "asc" },
      take: limit
    });
  },

  createJob(input: {
    scheduleId?: string | null;
    accessLevel: "free" | "premium" | "enthusiast";
    categoryId?: string | null;
    grokModel?: string | null;
    inputPrompt?: string | null;
  }) {
    return prisma.generatedPromptJob.create({
      data: {
        scheduleId: input.scheduleId,
        accessLevel: input.accessLevel,
        categoryId: input.categoryId,
        status: "generating",
        grokModel: input.grokModel,
        inputPrompt: input.inputPrompt
      }
    });
  },

  markJobGenerated(input: {
    jobId: string;
    promptId: string;
    rawOutput: Prisma.InputJsonValue;
    needsReview: boolean;
  }) {
    return prisma.generatedPromptJob.update({
      where: { id: input.jobId },
      data: {
        status: input.needsReview ? "needs_review" : "approved",
        rawOutput: input.rawOutput,
        generatedPromptId: input.promptId,
        updatedAt: new Date()
      }
    });
  },

  markJobFailed(jobId: string, errorMessage: string) {
    return prisma.generatedPromptJob.update({
      where: { id: jobId },
      data: {
        status: "failed",
        errorMessage,
        updatedAt: new Date()
      }
    });
  },

  createEvaluation(input: {
    promptId: string;
    jobId: string;
    clarityScore?: number;
    specificityScore?: number;
    creativityScore?: number;
    usabilityScore?: number;
    safetyScore?: number;
    awarenessScore?: number;
    overallScore?: number;
    evaluationNotes?: string;
    improvementSuggestions?: string;
  }) {
    return prisma.promptEvaluation.create({
      data: input
    });
  },

  updateNextRun(input: {
    scheduleId: string;
    frequency: "daily" | "weekly";
    lastRunAt?: Date;
  }) {
    const lastRunAt = input.lastRunAt || new Date();
    const nextRunAt = new Date(lastRunAt);

    if (input.frequency === "daily") nextRunAt.setDate(nextRunAt.getDate() + 1);
    else nextRunAt.setDate(nextRunAt.getDate() + 7);

    return prisma.generationSchedule.update({
      where: { id: input.scheduleId },
      data: {
        lastRunAt,
        nextRunAt,
        updatedAt: new Date()
      }
    });
  }
};
