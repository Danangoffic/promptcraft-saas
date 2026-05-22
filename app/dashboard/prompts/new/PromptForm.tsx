"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Tooltip } from "flowbite-react";

const RichEditor = dynamic(() => import("@/components/RichEditor"), { ssr: false, loading: () => <div className="mt-1 h-48 rounded-xl border border-white/20 bg-white/5 animate-pulse" /> });

interface Category { id: string; name: string }
interface Variation { id?: string; title: string; content: string; notes?: string }

interface PromptFormProps {
  initialData?: {
    id: string; title: string; slug: string; categoryId: string | null;
    excerpt: string | null; content: string; negativePrompt: string | null;
    modelTarget: string | null; useCase: string | null; difficulty: string | null;
    accessLevel: string; awarenessLesson: string | null; breakdown: unknown[];
    variables: unknown[]; testingChecklist: unknown[]; failureModes: unknown[];
    coverImageUrl: string | null; isPublished: boolean; variations?: Variation[];
  };
}

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
}

export default function PromptForm({ initialData }: PromptFormProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState(initialData?.title || "");
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || "");
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [negativePrompt, setNegativePrompt] = useState(initialData?.negativePrompt || "");
  const [modelTarget, setModelTarget] = useState(initialData?.modelTarget || "");
  const [useCase, setUseCase] = useState(initialData?.useCase || "");
  const [difficulty, setDifficulty] = useState(initialData?.difficulty || "");
  const [accessLevel, setAccessLevel] = useState(initialData?.accessLevel || "premium");
  const [awarenessLesson, setAwarenessLesson] = useState(initialData?.awarenessLesson || "");
  const [isPublished, setIsPublished] = useState(initialData?.isPublished || false);

  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(initialData?.coverImageUrl || null);

  const [breakdown, setBreakdown] = useState(JSON.stringify(initialData?.breakdown || [], null, 2));
  const [variables, setVariables] = useState(JSON.stringify(initialData?.variables || [], null, 2));
  const [testingChecklist, setTestingChecklist] = useState(JSON.stringify(initialData?.testingChecklist || [], null, 2));
  const [failureModes, setFailureModes] = useState(JSON.stringify(initialData?.failureModes || [], null, 2));

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((data) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  function handleCoverImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverImageFile(file);
    setCoverImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const slug = initialData?.slug || slugify(title);

    let coverImageUrl = initialData?.coverImageUrl || null;
    if (coverImageFile) {
      const buffer = await coverImageFile.arrayBuffer();
      coverImageUrl = `data:${coverImageFile.type};base64,${Buffer.from(buffer).toString("base64")}`;
    } else if (coverImagePreview && coverImagePreview.startsWith("data:")) {
      coverImageUrl = coverImagePreview;
    }

    const url = initialData ? `/api/admin/prompts/${initialData.id}` : "/api/admin/prompts";
    const method = initialData ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title, slug, categoryId: categoryId || null, excerpt: excerpt || null,
          content, negativePrompt: negativePrompt || null, modelTarget: modelTarget || null,
          useCase: useCase || null, difficulty: difficulty || null, accessLevel,
          awarenessLesson: awarenessLesson || null, coverImageUrl,
          isPublished, breakdown, variables, testingChecklist, failureModes,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed");
      }
      router.push("/dashboard/prompts");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      {/* Basic Info */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h3 className="text-lg font-bold">Basic Info</h3>
        <div className="mt-4 space-y-4">
          <div>
            <label className="text-sm font-bold text-slate-300">Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required
              className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300" />
            {title && !initialData && (
              <p className="mt-1 text-xs text-slate-500">Slug: {slugify(title)}</p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-sm font-bold text-slate-300">Access Level *</label>
              <select value={accessLevel} onChange={(e) => setAccessLevel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none">
                <option value="free">Free</option>
                <option value="premium">Premium</option>
                <option value="enthusiast">Enthusiast</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-bold text-slate-300">Difficulty</label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none">
                <option value="">— None —</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-bold text-slate-300">Category</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none">
                <option value="">— None —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-bold text-slate-300">Excerpt</label>
              <Tooltip content="Ringkasan singkat (1-2 kalimat) yang ditampilkan di kartu katalog sebagai preview prompt. Buat semenarik mungkin agar user tertarik membuka detail." placement="right" style="dark">
                <span className="flex h-4 w-4 cursor-help items-center justify-center rounded-full border border-slate-500 text-xs text-slate-400">?</span>
              </Tooltip>
            </div>
            <textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} rows={2}
              className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300" />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-300">Content (Main Prompt) *</label>
            <RichEditor value={content} onChange={setContent} rows={10} />
          </div>
        </div>
      </section>

      {/* Advanced */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h3 className="text-lg font-bold">Advanced</h3>
        <div className="mt-4 space-y-4">
          <div>
            <label className="text-sm font-bold text-slate-300">Negative Prompt</label>
            <textarea value={negativePrompt} onChange={(e) => setNegativePrompt(e.target.value)} rows={3}
              className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-bold text-slate-300">Model Target</label>
              <input value={modelTarget} onChange={(e) => setModelTarget(e.target.value)}
                placeholder="e.g., ChatGPT, Midjourney"
                className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-cyan-300" />
            </div>
            <div>
              <label className="text-sm font-bold text-slate-300">Use Case</label>
              <input value={useCase} onChange={(e) => setUseCase(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300" />
            </div>
          </div>
          <div>
            <label className="text-sm font-bold text-slate-300">Awareness Lesson</label>
            <textarea value={awarenessLesson} onChange={(e) => setAwarenessLesson(e.target.value)} rows={3}
              className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-300" />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-300">Cover Image</label>
            <div className="mt-2">
              <input type="file" accept="image/*" onChange={handleCoverImageChange}
                className="text-sm text-slate-300 file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-sm file:font-bold file:text-slate-200 hover:file:bg-white/20" />
            </div>
            {coverImagePreview && (
              <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                <p className="mb-2 text-xs font-semibold text-slate-400">Preview</p>
                <img src={coverImagePreview} alt="Cover Preview" className="max-h-48 w-full rounded-xl object-cover" />
                <button type="button" onClick={() => { setCoverImageFile(null); setCoverImagePreview(null); }}
                  className="mt-2 text-xs text-red-400 hover:text-red-300">
                  Hapus gambar
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* JSON Data */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h3 className="text-lg font-bold">JSON Data</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            { label: "Breakdown", value: breakdown, set: setBreakdown },
            { label: "Variables", value: variables, set: setVariables },
            { label: "Testing Checklist", value: testingChecklist, set: setTestingChecklist },
            { label: "Failure Modes", value: failureModes, set: setFailureModes },
          ].map(({ label, value, set }) => (
            <div key={label}>
              <label className="text-sm font-bold text-slate-300">{label}</label>
              <textarea value={value} onChange={(e) => set(e.target.value)} rows={5}
                className="mt-1 w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 font-mono text-xs text-white outline-none focus:border-cyan-300" />
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center gap-3">
        <input type="checkbox" id="isPublished" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="h-4 w-4" />
        <label htmlFor="isPublished" className="text-sm text-slate-300">Publish immediately</label>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>
      )}

      <div className="flex gap-3">
        <button type="submit" disabled={loading}
          className="rounded-full bg-cyan-300 px-6 py-3 font-bold text-black disabled:opacity-50">
          {loading ? "Menyimpan..." : initialData ? "Update Prompt" : "Create Prompt"}
        </button>
        <button type="button" onClick={() => router.push("/dashboard/prompts")}
          className="rounded-full border border-white/20 px-6 py-3 font-bold text-slate-300 hover:bg-white/10">
          Cancel
        </button>
      </div>
    </form>
  );
}
