"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface CategoryFormProps {
  initialData?: { id: string; name: string; slug: string; description: string | null };
}

export default function CategoryForm({ initialData }: CategoryFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialData?.name || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slugManual, setSlugManual] = useState(!!initialData);

  function generateSlug(text: string) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  }

  function handleNameChange(value: string) {
    setName(value);
    if (!slugManual) {
      setSlug(generateSlug(value));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const url = initialData
      ? `/api/dashboard/categories/${initialData.id}`
      : "/api/dashboard/categories";
    const method = initialData ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, description: description || null }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed");
      }

      router.push("/dashboard/categories");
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
        <input
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          required
          className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300"
        />
      </div>

      <div>
        <label className="text-sm font-bold text-slate-300">Slug *</label>
        <input
          value={slug}
          onChange={(e) => { setSlug(e.target.value); setSlugManual(true); }}
          required
          pattern="^[a-z0-9-]+$"
          className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 font-mono text-sm text-white outline-none focus:border-cyan-300"
        />
        <p className="mt-1 text-xs text-slate-500">Huruf kecil, angka, dan dash saja</p>
      </div>

      <div>
        <label className="text-sm font-bold text-slate-300">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300"
        />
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
        {loading ? "Menyimpan..." : initialData ? "Update Category" : "Buat Category"}
      </button>
    </form>
  );
}
