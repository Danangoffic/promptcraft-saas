import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { scheduleRepository } from "@/lib/db/schedules";
import AdminNav from "@/components/dashboard/AdminNav";

export default async function AdminSchedulesPage() {
  await requireAdmin();
  const schedules = await scheduleRepository.findAll();

  const now = new Date();

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <AdminNav />

      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Admin</p>
          <h1 className="mt-3 text-3xl font-black">Generation Schedules</h1>
          <p className="mt-2 text-sm text-slate-400">
            {schedules.filter((s) => s.isActive).length} active / {schedules.length} total
          </p>
        </div>
        <Link
          href="/dashboard/schedules/new"
          className="rounded-full bg-cyan-300 px-5 py-2.5 font-bold text-slate-950"
        >
          + Schedule Baru
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {schedules.map((schedule) => {
          const isOverdue = schedule.isActive && schedule.nextRunAt && new Date(schedule.nextRunAt) < now;
          const statusColor = !schedule.isActive
            ? "bg-slate-500/20 text-slate-300"
            : isOverdue
            ? "bg-yellow-500/20 text-yellow-300"
            : "bg-green-500/20 text-green-300";
          const statusLabel = !schedule.isActive ? "Inactive" : isOverdue ? "Overdue" : "Active";

          return (
            <div
              key={schedule.id}
              className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold">{schedule.name}</h3>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusColor}`}>
                    {statusLabel}
                  </span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-300">
                    {schedule.accessLevel}
                  </span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-300">
                    {schedule.frequency}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-400 line-clamp-1">{schedule.topic}</p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                  {schedule.category && <span>Category: {schedule.category.name}</span>}
                  {schedule.modelTarget && <span>Model: {schedule.modelTarget}</span>}
                  <span>{schedule._count.jobs} jobs</span>
                  {schedule.lastRunAt && (
                    <span>
                      Last run: {new Date(schedule.lastRunAt).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                    </span>
                  )}
                  {schedule.nextRunAt && (
                    <span>
                      Next: {new Date(schedule.nextRunAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/dashboard/schedules/${schedule.id}/edit`}
                  className="rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
                >
                  Edit
                </Link>
              </div>
            </div>
          );
        })}

        {schedules.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center text-slate-400">
            Belum ada schedule. Buat yang pertama!
          </div>
        )}
      </div>
    </main>
  );
}
