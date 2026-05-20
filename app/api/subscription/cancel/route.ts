import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { subscriptionRepository } from "@/lib/db/subscriptions";

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Find active subscription
  const subscription = await subscriptionRepository.findActiveByUserId(user.id);
  if (!subscription) {
    return NextResponse.json({ error: "Tidak ada langganan aktif" }, { status: 404 });
  }

  // Don't allow cancellation of lifetime plans
  if (subscription.plan?.interval === "lifetime") {
    return NextResponse.json(
      { error: "Langganan lifetime tidak bisa dibatalkan" },
      { status: 400 }
    );
  }

  // Cancel the subscription
  await subscriptionRepository.cancelSubscription(user.id);

  return NextResponse.json({
    success: true,
    message: "Langganan dibatalkan. Akses tetap aktif sampai periode berakhir.",
    activeUntil: subscription.currentPeriodEnd?.toISOString() || null,
  });
}
