"use client";

import { useState, useTransition } from "react";
import { submitPromptRequest } from "./actions";

export default function RequestForm() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const result = await submitPromptRequest(formData);
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(true);
        (document.querySelector("form") as HTMLFormElement)?.reset();
        setTimeout(() => setSuccess(false), 3000);
      }
    });
  }

  return (
    <form action={handleSubmit} className="rounded-3xl border border-white/10 bg-white/5 p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">
        Ajukan Request
      </p>

      <div className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-bold text-slate-200">Judul</label>
          <input
            type="text"
            name="title"
            placeholder="Contoh: Prompt untuk analisis sentimen media sosial"
            maxLength={200}
            required
            className="mt-2 w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white placeholder-slate-400 outline-none focus:border-cyan-300"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-200">Deskripsi</label>
          <textarea
            name="description"
            placeholder="Jelaskan prompt yang Anda butuhkan..."
            maxLength={2000}
            rows={5}
            required
            className="mt-2 w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white placeholder-slate-400 outline-none focus:border-cyan-300"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-200">Use Case (Opsional)</label>
          <input
            type="text"
            name="useCase"
            placeholder="Contoh: Marketing, Content Creation, Data Analysis"
            className="mt-2 w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white placeholder-slate-400 outline-none focus:border-cyan-300"
          />
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm text-green-300">
          Request berhasil dikirim! Admin akan meninjau request Anda.
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-6 rounded-full bg-cyan-300 px-6 py-3 font-bold text-slate-950 disabled:opacity-50"
      >
        {isPending ? "Mengirim..." : "Kirim Request"}
      </button>
    </form>
  );
}
