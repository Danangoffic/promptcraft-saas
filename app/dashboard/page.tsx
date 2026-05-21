import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { adminStatsRepository } from "@/lib/db/admin-stats";
import { aiUsageRepository } from "@/lib/db/ai-usage";
import AdminNav from "@/components/dashboard/AdminNav";
import StatCard from "@/components/dashboard/StatCard";

export default async function AdminDashboardPage() {
  await requireAdmin();

  const [stats, aiUsage, recentActivity] = await Promise.all([
    adminStatsRepository.getOverview(),
    aiUsageRepository.getTotalUsage(30),
    adminStatsRepository.getRecentActivity(),
  ]);

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <AdminNav />

      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Admin</p>
        <h1 className="mt-3 text-4xl font-black">Dashboard</h1>
      </div>

      {/* Main stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Users" value={stats.totalUsers} color="cyan" />
        <StatCard
          label="Active Subscriptions"
          value={stats.totalActiveSubscriptions}
          color="green"
        />
        <StatCard
          label="Published Prompts"
          value={stats.totalPublishedPrompts}
          subtext={`+${stats.promptsThisMonth} bulan ini`}
          color="purple"
        />
        <StatCard
          label="Revenue (All Time)"
          value={`Rp${stats.totalRevenue.toLocaleString("id-ID")}`}
          subtext={`Rp${stats.revenueThisMonth.toLocaleString("id-ID")} bulan ini`}
          color="yellow"
        />
      </div>

      {/* Secondary stats */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending Reviews" value={stats.pendingReviews} color="red" />
        <StatCard label="Active Schedules" value={stats.activeSchedules} color="green" />
        <StatCard
          label="AI Cost (30d)"
          value={`$${aiUsage.estimatedCost.toFixed(2)}`}
          subtext={`${aiUsage.count} calls`}
          color="yellow"
        />
        <StatCard
          label="Challenge Submissions"
          value={stats.totalChallengeSubmissions}
          subtext="bulan ini"
          color="purple"
        />
      </div>

      {/* Quick links + Recent activity */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Quick Links */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-bold">Quick Links</h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {[
              { href: "/dashboard/review-queue", label: "Review Queue", count: stats.pendingReviews },
              { href: "/dashboard/prompts", label: "Manage Prompts" },
              { href: "/dashboard/categories", label: "Categories" },
              { href: "/dashboard/schedules", label: "Schedules" },
              { href: "/dashboard/users", label: "User Management" },
              { href: "/dashboard/usage", label: "AI Usage Monitor" },
              { href: "/dashboard/challenges", label: "Challenges" },
              { href: "/dashboard/prompts/new", label: "+ New Prompt" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold text-slate-200 hover:bg-white/10"
              >
                <span>{item.label}</span>
                {item.count !== undefined && item.count > 0 && (
                  <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-300">
                    {item.count}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-bold">Recent Activity</h2>
          {recentActivity.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">No recent activity.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {recentActivity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-white/5 bg-white/5 px-4 py-3"
                >
                  <div>
                    <span className={`mr-2 text-xs font-bold uppercase ${
                      item.type === "prompt" ? "text-purple-300" :
                      item.type === "order" ? "text-green-300" : "text-cyan-300"
                    }`}>
                      {item.type}
                    </span>
                    <span className="text-sm text-slate-300">{item.description}</span>
                  </div>
                  <span className="whitespace-nowrap text-xs text-slate-500">
                    {item.timestamp.toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
