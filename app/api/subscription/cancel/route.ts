import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { subscriptionRepository } from "@/lib/db/subscriptions";

export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const subscription = await subscriptionRepository.findActiveByUserId(session.userId);
  if (!subscription) {
    return NextResponse.json({ error: "Tidak ada langganan aktif" }, { status: 404 });
  }

  if (subscription.plan?.interval === "lifetime") {
    return NextResponse.json({ error: "Langganan lifetime tidak bisa dibatalkan" }, { status: 400 });
  }

  await subscriptionRepository.cancelSubscription(session.userId);

  return NextResponse.json({
    success: true,
    message: "Langganan dibatalkan. Akses tetap aktif sampai periode berakhir.",
    activeUntil: subscription.currentPeriodEnd?.toISOString() || null,
  });
}
