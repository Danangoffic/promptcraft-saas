import { requireAdmin } from "@/lib/auth/require-admin";
import { aiUsageRepository } from "@/lib/db/ai-usage";
import AdminNav from "@/components/dashboard/AdminNav";
import StatCard from "@/components/dashboard/StatCard";

interface Props {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminUsagePage({ searchParams }: Props) {
  await requireAdmin();

  const params = searchParams ? await searchParams : {};
  const period = typeof params.period === "string" ? parseInt(params.period, 10) : 30;
  const daysBack = [7, 30, 90].includes(period) ? period : 30;

  const [totals, byModel, daily, bySchedule, recentLogs] = await Promise.all([
    aiUsageRepository.getTotalUsage(daysBack),
    aiUsageRepository.getUsageByModel(daysBack),
    aiUsageRepository.getDailyBreakdown(daysBack),
    aiUsageRepository.getUsageBySchedule(daysBack),
    aiUsageRepository.getRecentLogs(30),
  ]);

  const avgCost = totals.count > 0 ? totals.estimatedCost / totals.count : 0;
  const maxDailyCost = Math.max(...daily.map((d) => d.estimatedCost), 0.001);

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <AdminNav />

      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Admin</p>
          <h1 className="mt-3 text-3xl font-black">AI Usage & Cost Monitor</h1>
        </div>

        {/* Period selector */}
        <div className="flex gap-2">
          {[7, 30, 90].map((d) => (
            <a
              key={d}
              href={`/dashboard/usage?period=${d}`}
              className={`rounded-full px-4 py-2 text-sm font-bold ${
                daysBack === d
                  ? "bg-cyan-300 text-slate-950"
                  : "border border-white/20 text-slate-300 hover:bg-white/10"
              }`}
            >
              {d}d
            </a>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Calls" value={totals.count} color="cyan" />
        <StatCard
          label="Total Tokens"
          value={totals.totalTokens > 1_000_000 ? `${(totals.totalTokens / 1_000_000).toFixed(1)}M` : `${(totals.totalTokens / 1_000).toFixed(0)}K`}
          subtext={`${(totals.promptTokens / 1000).toFixed(0)}K in / ${(totals.completionTokens / 1000).toFixed(0)}K out`}
          color="purple"
        />
        <StatCard
          label="Estimated Cost"
          value={`$${totals.estimatedCost.toFixed(2)}`}
          color="yellow"
        />
        <StatCard
          label="Avg Cost/Call"
          value={`$${avgCost.toFixed(4)}`}
          color="green"
        />
      </div>

      {/* Daily cost trend (CSS bar chart) */}
      {daily.length > 0 && (
        <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-bold">Daily Cost Trend</h2>
          <div className="mt-4 flex items-end gap-1" style={{ height: "120px" }}>
            {daily.slice(-Math.min(daily.length, daysBack <= 7 ? 7 : 30)).map((day) => {
              const height = Math.max(4, (day.estimatedCost / maxDailyCost) * 100);
              return (
                <div key={day.date} className="group relative flex-1" title={`${day.date}: $${day.estimatedCost.toFixed(4)} (${day.count} calls)`}>
                  <div
                    className="w-full rounded-t bg-cyan-300/60 transition-colors hover:bg-cyan-300"
                    style={{ height: `${height}%` }}
                  />
                  <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] text-slate-500 opacity-0 group-hover:opacity-100">
                    {day.date.slice(5)}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex justify-between text-xs text-slate-500">
            <span>{daily[0]?.date}</span>
            <span>{daily[daily.length - 1]?.date}</span>
          </div>
        </div>
      )}

      {/* Breakdowns */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* By Model */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-bold">Usage by Model</h2>
          {Object.keys(byModel).length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">No data</p>
          ) : (
            <div className="mt-4 space-y-3">
              {Object.entries(byModel)
                .sort((a, b) => b[1].estimatedCost - a[1].estimatedCost)
                .map(([model, data]) => (
                  <div key={model} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-4 py-3">
                    <div>
                      <p className="font-mono text-sm font-bold text-slate-200">{model}</p>
                      <p className="text-xs text-slate-400">{data.count} calls · {(data.totalTokens / 1000).toFixed(0)}K tokens</p>
                    </div>
                    <span className="font-bold text-yellow-300">${data.estimatedCost.toFixed(3)}</span>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* By Schedule */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-bold">Usage by Schedule</h2>
          {bySchedule.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">No data</p>
          ) : (
            <div className="mt-4 space-y-3">
              {bySchedule.map((item) => (
                <div key={item.scheduleName} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-4 py-3">
                  <div>
                    <p className="text-sm font-bold text-slate-200">{item.scheduleName}</p>
                    <p className="text-xs text-slate-400">{item.count} calls · {(item.totalTokens / 1000).toFixed(0)}K tokens</p>
                  </div>
                  <span className="font-bold text-yellow-300">${item.estimatedCost.toFixed(3)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent logs */}
      <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-lg font-bold">Recent Logs</h2>
        {recentLogs.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">No logs yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase text-slate-400">
                  <th className="pb-3 pr-4">Time</th>
                  <th className="pb-3 pr-4">Model</th>
                  <th className="pb-3 pr-4">Tokens</th>
                  <th className="pb-3 pr-4">Cost</th>
                  <th className="pb-3">Schedule</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentLogs.map((log) => (
                  <tr key={log.id} className="text-slate-300">
                    <td className="py-2 pr-4 text-xs text-slate-500">
                      {log.createdAt.toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="py-2 pr-4 font-mono text-xs">{log.model}</td>
                    <td className="py-2 pr-4">{log.totalTokens?.toLocaleString() || "—"}</td>
                    <td className="py-2 pr-4 text-yellow-300">${Number(log.estimatedCost || 0).toFixed(4)}</td>
                    <td className="py-2 text-xs text-slate-400">{log.scheduleName || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
