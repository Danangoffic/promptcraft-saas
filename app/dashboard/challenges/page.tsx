import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { challengeRepository } from "@/lib/db/challenges";

export default async function AdminChallengesPage() {
  await requireAdmin();

  const challenges = await challengeRepository.findAll();

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Admin</p>
          <h1 className="mt-3 text-3xl font-black">Manage Challenges</h1>
        </div>
        <Link
          href="/dashboard/challenges/new"
          className="rounded-full bg-cyan-300 px-5 py-2.5 font-bold text-slate-950"
        >
          + Challenge Baru
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {challenges.length === 0 ? (
          <p className="text-slate-400">Belum ada challenge. Buat yang pertama!</p>
        ) : (
          challenges.map((challenge) => (
            <div
              key={challenge.id}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold">{challenge.title}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      challenge.isPublished
                        ? "bg-green-500/20 text-green-300"
                        : "bg-yellow-500/20 text-yellow-300"
                    }`}
                  >
                    {challenge.isPublished ? "Published" : "Draft"}
                  </span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-300">
                    {challenge.accessLevel}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-400">
                  {challenge._count.submissions} submissions
                </p>
              </div>
              <form action={`/dashboard/challenges/${challenge.id}/toggle`} method="POST">
                <button className="rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-white/10">
                  {challenge.isPublished ? "Unpublish" : "Publish"}
                </button>
              </form>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
