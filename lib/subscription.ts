import { createClient } from "@/lib/supabase/server";

export async function getSubscriptionStatus() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { user: null, isPremium: false };

  // Check for active subscription OR cancelled-but-still-in-period
  const { data } = await supabase
    .from("subscriptions")
    .select("id,status,current_period_end,plan_id")
    .eq("user_id", user.id)
    .in("status", ["active", "cancelled"])
    .or(`current_period_end.is.null,current_period_end.gt.${new Date().toISOString()}`)
    .maybeSingle();

  return { user, isPremium: Boolean(data), subscription: data };
}
