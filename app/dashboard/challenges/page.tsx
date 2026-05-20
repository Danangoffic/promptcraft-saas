import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { challengeRepository } from "@/lib/db/challenges";

export default async function ChallengesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const challenges = await challengeRepository.findPublished();

  const levelConfig: Record<string, { label: string; color: string }> = {
    free: { label: "Free", color: "bg-green-500/20 text-green-300" },
    premium: { label: "Premium", color: "bg-cyan-500/20 text-cyan-300" },
    enthusiast: { label: "Enthusiast", color: "bg-purple-500/20 text-purple-300" },
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Challenges</p>
          <h1 className="mt-3 text-4xl font-black">Prompt Challenges</h1>
          <p className="mt-2 text-slate-300">
            Latih skill prompt engineering-mu dengan tantangan interaktif. Submit prompt, dapatkan evaluasi AI.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-full border border-white/20 bg-white/5 px-4 py-2 font-bold text-slate-200 hover:bg-white/10"
        >
          ← Library
        </Link>
      </div>

      {challenges.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-5xl">🏆</p>
          <h2 className="mt-4 text-xl font-bold">Belum ada challenge</h2>
          <p className="mt-2 text-sm text-slate-400">Challenge baru akan segera hadir!</p>
        </div>
      ) : (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {challenges.map((challenge) => {
            const level = levelConfig[challenge.accessLevel] || levelConfig.free;
            return (
              <Link
                key={challenge.id}
                href={`/dashboard/challenges/${challenge.id}`}
                className="rounded-3xl border border-white/10 bg-white/5 p-6 hover:bg-white/10"
              >
                <div className="mb-4 flex items-center gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${level.color}`}>
                    {level.label}
                  </span>
                </div>
                <h2 className="text-xl font-bold">{challenge.title}</h2>
                <p className="mt-3 text-sm text-slate-300 line-clamp-3">{challenge.description}</p>
                {challenge.expectedLearning && (
                  <p className="mt-4 text-xs text-slate-400">
                    Akan dipelajari: {challenge.expectedLearning}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
