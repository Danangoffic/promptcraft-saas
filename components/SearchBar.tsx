"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";

interface SearchResult {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  accessLevel: string;
  category: { name: string } | null;
}

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    if (query.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    timeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results || []);
        setIsOpen(true);
      } catch (error) {
        console.error("Search error:", error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const accessLevelColor = (level: string) => {
    switch (level) {
      case "free":
        return "text-green-300";
      case "premium":
        return "text-cyan-300";
      case "enthusiast":
        return "text-purple-300";
      default:
        return "text-slate-300";
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim().length >= 2 && setIsOpen(true)}
          placeholder="Cari prompt..."
          className="w-full rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white placeholder-slate-400 outline-none focus:border-cyan-300"
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />
          </div>
        )}
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-2 rounded-2xl border border-white/10 bg-slate-950 shadow-lg">
          <div className="max-h-96 overflow-y-auto">
            {results.map((result) => (
              <Link
                key={result.id}
                href={`/katalog/${result.slug}`}
                onClick={() => {
                  setQuery("");
                  setIsOpen(false);
                }}
                className="block border-b border-white/5 px-4 py-3 hover:bg-white/5 transition-colors last:border-b-0"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white truncate">{result.title}</h4>
                    {result.excerpt && (
                      <p className="mt-1 text-xs text-slate-400 line-clamp-2">{result.excerpt}</p>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      {result.category && (
                        <span className="text-xs text-slate-400">{result.category.name}</span>
                      )}
                      <span className={`text-xs font-semibold ${accessLevelColor(result.accessLevel)}`}>
                        {result.accessLevel}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {isOpen && query.trim().length >= 2 && results.length === 0 && !isLoading && (
        <div className="absolute top-full left-0 right-0 z-50 mt-2 rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-center text-sm text-slate-400">
          Tidak ada hasil ditemukan
        </div>
      )}
    </div>
  );
}
