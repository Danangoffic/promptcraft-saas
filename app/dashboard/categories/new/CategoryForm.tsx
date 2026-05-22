"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface CategoryFormProps {
  initialData?: { id: string; name: string; slug: string; description: string | null; imageUrl?: string | null };
}

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
}

export default function CategoryForm({ initialData }: CategoryFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(initialData?.imageUrl || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const slug = initialData?.slug || slugify(name);
    let imageUrl = initialData?.imageUrl || null;

    // Convert image to base64 for local storage
    if (imageFile) {
      const buffer = await imageFile.arrayBuffer();
      const base64 = Buffer.from(buffer).toString("base64");
      imageUrl = `data:${imageFile.type};base64,${base64}`;
    }

    const url = initialData ? `/api/admin/categories/${initialData.id}` : "/api/admin/categories";
    const method = initialData ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, description: description || null, imageUrl }),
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
          onChange={(e) => setName(e.target.value)}
          required
          className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300"
        />
        {name && !initialData && (
          <p className="mt-1 text-xs text-slate-500">Slug: {slugify(name)}</p>
        )}
      </div>

      <div>
        <label className="text-sm font-bold text-slate-300">Image</label>
        <div className="mt-2">
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="text-sm text-slate-300 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-sm file:font-bold file:text-slate-200 hover:file:bg-white/20"
          />
        </div>
        {imagePreview && (
          <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="mb-2 text-xs font-semibold text-slate-400">Preview</p>
            <img
              src={imagePreview}
              alt="Preview"
              className="max-h-48 w-full rounded-xl object-cover"
            />
            <button
              type="button"
              onClick={() => { setImageFile(null); setImagePreview(null); }}
              className="mt-2 text-xs text-red-400 hover:text-red-300"
            >
              Hapus gambar
            </button>
          </div>
        )}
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
