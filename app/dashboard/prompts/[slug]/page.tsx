import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { bookmarkRepository } from "@/lib/db/bookmarks";
import BookmarkButton from "@/components/BookmarkButton";

export default async function PromptDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: prompt } = await supabase
    .from("prompts")
    .select("*, prompt_categories(name), prompt_variations(title,content,notes)")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (!prompt) notFound();

  // Check bookmark status
  const isBookmarked = user
    ? await bookmarkRepository.isBookmarked(user.id, prompt.id)
    : false;

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/dashboard" className="text-sm text-slate-400 hover:text-slate-200">
            ← Kembali ke Library
          </Link>
          <div className="mt-3 flex items-center gap-3">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase text-cyan-200">
              {prompt.access_level}
            </span>
            {prompt.model_target && (
              <span className="text-xs text-slate-400">{prompt.model_target}</span>
            )}
          </div>
          <h1 className="mt-4 text-4xl font-black">{prompt.title}</h1>
          <p className="mt-3 text-slate-300">{prompt.excerpt}</p>
        </div>

        {user && (
          <div className="flex-shrink-0 pt-8">
            <BookmarkButton
              promptId={prompt.id}
              initialBookmarked={isBookmarked}
              size="md"
              showLabel
            />
          </div>
        )}
      </div>

      <section className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-xl font-bold">Prompt</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-slate-950 p-5 text-sm leading-7 text-slate-200">{prompt.content}</pre>
      </section>

      {prompt.negative_prompt && (
        <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-xl font-bold">Negative Prompt</h2>
          <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-slate-950 p-5 text-sm leading-7 text-slate-200">{prompt.negative_prompt}</pre>
        </section>
      )}

      {prompt.awareness_lesson && (
        <section className="mt-6 rounded-3xl border border-cyan-300/20 bg-cyan-300/10 p-6">
          <h2 className="text-xl font-bold">Prompt Awareness</h2>
          <p className="mt-3 text-slate-200">{prompt.awareness_lesson}</p>
        </section>
      )}

      {/* Variations */}
      {prompt.prompt_variations && prompt.prompt_variations.length > 0 && (
        <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-xl font-bold">Variasi</h2>
          <div className="mt-4 space-y-4">
            {prompt.prompt_variations.map((variation: { title: string; content: string; notes?: string }, i: number) => (
              <div key={i} className="rounded-2xl border border-white/5 bg-white/5 p-4">
                <h3 className="font-bold text-cyan-200">{variation.title}</h3>
                <pre className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{variation.content}</pre>
                {variation.notes && (
                  <p className="mt-2 text-xs text-slate-400">{variation.notes}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
