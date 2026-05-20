"use client";

import { useState, useEffect } from "react";

interface BookmarkButtonProps {
  promptId: string;
  initialBookmarked?: boolean;
  size?: "sm" | "md";
  showLabel?: boolean;
}

export default function BookmarkButton({
  promptId,
  initialBookmarked,
  size = "md",
  showLabel = false,
}: BookmarkButtonProps) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked ?? false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsCheck, setNeedsCheck] = useState(initialBookmarked === undefined);

  // Fetch initial bookmark status if not provided
  useEffect(() => {
    if (!needsCheck) return;

    async function checkStatus() {
      try {
        const res = await fetch(`/api/bookmarks/${promptId}`);
        if (res.ok) {
          const data = await res.json();
          setBookmarked(data.bookmarked);
        }
      } catch {
        // Silently fail — default to not bookmarked
      } finally {
        setNeedsCheck(false);
      }
    }

    checkStatus();
  }, [promptId, needsCheck]);

  async function handleToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    setLoading(true);
    setError(null);

    // Optimistic update
    const prev = bookmarked;
    setBookmarked(!prev);

    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promptId }),
      });

      if (!res.ok) {
        const data = await res.json();
        setBookmarked(prev); // Revert
        if (data.limitReached) {
          setError("Batas bookmark tercapai. Upgrade untuk unlimited.");
        } else {
          setError(data.error || "Gagal");
        }
        // Clear error after 3s
        setTimeout(() => setError(null), 3000);
        return;
      }

      const data = await res.json();
      setBookmarked(data.bookmarked);
    } catch {
      setBookmarked(prev); // Revert
      setError("Terjadi kesalahan");
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  }

  const sizeClasses = {
    sm: "h-8 w-8 text-base",
    md: "h-10 w-10 text-lg",
  };

  return (
    <div className="relative inline-flex items-center gap-2">
      <button
        onClick={handleToggle}
        disabled={loading}
        title={bookmarked ? "Hapus bookmark" : "Simpan bookmark"}
        className={`inline-flex items-center justify-center rounded-full border transition-all duration-200 disabled:opacity-50 ${
          sizeClasses[size]
        } ${
          bookmarked
            ? "border-cyan-300/50 bg-cyan-300/20 text-cyan-300 hover:bg-cyan-300/30"
            : "border-white/20 bg-white/5 text-slate-400 hover:border-white/40 hover:text-white"
        }`}
      >
        {bookmarked ? "♥" : "♡"}
      </button>

      {showLabel && (
        <span className="text-xs text-slate-400">
          {bookmarked ? "Tersimpan" : "Simpan"}
        </span>
      )}

      {/* Error tooltip */}
      {error && (
        <div className="absolute -bottom-10 left-0 z-10 whitespace-nowrap rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300">
          {error}
        </div>
      )}
    </div>
  );
}
