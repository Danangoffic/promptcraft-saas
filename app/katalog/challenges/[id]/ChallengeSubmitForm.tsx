"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ChallengeSubmitFormProps {
  challengeId: string;
  submissionsLeft: number;
}

export default function ChallengeSubmitForm({ challengeId, submissionsLeft }: ChallengeSubmitFormProps) {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    score: number;
    feedback: string;
    strengths: string[];
    improvements: string[];
    overallAssessment: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submissionsLeft <= 0) return;
    if (prompt.trim().length < 10) {
      setError("Prompt minimal 10 karakter");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`/api/challenges/${challengeId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submittedPrompt: prompt.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Gagal mengirim submission");
      }

      const data = await res.json();
      setResult(data.submission);
      setPrompt("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  if (submissionsLeft <= 0) {
    return (
      <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-5 text-center">
        <p className="text-sm text-slate-400">Kamu sudah menggunakan semua 3 submission untuk challenge ini.</p>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <form onSubmit={handleSubmit}>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Tulis prompt-mu di sini..."
          rows={6}
          className="w-full rounded-2xl border border-white/20 bg-white/5 p-4 text-sm text-white placeholder-slate-400 outline-none focus:border-cyan-300"
          disabled={loading}
        />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-slate-400">{prompt.length} karakter</span>
          <button
            type="submit"
            disabled={loading || prompt.trim().length < 10}
            className="rounded-full bg-cyan-300 px-6 py-2.5 font-bold text-slate-950 disabled:opacity-50"
          >
            {loading ? "Mengevaluasi..." : "Submit & Evaluasi"}
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-2xl border border-green-500/20 bg-green-500/5 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-green-300">Hasil Evaluasi</h3>
            <span className="rounded-full bg-cyan-300/20 px-4 py-1.5 text-lg font-black text-cyan-300">
              {result.score}/10
            </span>
          </div>
          <p className="mt-3 text-sm text-slate-300">{result.feedback}</p>

          {result.strengths.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-bold uppercase text-green-300">Kekuatan</p>
              <ul className="mt-1 space-y-1 text-sm text-slate-300">
                {result.strengths.map((s, i) => (
                  <li key={i}>✓ {s}</li>
                ))}
              </ul>
            </div>
          )}

          {result.improvements.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-bold uppercase text-yellow-300">Bisa Diperbaiki</p>
              <ul className="mt-1 space-y-1 text-sm text-slate-300">
                {result.improvements.map((s, i) => (
                  <li key={i}>→ {s}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="mt-4 text-xs text-slate-400">{result.overallAssessment}</p>
        </div>
      )}
    </div>
  );
}
