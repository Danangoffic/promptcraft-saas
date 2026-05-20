interface PromptChecklistProps {
  checklist: unknown[];
}

export default function PromptChecklist({ checklist }: PromptChecklistProps) {
  if (!checklist || !Array.isArray(checklist) || checklist.length === 0) return null;

  return (
    <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="flex items-center gap-2">
        <h2 className="text-xl font-bold">Testing Checklist</h2>
        <span className="rounded-full bg-cyan-300/20 px-2 py-0.5 text-xs font-semibold text-cyan-200">
          Premium
        </span>
      </div>
      <p className="mt-1 text-xs text-slate-400">Gunakan checklist ini untuk memvalidasi output prompt</p>
      <ul className="mt-4 space-y-2">
        {checklist.map((item, i) => {
          const text = typeof item === "string" ? item : (item as Record<string, unknown>)?.check || (item as Record<string, unknown>)?.item || JSON.stringify(item);
          return (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded border border-white/20 text-xs text-slate-400">
                ☐
              </span>
              <span className="text-sm text-slate-300">{String(text)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
