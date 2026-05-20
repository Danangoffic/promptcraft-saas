"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function PaymentStatus() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const payment = searchParams.get("payment");

  useEffect(() => {
    if (payment) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        // Remove query param from URL without reload
        router.replace("/dashboard", { scroll: false });
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [payment, router]);

  if (!visible || !payment) return null;

  const config: Record<string, { bg: string; border: string; text: string; message: string }> = {
    success: {
      bg: "bg-green-500/10",
      border: "border-green-500/30",
      text: "text-green-300",
      message: "Pembayaran berhasil! Selamat menikmati paket Premium.",
    },
    pending: {
      bg: "bg-yellow-500/10",
      border: "border-yellow-500/30",
      text: "text-yellow-300",
      message: "Menunggu konfirmasi pembayaran. Status akan diperbarui otomatis.",
    },
    error: {
      bg: "bg-red-500/10",
      border: "border-red-500/30",
      text: "text-red-300",
      message: "Pembayaran gagal. Silakan coba lagi dari halaman pricing.",
    },
  };

  const style = config[payment] || config.error;

  return (
    <div
      className={`rounded-xl border ${style.border} ${style.bg} px-4 py-3 text-sm ${style.text} mb-6 animate-in fade-in`}
      role="alert"
    >
      {style.message}
      <button
        onClick={() => {
          setVisible(false);
          router.replace("/dashboard", { scroll: false });
        }}
        className="ml-3 font-semibold underline underline-offset-2 hover:no-underline"
      >
        Tutup
      </button>
    </div>
  );
}
