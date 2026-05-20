interface PromptBreakdownProps {
  breakdown: unknown[];
}

export default function PromptBreakdown({ breakdown }: PromptBreakdownProps) {
  if (!breakdown || !Array.isArray(breakdown) || breakdown.length === 0) return null;

  return (
    <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
      <h2 className="text-xl font-bold">Breakdown</h2>
      <p className="mt-1 text-xs text-slate-400">Langkah-langkah dan penjelasan komponen prompt</p>
      <ol className="mt-4 space-y-3">
        {breakdown.map((item, i) => {
          const text = typeof item === "string" ? item : (item as Record<string, unknown>)?.step || (item as Record<string, unknown>)?.description || JSON.stringify(item);
          const explanation = typeof item === "object" && item !== null ? (item as Record<string, unknown>)?.explanation as string | undefined : undefined;

          return (
            <li key={i} className="flex gap-3">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-cyan-300/20 text-xs font-bold text-cyan-300">
                {i + 1}
              </span>
              <div>
                <p className="text-sm text-slate-200">{String(text)}</p>
                {explanation && (
                  <p className="mt-1 text-xs text-slate-400">{explanation}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
