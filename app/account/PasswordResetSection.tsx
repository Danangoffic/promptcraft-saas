"use client";

import { useState, useTransition } from "react";
import { requestPasswordReset } from "./actions";

interface PasswordResetSectionProps {
  email: string;
}

export default function PasswordResetSection({ email }: PasswordResetSectionProps) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleRequestReset() {
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const result = await requestPasswordReset(email);
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 5000);
      }
    });
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">
        Keamanan
      </p>

      <div className="mt-6">
        <h3 className="text-lg font-bold">Ganti Password</h3>
        <p className="mt-2 text-sm text-slate-300">
          Kirim link reset password ke email Anda untuk mengubah password.
        </p>

        <button
          onClick={handleRequestReset}
          disabled={isPending}
          className="mt-4 rounded-full bg-cyan-300 px-5 py-3 font-bold text-slate-950 disabled:opacity-50"
        >
          {isPending ? "Mengirim..." : "Kirim Link Reset"}
        </button>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
            {error}
          </div>
        )}
        {success && (
          <div className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm text-green-300">
            Link reset password telah dikirim ke {email}. Cek email Anda.
          </div>
        )}
      </div>
    </div>
  );
}
