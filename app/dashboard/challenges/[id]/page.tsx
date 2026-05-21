import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { challengeRepository } from "@/lib/db/challenges";
import ChallengeSubmitForm from "./ChallengeSubmitForm";

export default async function ChallengeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const challenge = await challengeRepository.findById(id);
  if (!challenge || !challenge.isPublished) notFound();

  const userSubmissions = await challengeRepository.getUserSubmissions(id, user.id);
  const submissionsLeft = Math.max(0, 3 - userSubmissions.length);

  const levelConfig: Record<string, { label: string; color: string }> = {
    free: { label: "Free", color: "bg-green-500/20 text-green-300" },
    premium: { label: "Premium", color: "bg-cyan-500/20 text-cyan-300" },
    enthusiast: { label: "Enthusiast", color: "bg-purple-500/20 text-purple-300" },
  };
  const level = levelConfig[challenge.accessLevel] || levelConfig.free;

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <Link href="/dashboard/challenges" className="text-sm text-slate-400 hover:text-slate-200">
        ← Kembali ke Challenges
      </Link>

      <div className="mt-6">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${level.color}`}>
          {level.label}
        </span>
        <h1 className="mt-4 text-4xl font-black">{challenge.title}</h1>
        <p className="mt-3 text-slate-300">{challenge.description}</p>
      </div>

      {/* Challenge details */}
      {challenge.basePrompt && (
        <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-bold">Base Prompt (Referensi)</h2>
          <pre className="mt-3 whitespace-pre-wrap rounded-2xl bg-slate-950 p-4 text-sm text-slate-200">
            {challenge.basePrompt}
          </pre>
        </section>
      )}

      {challenge.expectedLearning && (
        <section className="mt-4 rounded-2xl border border-cyan-300/20 bg-cyan-300/5 px-5 py-4">
          <p className="text-sm text-cyan-200">
            <span className="font-bold">Yang akan dipelajari:</span> {challenge.expectedLearning}
          </p>
        </section>
      )}

      {/* Submit form */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Submit Prompt-mu</h2>
          <span className="text-xs text-slate-400">
            {submissionsLeft} submission tersisa
          </span>
        </div>
        <ChallengeSubmitForm challengeId={challenge.id} submissionsLeft={submissionsLeft} />
      </section>

      {/* Previous submissions */}
      {userSubmissions.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold">Submission Sebelumnya</h2>
          <div className="mt-4 space-y-4">
            {userSubmissions.map((sub) => {
              const feedback = sub.aiFeedback as Record<string, unknown> | null;
              return (
                <div key={sub.id} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      {new Date(sub.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {sub.score && (
                      <span className="rounded-full bg-cyan-300/20 px-3 py-1 text-sm font-bold text-cyan-300">
                        Skor: {String(sub.score)}/10
                      </span>
                    )}
                  </div>
                  <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-950 p-3 text-xs text-slate-300">
                    {sub.submittedPrompt}
                  </pre>
                  {feedback && (
                    <div className="mt-3 space-y-2 text-sm">
                      {typeof feedback.feedback === 'string' && feedback.feedback && (
                        <p className="text-slate-300">{String(feedback.feedback)}</p>
                      )}
                      {Array.isArray(feedback.strengths) && feedback.strengths.length > 0 && (
                        <div>
                          <p className="text-xs font-bold text-green-300">Kekuatan:</p>
                          <ul className="mt-1 space-y-0.5 text-xs text-slate-400">
                            {(feedback.strengths as string[]).map((s, i) => (
                              <li key={i}>• {s}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(feedback.improvements) && feedback.improvements.length > 0 && (
                        <div>
                          <p className="text-xs font-bold text-yellow-300">Perbaikan:</p>
                          <ul className="mt-1 space-y-0.5 text-xs text-slate-400">
                            {(feedback.improvements as string[]).map((s, i) => (
                              <li key={i}>• {s}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
