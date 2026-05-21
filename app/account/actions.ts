"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const fullName = formData.get("fullName") as string;

  if (!fullName || fullName.trim().length === 0) {
    return { error: "Nama tidak boleh kosong" };
  }

  if (fullName.trim().length > 100) {
    return { error: "Nama maksimal 100 karakter" };
  }

  try {
    // Update profile di database
    await prisma.profile.update({
      where: { id: user.id },
      data: {
        fullName: fullName.trim(),
        updatedAt: new Date(),
      },
    });

    // Update user_metadata di Supabase Auth
    await supabase.auth.updateUser({
      data: { full_name: fullName.trim() },
    });

    revalidatePath("/account");
    return { success: true };
  } catch (error) {
    console.error("Failed to update profile:", error);
    return { error: "Gagal memperbarui profil. Silakan coba lagi." };
  }
}
