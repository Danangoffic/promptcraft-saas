interface PromptVariablesProps {
  variables: unknown[];
}

export default function PromptVariables({ variables }: PromptVariablesProps) {
  if (!variables || !Array.isArray(variables) || variables.length === 0) return null;

  return (
    <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
      <h2 className="text-xl font-bold">Variables</h2>
      <p className="mt-1 text-xs text-slate-400">Bagian yang bisa diganti sesuai kebutuhan</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase text-slate-400">
              <th className="pb-2 pr-4">Variable</th>
              <th className="pb-2 pr-4">Deskripsi</th>
              <th className="pb-2">Contoh</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {variables.map((v, i) => {
              if (typeof v === "string") {
                return (
                  <tr key={i}>
                    <td className="py-2 pr-4 font-mono text-cyan-200">{v}</td>
                    <td className="py-2 pr-4 text-slate-300">—</td>
                    <td className="py-2 text-slate-400">—</td>
                  </tr>
                );
              }
              const obj = v as Record<string, unknown>;
              return (
                <tr key={i}>
                  <td className="py-2 pr-4 font-mono text-cyan-200">
                    {String(obj.name || obj.variable || `var_${i + 1}`)}
                  </td>
                  <td className="py-2 pr-4 text-slate-300">
                    {String(obj.description || obj.desc || "—")}
                  </td>
                  <td className="py-2 text-slate-400">
                    {String(obj.example || obj.default || "—")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
