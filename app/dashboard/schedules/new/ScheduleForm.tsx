"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Category { id: string; name: string; slug: string }

interface ScheduleFormProps {
  initialData?: {
    id: string;
    name: string;
    accessLevel: string;
    categoryId: string | null;
    frequency: string;
    topic: string;
    modelTarget: string | null;
    isActive: boolean;
  };
}

export default function ScheduleForm({ initialData }: ScheduleFormProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(initialData?.name || "");
  const [accessLevel, setAccessLevel] = useState(initialData?.accessLevel || "free");
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || "");
  const [frequency, setFrequency] = useState(initialData?.frequency || "daily");
  const [topic, setTopic] = useState(initialData?.topic || "");
  const [modelTarget, setModelTarget] = useState(initialData?.modelTarget || "");
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);

  useEffect(() => {
    fetch("/api/dashboard/categories")
      .then((r) => r.json())
      .then((data) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const url = initialData
      ? `/api/dashboard/schedules/${initialData.id}`
      : "/api/dashboard/schedules";
    const method = initialData ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          accessLevel,
          categoryId: categoryId || null,
          frequency,
          topic,
          modelTarget: modelTarget || null,
          isActive,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed");
      }

      router.push("/dashboard/schedules");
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
        <label className="text-sm font-bold text-slate-300">Name *</label>
        <input value={name} onChange={(e) => setName(e.target.value)} required
          className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="text-sm font-bold text-slate-300">Access Level *</label>
          <select value={accessLevel} onChange={(e) => setAccessLevel(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300">
            <option value="free">Free</option>
            <option value="premium">Premium</option>
            <option value="enthusiast">Enthusiast</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-bold text-slate-300">Frequency *</label>
          <select value={frequency} onChange={(e) => setFrequency(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300">
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-bold text-slate-300">Category</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300">
            <option value="">— None —</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="text-sm font-bold text-slate-300">Topic *</label>
        <textarea value={topic} onChange={(e) => setTopic(e.target.value)} required rows={3}
          placeholder="Describe the prompt generation topic and direction"
          className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-cyan-300" />
      </div>

      <div>
        <label className="text-sm font-bold text-slate-300">Model Target</label>
        <input value={modelTarget} onChange={(e) => setModelTarget(e.target.value)}
          placeholder="e.g., grok-3, grok-3-mini"
          className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-cyan-300" />
      </div>

      <div className="flex items-center gap-3">
        <input type="checkbox" id="isActive" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4" />
        <label htmlFor="isActive" className="text-sm text-slate-300">Active (will be scheduled)</label>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>
      )}

      <button type="submit" disabled={loading}
        className="rounded-full bg-cyan-300 px-6 py-3 font-bold text-slate-950 disabled:opacity-50">
        {loading ? "Menyimpan..." : initialData ? "Update Schedule" : "Buat Schedule"}
      </button>
    </form>
  );
}
