import { notFound } from "next/navigation";
import Link from "next/link";
import { bookmarkRepository } from "@/lib/db/bookmarks";
import { promptRepository } from "@/lib/db/prompts";
import { getSubscriptionStatus } from "@/lib/subscription";
import BookmarkButton from "@/components/BookmarkButton";
import PromptCoverImage from "@/components/PromptCoverImage";
import DifficultyBadge from "@/components/prompt/DifficultyBadge";
import PromptBreakdown from "@/components/prompt/PromptBreakdown";
import PromptVariables from "@/components/prompt/PromptVariables";
import PromptChecklist from "@/components/prompt/PromptChecklist";
import PromptFailureModes from "@/components/prompt/PromptFailureModes";

export default async function PromptDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { user, isPremium } = await getSubscriptionStatus();

  const prompt = await promptRepository.findBySlug(slug);
  if (!prompt) notFound();

  const isBookmarked = user
    ? await bookmarkRepository.isBookmarked(user.id, prompt.id)
    : false;

  const breakdown = Array.isArray(prompt.breakdown) ? prompt.breakdown : [];
  const variables = Array.isArray(prompt.variables) ? prompt.variables : [];
  const testingChecklist = Array.isArray(prompt.testingChecklist) ? prompt.testingChecklist : [];
  const failureModes = Array.isArray(prompt.failureModes) ? prompt.failureModes : [];

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <PromptCoverImage src={prompt.coverImageUrl} alt={prompt.title} variant="hero" />

      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/katalog" className="text-sm text-slate-400 hover:text-slate-200">
            ← Kembali ke Katalog
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase text-cyan-200">
              {prompt.accessLevel}
            </span>
            <DifficultyBadge difficulty={prompt.difficulty} />
            {prompt.modelTarget && (
              <span className="text-xs text-slate-400">{prompt.modelTarget}</span>
            )}
          </div>
          <h1 className="mt-4 text-4xl font-black">{prompt.title}</h1>
          <p className="mt-3 text-slate-300">{prompt.excerpt}</p>
          {prompt.useCase && (
            <p className="mt-2 text-sm text-slate-400">
              <span className="font-semibold text-slate-300">Use case:</span> {prompt.useCase}
            </p>
          )}
        </div>

        {user && (
          <div className="flex-shrink-0 pt-8">
            <BookmarkButton promptId={prompt.id} initialBookmarked={isBookmarked} size="md" showLabel />
          </div>
        )}
      </div>

      <section className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-xl font-bold">Prompt</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-slate-950 p-5 text-sm leading-7 text-slate-200">{prompt.content}</pre>
      </section>

      {prompt.negativePrompt && (
        <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-xl font-bold">Negative Prompt</h2>
          <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-slate-950 p-5 text-sm leading-7 text-slate-200">{prompt.negativePrompt}</pre>
        </section>
      )}

      {prompt.awarenessLesson && (
        <section className="mt-6 rounded-3xl border border-cyan-300/20 bg-cyan-300/10 p-6">
          <h2 className="text-xl font-bold">Prompt Awareness</h2>
          <p className="mt-3 text-slate-200">{prompt.awarenessLesson}</p>
        </section>
      )}

      <PromptBreakdown breakdown={breakdown} />
      <PromptVariables variables={variables} />

      {prompt.variations && prompt.variations.length > 0 && (
        <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-xl font-bold">Variasi</h2>
          <div className="mt-4 space-y-4">
            {prompt.variations.map((v, i) => (
              <div key={i} className="rounded-2xl border border-white/5 bg-white/5 p-4">
                <h3 className="font-bold text-cyan-200">{v.title}</h3>
                <pre className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{v.content}</pre>
                {v.notes && <p className="mt-2 text-xs text-slate-400">{v.notes}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {isPremium && <PromptChecklist checklist={testingChecklist} />}
      {isPremium && <PromptFailureModes failureModes={failureModes} />}

      {!isPremium && (testingChecklist.length > 0 || failureModes.length > 0) && (
        <section className="mt-6 rounded-3xl border border-cyan-300/20 bg-cyan-300/5 p-6 text-center">
          <p className="font-bold text-cyan-200">Konten lebih lengkap tersedia untuk Premium</p>
          <p className="mt-1 text-sm text-slate-400">
            Upgrade untuk akses Testing Checklist, Failure Modes, dan fitur lainnya.
          </p>
          <Link href="/pricing" className="mt-4 inline-flex rounded-full bg-cyan-300 px-5 py-2 font-bold text-slate-950">
            Upgrade Sekarang
          </Link>
        </section>
      )}
    </main>
  );
}
