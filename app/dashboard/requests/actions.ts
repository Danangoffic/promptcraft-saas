"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { promptRequestRepository } from "@/lib/db/prompt-requests";
import type { PromptRequestStatus } from "@/generated/prisma/client/client";

export async function updateRequestStatus(
  id: string,
  status: PromptRequestStatus,
  adminNotes: string
) {
  const session = await getSession();
  if (!session) return { error: "Unauthorized" };

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user || user.role !== "admin") return { error: "Forbidden" };

  try {
    await promptRequestRepository.updateStatus(id, status, adminNotes);
    revalidatePath("/dashboard/requests");
    return { success: true };
  } catch (error) {
    console.error("Failed to update request status:", error);
    return { error: "Gagal memperbarui status." };
  }
}
