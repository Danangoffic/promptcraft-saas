import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { subscriptionRepository } from "@/lib/db/subscriptions";
import ManageSubscription from "./ManageSubscription";

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  // Get subscription with access check (supports cancelled-but-still-in-period)
  const { hasAccess, subscription } = await subscriptionRepository.hasAccess(user.id);

  const plan = subscription?.plan;
  const isActive = subscription?.status === "active";
  const isCancelled = subscription?.status === "cancelled";

  // Calculate days remaining
  let daysRemaining: number | null = null;
  if (subscription?.currentPeriodEnd) {
    const end = new Date(subscription.currentPeriodEnd);
    const diff = end.getTime() - Date.now();
    daysRemaining = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  const formatDate = (d: Date | string | null) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  };

  const formatInterval = (interval: string) => {
    switch (interval) {
      case "monthly": return "bulan";
      case "yearly": return "tahun";
      case "lifetime": return "selamanya";
      default: return interval;
    }
  };

  const memberSince = new Date(profile?.created_at || user.created_at || Date.now()).toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric",
  });

  const initials = (profile?.full_name || user.email || "U")
    .split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Account</p>
      <h1 className="mt-3 text-3xl font-black">Pengaturan Akun</h1>

      {/* Profile Section */}
      <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-8">
        <div className="flex items-start gap-5">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="Avatar" className="h-16 w-16 rounded-full object-cover ring-2 ring-white/20" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cyan-300/20 text-xl font-bold text-cyan-300 ring-2 ring-white/20">
              {initials}
            </div>
          )}
          <div>
            <h2 className="text-2xl font-black">{profile?.full_name || "Belum diatur"}</h2>
            <p className="mt-1 text-sm text-slate-300">{user.email}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
          <div className="rounded-xl border border-white/5 bg-white/5 px-4 py-3">
            <p className="text-xs uppercase text-slate-400">Role</p>
            <p className="mt-1 font-bold text-slate-100">
              <span className="inline-flex items-center rounded-full bg-cyan-300/20 px-2 py-0.5 text-xs font-semibold text-cyan-200">
                {profile?.role || "user"}
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-white/5 bg-white/5 px-4 py-3">
            <p className="text-xs uppercase text-slate-400">Member sejak</p>
            <p className="mt-1 font-bold text-slate-100">{memberSince}</p>
          </div>
        </div>

        <form action="/auth/signout" method="post" className="mt-6">
          <button className="rounded-full border border-white/20 bg-white/5 px-5 py-3 font-bold text-slate-200 hover:bg-white/10">
            Sign out
          </button>
        </form>
      </div>

      {/* Subscription Section */}
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-8">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Langganan</p>
          {hasAccess && (
            <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
              isCancelled
                ? "bg-yellow-500/20 text-yellow-300"
                : "bg-green-500/20 text-green-300"
            }`}>
              {isCancelled ? "Dibatalkan" : "Aktif"}
            </span>
          )}
        </div>

        {hasAccess && plan ? (
          <>
            <div className="mt-6">
              <h3 className="text-2xl font-black">{plan.name}</h3>
              <p className="mt-1 text-slate-300">
                <span className="text-xl font-bold text-white">
                  Rp{Number(plan.price).toLocaleString("id-ID")}
                </span>
                <span className="text-sm text-slate-400">/{formatInterval(plan.interval)}</span>
              </p>
            </div>

            {/* Period info */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/5 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase text-slate-400">Periode aktif</p>
                <p className="mt-1 text-sm font-bold text-slate-100">
                  {formatDate(subscription.currentPeriodStart)} — {formatDate(subscription.currentPeriodEnd)}
                </p>
              </div>
              {daysRemaining !== null && plan.interval !== "lifetime" && (
                <div className="rounded-xl border border-white/5 bg-white/5 px-4 py-3">
                  <p className="text-xs uppercase text-slate-400">Sisa waktu</p>
                  <p className="mt-1 text-sm font-bold text-slate-100">
                    {daysRemaining} hari
                    {daysRemaining <= 7 && (
                      <span className="ml-2 text-xs text-yellow-300">Segera berakhir</span>
                    )}
                  </p>
                </div>
              )}
            </div>

            {/* Features */}
            {Array.isArray(plan.features) && (plan.features as string[]).length > 0 && (
              <div className="mt-5">
                <p className="text-xs uppercase text-slate-400">Fitur</p>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
                  {(plan.features as string[]).map((f: string) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="mt-0.5 text-cyan-300">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Manage subscription */}
            <ManageSubscription
              status={subscription.status}
              interval={plan.interval}
              currentPeriodEnd={subscription.currentPeriodEnd?.toISOString() || null}
            />
          </>
        ) : (
          <>
            <div className="mt-6">
              <h3 className="text-2xl font-black">Free Plan</h3>
              <p className="mt-2 text-sm text-slate-300">
                Kamu menggunakan paket gratis. Upgrade untuk akses prompt advanced dan fitur eksklusif.
              </p>
            </div>
            <ul className="mt-4 space-y-1.5 text-sm text-slate-400">
              <li className="flex items-start gap-2"><span className="text-cyan-300">✓</span>Akses prompt free</li>
              <li className="flex items-start gap-2"><span className="text-cyan-300">✓</span>Max 5 bookmarks</li>
              <li className="flex items-start gap-2"><span className="text-cyan-300">✓</span>Prompt challenges dasar</li>
            </ul>
            <div className="mt-6">
              <Link href="/pricing" className="inline-flex rounded-full bg-cyan-300 px-5 py-3 font-bold text-slate-950">
                Upgrade ke Premium
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
