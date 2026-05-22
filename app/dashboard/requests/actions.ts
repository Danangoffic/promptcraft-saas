"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { promptRequestRepository } from "@/lib/db/prompt-requests";
import type { PromptRequestStatus } from "@/generated/prisma/client/client";

export async function updateRequestStatus(
  id: string,
  status: PromptRequestStatus,
  adminNotes: string
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    return { error: "Forbidden" };
  }

  try {
    await promptRequestRepository.updateStatus(id, status, adminNotes);
    revalidatePath("/dashboard/requests");
    return { success: true };
  } catch (error) {
    console.error("Failed to update request status:", error);
    return { error: "Gagal memperbarui status. Silakan coba lagi." };
  }
}
