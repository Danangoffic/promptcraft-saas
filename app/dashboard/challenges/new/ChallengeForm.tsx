"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ChallengeForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/dashboard/challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.get("title"),
          description: formData.get("description"),
          accessLevel: formData.get("accessLevel"),
          basePrompt: formData.get("basePrompt") || null,
          expectedLearning: formData.get("expectedLearning") || null,
          isPublished: formData.get("isPublished") === "on",
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Gagal membuat challenge");
      }

      router.push("/dashboard/challenges");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      <div>
        <label className="text-sm font-bold text-slate-300">Title *</label>
        <input
          name="title"
          required
          className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300"
        />
      </div>

      <div>
        <label className="text-sm font-bold text-slate-300">Description *</label>
        <textarea
          name="description"
          required
          rows={4}
          className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300"
        />
      </div>

      <div>
        <label className="text-sm font-bold text-slate-300">Access Level *</label>
        <select
          name="accessLevel"
          required
          className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300"
        >
          <option value="free">Free</option>
          <option value="premium">Premium</option>
          <option value="enthusiast">Enthusiast</option>
        </select>
      </div>

      <div>
        <label className="text-sm font-bold text-slate-300">Base Prompt (opsional)</label>
        <textarea
          name="basePrompt"
          rows={3}
          placeholder="Prompt referensi yang bisa dipelajari user"
          className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-cyan-300"
        />
      </div>

      <div>
        <label className="text-sm font-bold text-slate-300">Expected Learning (opsional)</label>
        <input
          name="expectedLearning"
          placeholder="Apa yang akan dipelajari user dari challenge ini"
          className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-cyan-300"
        />
      </div>

      <div className="flex items-center gap-3">
        <input type="checkbox" name="isPublished" id="isPublished" className="h-4 w-4" />
        <label htmlFor="isPublished" className="text-sm text-slate-300">Langsung publish</label>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-full bg-cyan-300 px-6 py-3 font-bold text-slate-950 disabled:opacity-50"
      >
        {loading ? "Menyimpan..." : "Buat Challenge"}
      </button>
    </form>
  );
}
