interface PromptFailureModesProps {
  failureModes: unknown[];
}

export default function PromptFailureModes({ failureModes }: PromptFailureModesProps) {
  if (!failureModes || !Array.isArray(failureModes) || failureModes.length === 0) return null;

  return (
    <section className="mt-6 rounded-3xl border border-red-500/20 bg-red-500/5 p-6">
      <div className="flex items-center gap-2">
        <h2 className="text-xl font-bold">Failure Modes</h2>
        <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-xs font-semibold text-purple-300">
          Enthusiast
        </span>
      </div>
      <p className="mt-1 text-xs text-slate-400">Apa yang bisa salah dengan prompt ini dan cara mengatasinya</p>
      <div className="mt-4 space-y-3">
        {failureModes.map((item, i) => {
          if (typeof item === "string") {
            return (
              <div key={i} className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
                <p className="text-sm text-red-200">{item}</p>
              </div>
            );
          }
          const obj = item as Record<string, unknown>;
          const mitigation = obj.mitigation || obj.fix || obj.solution;
          return (
            <div key={i} className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
              <p className="text-sm font-bold text-red-200">
                {String(obj.mode || obj.failure || obj.issue || `Failure mode ${i + 1}`)}
              </p>
              {mitigation != null && (
                <p className="mt-1 text-xs text-slate-400">
                  Mitigasi: {String(mitigation)}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
