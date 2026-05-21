import Link from "next/link";

interface SubscriptionCardProps {
  subscription: {
    status: string;
    currentPeriodStart: string | null;
    currentPeriodEnd: string | null;
    plan: {
      name: string;
      price: number;
      interval: string;
      features: string[];
    } | null;
  } | null;
}

export default function SubscriptionCard({ subscription }: SubscriptionCardProps) {
  const isActive = subscription?.status === "active";
  const plan = subscription?.plan;

  // Hitung sisa hari
  let daysRemaining: number | null = null;
  if (subscription?.currentPeriodEnd) {
    const end = new Date(subscription.currentPeriodEnd);
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    daysRemaining = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatInterval = (interval: string) => {
    switch (interval) {
      case "monthly":
        return "bulan";
      case "yearly":
        return "tahun";
      case "lifetime":
        return "selamanya";
      default:
        return interval;
    }
  };

  const statusConfig: Record<string, { label: string; color: string }> = {
    active: { label: "Aktif", color: "bg-green-500/20 text-green-300" },
    inactive: { label: "Tidak Aktif", color: "bg-slate-500/20 text-slate-300" },
    past_due: { label: "Jatuh Tempo", color: "bg-yellow-500/20 text-yellow-300" },
    cancelled: { label: "Dibatalkan", color: "bg-red-500/20 text-red-300" },
    expired: { label: "Kedaluwarsa", color: "bg-red-500/20 text-red-300" },
  };

  const status = subscription
    ? statusConfig[subscription.status] || statusConfig.inactive
    : statusConfig.inactive;

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">
          Langganan
        </p>
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${status.color}`}
        >
          {status.label}
        </span>
      </div>

      {isActive && plan ? (
        <>
          {/* Plan info */}
          <div className="mt-6">
            <h3 className="text-2xl font-black">{plan.name}</h3>
            <p className="mt-1 text-slate-300">
              <span className="text-xl font-bold text-white">
                Rp{Number(plan.price).toLocaleString("id-ID")}
              </span>
              <span className="text-sm text-slate-400">
                /{formatInterval(plan.interval)}
              </span>
            </p>
          </div>

          {/* Periode */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/5 bg-white/5 px-4 py-3">
              <p className="text-xs uppercase text-slate-400">Periode aktif</p>
              <p className="mt-1 text-sm font-bold text-slate-100">
                {formatDate(subscription.currentPeriodStart)} —{" "}
                {formatDate(subscription.currentPeriodEnd)}
              </p>
            </div>
            {daysRemaining !== null && plan.interval !== "lifetime" && (
              <div className="rounded-xl border border-white/5 bg-white/5 px-4 py-3">
                <p className="text-xs uppercase text-slate-400">Sisa waktu</p>
                <p className="mt-1 text-sm font-bold text-slate-100">
                  {daysRemaining} hari
                  {daysRemaining <= 7 && (
                    <span className="ml-2 text-xs text-yellow-300">
                      Segera berakhir
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>

          {/* Fitur */}
          {Array.isArray(plan.features) && plan.features.length > 0 && (
            <div className="mt-5">
              <p className="text-xs uppercase text-slate-400">Fitur yang didapat</p>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
                {plan.features.map((feature: string) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span className="mt-0.5 text-cyan-300">&#10003;</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* CTA */}
          <div className="mt-6">
            <Link
              href="/pricing"
              className="inline-flex rounded-full border border-white/20 bg-white/5 px-5 py-3 font-bold text-slate-200 hover:bg-white/10"
            >
              Kelola Langganan
            </Link>
          </div>
        </>
      ) : (
        <>
          {/* Free user */}
          <div className="mt-6">
            <h3 className="text-2xl font-black">Free Plan</h3>
            <p className="mt-2 text-sm text-slate-300">
              Kamu saat ini menggunakan paket gratis. Upgrade untuk mendapatkan
              akses ke prompt advanced, system prompts, dan fitur eksklusif
              lainnya.
            </p>
          </div>

          <ul className="mt-4 space-y-1.5 text-sm text-slate-400">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 text-cyan-300">&#10003;</span>
              <span>Akses prompt level free</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 text-cyan-300">&#10003;</span>
              <span>Bookmark hingga 5 prompt</span>
            </li>
          </ul>

          <div className="mt-6">
            <Link
              href="/pricing"
              className="inline-flex rounded-full bg-cyan-300 px-5 py-3 font-bold text-slate-950"
            >
              Upgrade ke Premium
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
