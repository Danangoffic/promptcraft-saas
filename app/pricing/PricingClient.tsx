"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

declare global {
  interface Window {
    snap: {
      pay: (
        token: string,
        options: {
          onSuccess?: (result: Record<string, unknown>) => void;
          onPending?: (result: Record<string, unknown>) => void;
          onError?: (result: Record<string, unknown>) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

interface Plan {
  id: string;
  name: string;
  slug: string;
  price: number;
  interval: string;
  description: string | null;
  features: string[];
}

interface PricingClientProps {
  plans: Plan[];
  isLoggedIn: boolean;
}

export default function PricingClient({ plans, isLoggedIn }: PricingClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleUpgrade(planId: string) {
    if (!isLoggedIn) {
      router.push("/login?redirect=/pricing");
      return;
    }

    setLoading(planId);
    setError(null);

    try {
      const res = await fetch("/api/midtrans/create-transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Gagal membuat transaksi");
      }

      const { token } = await res.json();

      if (!window.snap) {
        throw new Error("Payment system belum siap. Silakan refresh halaman.");
      }

      window.snap.pay(token, {
        onSuccess(result) {
          console.log("Payment success:", result);
          router.push("/dashboard?payment=success");
        },
        onPending(result) {
          console.log("Payment pending:", result);
          router.push("/dashboard?payment=pending");
        },
        onError(result) {
          console.error("Payment error:", result);
          setError("Pembayaran gagal. Silakan coba lagi.");
        },
        onClose() {
          console.log("Payment popup closed");
          setLoading(null);
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(null);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-4xl font-black">Pilih paket PromptCraft</h1>
      <p className="mt-3 max-w-2xl text-slate-300">
        Free untuk mulai belajar, Premium untuk konten advanced, Enthusiast untuk
        prompt system dan eksperimen mendalam.
      </p>

      {error && (
        <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="rounded-3xl border border-white/10 bg-white/5 p-6"
          >
            <h2 className="text-2xl font-bold">{plan.name}</h2>
            <p className="mt-2 text-slate-300">{plan.description}</p>
            <p className="mt-6 text-3xl font-black">
              Rp{Number(plan.price).toLocaleString("id-ID")}
            </p>
            <p className="text-sm text-slate-400">/{plan.interval}</p>
            <ul className="mt-6 space-y-2 text-sm text-slate-300">
              {(Array.isArray(plan.features) ? plan.features : []).map(
                (feature: string) => (
                  <li key={feature}>• {feature}</li>
                )
              )}
            </ul>
            {plan.price === 0 ? (
              <button
                onClick={() => router.push("/dashboard")}
                className="mt-6 inline-flex rounded-full bg-white px-4 py-2 font-bold text-slate-950"
              >
                Mulai Gratis
              </button>
            ) : (
              <button
                onClick={() => handleUpgrade(plan.id)}
                disabled={loading === plan.id}
                className="mt-6 inline-flex rounded-full bg-cyan-300 px-4 py-2 font-bold text-slate-950 disabled:opacity-50"
              >
                {loading === plan.id ? "Memproses..." : "Upgrade"}
              </button>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
