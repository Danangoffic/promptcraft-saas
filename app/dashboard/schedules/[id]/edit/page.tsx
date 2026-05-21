import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { scheduleRepository } from "@/lib/db/schedules";
import AdminNav from "@/components/dashboard/AdminNav";
import ScheduleForm from "../../new/ScheduleForm";

export default async function EditSchedulePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;

  const schedule = await scheduleRepository.findById(id);
  if (!schedule) notFound();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <AdminNav />
      <Link href="/dashboard/schedules" className="text-sm text-slate-400 hover:text-slate-200">
        ← Kembali
      </Link>
      <h1 className="mt-6 text-3xl font-black">Edit Schedule</h1>
      <p className="mt-2 text-sm text-slate-400">{schedule.jobs.length} recent jobs</p>

      <ScheduleForm
        initialData={{
          id: schedule.id,
          name: schedule.name,
          accessLevel: schedule.accessLevel,
          categoryId: schedule.categoryId,
          frequency: schedule.frequency,
          topic: schedule.topic,
          modelTarget: schedule.modelTarget,
          isActive: schedule.isActive,
        }}
      />

      {/* Recent jobs */}
      {schedule.jobs.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-bold">Recent Jobs</h2>
          <div className="mt-3 space-y-2">
            {schedule.jobs.map((job) => (
              <div key={job.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm">
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  job.status === "published" ? "bg-green-500/20 text-green-300" :
                  job.status === "failed" ? "bg-red-500/20 text-red-300" :
                  job.status === "needs_review" ? "bg-yellow-500/20 text-yellow-300" :
                  "bg-slate-500/20 text-slate-300"
                }`}>
                  {job.status}
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(job.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
