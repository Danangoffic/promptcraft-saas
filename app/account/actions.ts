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

export async function uploadAvatar(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const file = formData.get("avatar") as File;
  if (!file) {
    return { error: "File tidak ditemukan" };
  }

  if (!file.type.startsWith("image/")) {
    return { error: "File harus berupa gambar" };
  }

  if (file.size > 5 * 1024 * 1024) {
    return { error: "Ukuran file maksimal 5MB" };
  }

  try {
    const ext = file.name.split(".").pop();
    const filename = `${user.id}-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filename, file, { upsert: true });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from("avatars").getPublicUrl(filename);
    const avatarUrl = data.publicUrl;

    await prisma.profile.update({
      where: { id: user.id },
      data: {
        avatarUrl,
        updatedAt: new Date(),
      },
    });

    revalidatePath("/account");
    return { success: true, avatarUrl };
  } catch (error) {
    console.error("Failed to upload avatar:", error);
    return { error: "Gagal upload avatar. Silakan coba lagi." };
  }
}

export async function requestPasswordReset(email: string) {
  const supabase = await createClient();

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/reset-password`,
    });

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error("Failed to request password reset:", error);
    return { error: "Gagal mengirim link reset. Silakan coba lagi." };
  }
}
