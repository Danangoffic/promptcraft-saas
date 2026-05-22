"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { promptRequestRepository } from "@/lib/db/prompt-requests";

export async function submitPromptRequest(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const useCase = formData.get("useCase") as string;

  if (!title || title.trim().length === 0) {
    return { error: "Judul tidak boleh kosong" };
  }

  if (!description || description.trim().length === 0) {
    return { error: "Deskripsi tidak boleh kosong" };
  }

  if (title.trim().length > 200) {
    return { error: "Judul maksimal 200 karakter" };
  }

  if (description.trim().length > 2000) {
    return { error: "Deskripsi maksimal 2000 karakter" };
  }

  try {
    await promptRequestRepository.create(user.id, {
      title: title.trim(),
      description: description.trim(),
      useCase: useCase?.trim(),
    });

    revalidatePath("/account/requests");
    return { success: true };
  } catch (error) {
    console.error("Failed to submit prompt request:", error);
    return { error: "Gagal mengirim request. Silakan coba lagi." };
  }
}
