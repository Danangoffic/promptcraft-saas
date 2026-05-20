import { createClient } from "@/lib/supabase/server";

export type AccessLevel = "free" | "premium" | "enthusiast";

/**
 * Ambil status subscription user saat ini.
 * Juga return planSlug untuk menentukan access level tier.
 */
export async function getSubscriptionStatus() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return { user: null, isPremium: false, planSlug: null, accessLevel: "free" as AccessLevel };

  const { data } = await supabase
    .from("subscriptions")
    .select("id,status,current_period_end,plans(slug)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .or(`current_period_end.is.null,current_period_end.gt.${new Date().toISOString()}`)
    .maybeSingle();

  const planSlug = (data?.plans as { slug: string } | null)?.slug ?? null;
  const accessLevel = getUserAccessLevel(planSlug);

  return {
    user,
    isPremium: Boolean(data),
    subscription: data,
    planSlug,
    accessLevel
  };
}

/**
 * Tentukan access level user berdasarkan plan slug mereka.
 * - Tidak ada subscription aktif → "free"
 * - plan slug mengandung "enthusiast" → "enthusiast"
 * - plan slug mengandung "premium" → "premium"
 * - lainnya (plan berbayar lain) → "premium"
 */
export function getUserAccessLevel(planSlug: string | null | undefined): AccessLevel {
  if (!planSlug) return "free";
  const slug = planSlug.toLowerCase();
  if (slug.includes("enthusiast")) return "enthusiast";
  if (slug.includes("premium")) return "premium";
  // Plan berbayar lain default ke premium
  return "premium";
}

/**
 * Cek apakah user dengan accessLevel tertentu boleh mengakses prompt dengan promptAccessLevel.
 *
 * Hierarki akses:
 *   enthusiast ≥ premium ≥ free
 *
 * - Prompt free      → semua level boleh
 * - Prompt premium   → hanya premium & enthusiast
 * - Prompt enthusiast → hanya enthusiast
 */
export function canAccessPrompt(
  userLevel: AccessLevel,
  promptAccessLevel: AccessLevel
): boolean {
  const rank: Record<AccessLevel, number> = {
    free: 0,
    premium: 1,
    enthusiast: 2
  };

  return rank[userLevel] >= rank[promptAccessLevel];
}
