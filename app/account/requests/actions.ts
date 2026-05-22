"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { promptRequestRepository } from "@/lib/db/prompt-requests";

export async function submitPromptRequest(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "Unauthorized" };

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const useCase = formData.get("useCase") as string;

  if (!title || title.trim().length === 0) return { error: "Judul tidak boleh kosong" };
  if (!description || description.trim().length === 0) return { error: "Deskripsi tidak boleh kosong" };

  try {
    await promptRequestRepository.create(session.userId, {
      title: title.trim(),
      description: description.trim(),
      useCase: useCase?.trim(),
    });
    revalidatePath("/account/requests");
    return { success: true };
  } catch (error) {
    console.error("Failed to submit prompt request:", error);
    return { error: "Gagal mengirim request." };
  }
}
