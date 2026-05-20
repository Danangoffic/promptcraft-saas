"use client";

import Link from "next/link";
import CancelSubscriptionModal from "./CancelSubscriptionModal";

interface ManageSubscriptionProps {
  status: string;
  interval: string | null;
  currentPeriodEnd: string | null;
}

export default function ManageSubscription({
  status,
  interval,
  currentPeriodEnd,
}: ManageSubscriptionProps) {
  const isLifetime = interval === "lifetime";
  const isCancelled = status === "cancelled";

  if (isCancelled) {
    const endDate = currentPeriodEnd
      ? new Date(currentPeriodEnd).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : null;

    return (
      <div className="mt-6 space-y-3">
        <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/10 px-4 py-3">
          <p className="text-sm text-yellow-200">
            Langganan sudah dibatalkan. Akses tetap aktif
            {endDate && <span className="font-bold"> sampai {endDate}</span>}.
          </p>
        </div>
        <Link
          href="/pricing"
          className="inline-flex rounded-full bg-cyan-300 px-5 py-3 font-bold text-slate-950"
        >
          Berlangganan Kembali
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <Link
        href="/pricing"
        className="rounded-full border border-white/20 bg-white/5 px-5 py-3 font-bold text-slate-200 hover:bg-white/10"
      >
        Ganti Plan
      </Link>
      {!isLifetime && (
        <CancelSubscriptionModal activeUntil={currentPeriodEnd} />
      )}
    </div>
  );
}
