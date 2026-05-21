"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface DashboardFiltersProps {
  categories: Category[];
}

export default function DashboardFilters({ categories }: DashboardFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") || "");

  const currentCategory = searchParams.get("category") || "";
  const currentLevel = searchParams.get("level") || "";
  const currentDifficulty = searchParams.get("difficulty") || "";

  const updateFilters = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("page"); // Reset page on filter change
      router.push(`/dashboard?${params.toString()}`);
    },
    [router, searchParams]
  );

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    updateFilters("q", search.trim());
  }

  function clearAll() {
    setSearch("");
    router.push("/dashboard");
  }

  const hasFilters = searchParams.get("q") || currentCategory || currentLevel || currentDifficulty;

  return (
    <div className="mt-8 space-y-4">
      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari prompt..."
          className="flex-1 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm text-white placeholder-slate-400 outline-none focus:border-cyan-300"
        />
        <button
          type="submit"
          className="rounded-full bg-cyan-300 px-5 py-2.5 text-sm font-bold text-slate-950"
        >
          Cari
        </button>
      </form>

      {/* Filter dropdowns */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={currentCategory}
          onChange={(e) => updateFilters("category", e.target.value)}
          className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm text-slate-200 outline-none focus:border-cyan-300"
        >
          <option value="">Semua Kategori</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={currentLevel}
          onChange={(e) => updateFilters("level", e.target.value)}
          className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm text-slate-200 outline-none focus:border-cyan-300"
        >
          <option value="">Semua Level</option>
          <option value="free">Free</option>
          <option value="premium">Premium</option>
          <option value="enthusiast">Enthusiast</option>
        </select>

        <select
          value={currentDifficulty}
          onChange={(e) => updateFilters("difficulty", e.target.value)}
          className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm text-slate-200 outline-none focus:border-cyan-300"
        >
          <option value="">Semua Difficulty</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>

        {hasFilters && (
          <button
            onClick={clearAll}
            className="rounded-full border border-white/20 px-4 py-2 text-sm text-slate-400 hover:bg-white/10 hover:text-white"
          >
            ✕ Reset
          </button>
        )}
      </div>
    </div>
  );
}
