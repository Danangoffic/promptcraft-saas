"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function updateProfile(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "Unauthorized" };

  const fullName = formData.get("fullName") as string;
  if (!fullName || fullName.trim().length === 0) return { error: "Nama tidak boleh kosong" };
  if (fullName.trim().length > 100) return { error: "Nama maksimal 100 karakter" };

  try {
    await prisma.user.update({
      where: { id: session.userId },
      data: { fullName: fullName.trim(), updatedAt: new Date() },
    });
    revalidatePath("/account");
    return { success: true };
  } catch (error) {
    console.error("Failed to update profile:", error);
    return { error: "Gagal memperbarui profil." };
  }
}

export async function uploadAvatar(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "Unauthorized" };

  const file = formData.get("avatar") as File;
  if (!file) return { error: "File tidak ditemukan" };
  if (!file.type.startsWith("image/")) return { error: "File harus berupa gambar" };
  if (file.size > 5 * 1024 * 1024) return { error: "Ukuran file maksimal 5MB" };

  // For local dev, store as data URL (production would use cloud storage)
  try {
    const buffer = await file.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    const avatarUrl = `data:${file.type};base64,${base64}`;

    await prisma.user.update({
      where: { id: session.userId },
      data: { avatarUrl, updatedAt: new Date() },
    });
    revalidatePath("/account");
    return { success: true, avatarUrl };
  } catch (error) {
    console.error("Failed to upload avatar:", error);
    return { error: "Gagal upload avatar." };
  }
}

export async function requestPasswordReset(email: string) {
  // For local auth, this is a no-op placeholder
  return { success: true, error: null as string | null };
}
