import { prisma } from "@/lib/prisma";
import type { AccessLevel } from "../../generated/prisma/client/client";

export const challengeRepository = {
  findPublished(accessLevel?: AccessLevel) {
    const where: Record<string, unknown> = { isPublished: true };
    if (accessLevel) {
      // Show challenges at or below user's level
      const levels: AccessLevel[] = ["free"];
      if (accessLevel === "premium" || accessLevel === "enthusiast") levels.push("premium");
      if (accessLevel === "enthusiast") levels.push("enthusiast");
      where.accessLevel = { in: levels };
    }

    return prisma.promptChallenge.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
  },

  findById(id: string) {
    return prisma.promptChallenge.findUnique({
      where: { id },
      include: { submissions: { orderBy: { createdAt: "desc" }, take: 50 } },
    });
  },

  getUserSubmissions(challengeId: string, userId: bigint) {
    return prisma.promptChallengeSubmission.findMany({
      where: { challengeId, userId },
      orderBy: { createdAt: "desc" },
    });
  },

  countUserSubmissions(challengeId: string, userId: bigint) {
    return prisma.promptChallengeSubmission.count({
      where: { challengeId, userId },
    });
  },

  createSubmission(input: {
    challengeId: string;
    userId: bigint;
    submittedPrompt: string;
    aiFeedback?: unknown;
    score?: number;
  }) {
    return prisma.promptChallengeSubmission.create({
      data: {
        challengeId: input.challengeId,
        userId: input.userId,
        submittedPrompt: input.submittedPrompt,
        aiFeedback: input.aiFeedback ? JSON.parse(JSON.stringify(input.aiFeedback)) : null,
        score: input.score || null,
      },
    });
  },

  // Admin methods
  findAll() {
    return prisma.promptChallenge.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { submissions: true } } },
    });
  },

  create(input: {
    title: string;
    description: string;
    accessLevel: AccessLevel;
    basePrompt?: string;
    expectedLearning?: string;
    isPublished?: boolean;
  }) {
    return prisma.promptChallenge.create({ data: input });
  },

  update(
    id: string,
    input: {
      title?: string;
      description?: string;
      accessLevel?: AccessLevel;
      basePrompt?: string;
      expectedLearning?: string;
      isPublished?: boolean;
    }
  ) {
    return prisma.promptChallenge.update({
      where: { id },
      data: { ...input, updatedAt: new Date() },
    });
  },

  delete(id: string) {
    return prisma.promptChallenge.delete({ where: { id } });
  },
};
