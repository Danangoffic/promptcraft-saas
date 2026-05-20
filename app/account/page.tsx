import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { subscriptionRepository } from "@/lib/db/subscriptions";
import { orderRepository } from "@/lib/db/orders";
import ProfileSection from "./ProfileSection";
import SubscriptionCard from "./SubscriptionCard";
import OrderHistory from "./OrderHistory";

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Fetch profile, subscription, and orders in parallel
  const [profileResult, subscription, orders] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, avatar_url, role, created_at")
      .eq("id", user.id)
      .maybeSingle(),
    subscriptionRepository.findActiveByUserId(user.id),
    orderRepository.findByUserId(user.id, 10),
  ]);

  const profile = profileResult.data;

  // Serialize subscription for client component
  const subscriptionData = subscription
    ? {
        status: subscription.status,
        currentPeriodStart: subscription.currentPeriodStart?.toISOString() || null,
        currentPeriodEnd: subscription.currentPeriodEnd?.toISOString() || null,
        plan: subscription.plan
          ? {
              name: subscription.plan.name,
              price: subscription.plan.price,
              interval: subscription.plan.interval,
              features: Array.isArray(subscription.plan.features)
                ? (subscription.plan.features as string[])
                : [],
            }
          : null,
      }
    : null;

  // Serialize orders
  const ordersData = orders.map((order) => ({
    id: order.id,
    amount: order.amount,
    status: order.status,
    paymentType: order.paymentType,
    createdAt: order.createdAt.toISOString(),
    plan: order.plan ? { name: order.plan.name } : null,
  }));

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">
        Account
      </p>
      <h1 className="mt-3 text-3xl font-black">Pengaturan Akun</h1>

      <div className="mt-10 space-y-8">
        <ProfileSection
          email={user.email || ""}
          fullName={profile?.full_name || null}
          avatarUrl={profile?.avatar_url || null}
          role={profile?.role || "user"}
          createdAt={profile?.created_at || user.created_at || new Date().toISOString()}
        />

        <SubscriptionCard subscription={subscriptionData} />

        <OrderHistory orders={ordersData} />
      </div>
    </main>
  );
}
