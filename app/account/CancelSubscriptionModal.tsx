"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface CancelSubscriptionModalProps {
  activeUntil: string | null;
}

export default function CancelSubscriptionModal({ activeUntil }: CancelSubscriptionModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formattedDate = activeUntil
    ? new Date(activeUntil).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  async function handleCancel() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/subscription/cancel", { method: "POST" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Gagal membatalkan langganan");
      }
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-full border border-red-500/30 px-5 py-3 text-sm font-bold text-red-300 hover:bg-red-500/10"
      >
        Batalkan Langganan
      </button>

      {/* Modal overlay */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-8">
            <h2 className="text-xl font-black text-white">Batalkan Langganan?</h2>

            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <p>
                Akses premium tetap aktif sampai:
              </p>
              {formattedDate && (
                <p className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-bold text-white">
                  {formattedDate}
                </p>
              )}
              <p>
                Setelah itu, akun kamu kembali ke Free Plan. Kamu bisa berlangganan kembali kapan saja.
              </p>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
                {error}
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setOpen(false)}
                disabled={loading}
                className="flex-1 rounded-full border border-white/20 px-5 py-3 font-bold text-slate-200 hover:bg-white/10"
              >
                Tetap Berlangganan
              </button>
              <button
                onClick={handleCancel}
                disabled={loading}
                className="flex-1 rounded-full bg-red-500 px-5 py-3 font-bold text-white disabled:opacity-50"
              >
                {loading ? "Memproses..." : "Ya, Batalkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
