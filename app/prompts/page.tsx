import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSubscriptionStatus } from "@/lib/subscription";

const accessBadgeColor: Record<string, string> = {
  free: "text-slate-300 bg-slate-300/10",
  premium: "text-cyan-300 bg-cyan-300/10",
  enthusiast: "text-violet-300 bg-violet-300/10"
};

const lockIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5">
    <path
      fillRule="evenodd"
      d="M8 1a3.5 3.5 0 0 0-3.5 3.5V7H4a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1h-.5V4.5A3.5 3.5 0 0 0 8 1Zm2.5 6V4.5a2.5 2.5 0 0 0-5 0V7h5Z"
      clipRule="evenodd"
    />
  </svg>
);

export default async function PromptsPage() {
  const supabase = await createClient();
  const { accessLevel } = await getSubscriptionStatus();

  // Hanya ambil field metadata — TIDAK include konten sensitif (content, negative_prompt, awareness_lesson)
  const { data: prompts } = await supabase
    .from("prompts")
    .select("id,title,slug,excerpt,access_level,model_target,prompt_categories(name)")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(30);

  const rankMap: Record<string, number> = { free: 0, premium: 1, enthusiast: 2 };
  const userRank = rankMap[accessLevel] ?? 0;

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Prompt Library</p>
          <h1 className="mt-3 text-4xl font-black">Semua Prompt</h1>
          <p className="mt-2 text-slate-400">
            Tier aktif:{" "}
            <span className="font-semibold capitalize text-white">{accessLevel}</span>
          </p>
        </div>
        {accessLevel === "free" && (
          <Link
            href="/pricing"
            className="rounded-full bg-cyan-300 px-5 py-2.5 font-bold text-slate-950 transition hover:bg-cyan-200"
          >
            Upgrade Akses
          </Link>
        )}
      </div>

      {/* Grid */}
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {(prompts || []).map((prompt) => {
          const promptRank = rankMap[prompt.access_level] ?? 0;
          const isLocked = userRank < promptRank;

          return (
            <Link
              key={prompt.id}
              href={`/prompts/${prompt.slug}`}
              className="group relative rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10"
            >
              {/* Lock overlay hint */}
              {isLocked && (
                <div className="absolute right-4 top-4 rounded-full border border-white/10 bg-slate-900 p-1.5 text-slate-400">
                  {lockIcon}
                </div>
              )}

              <div className="mb-4 flex items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                    accessBadgeColor[prompt.access_level] ?? "text-slate-300 bg-slate-300/10"
                  }`}
                >
                  {prompt.access_level}
                </span>
                {prompt.model_target && (
                  <span className="text-xs text-slate-500">{prompt.model_target}</span>
                )}
              </div>

              <h2 className="text-lg font-bold leading-snug">{prompt.title}</h2>

              {prompt.excerpt && (
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">{prompt.excerpt}</p>
              )}

              {prompt.prompt_categories && (
                <p className="mt-4 text-xs text-slate-500">
                  {(prompt.prompt_categories as { name: string }).name}
                </p>
              )}
            </Link>
          );
        })}
      </div>

      {(!prompts || prompts.length === 0) && (
        <div className="mt-20 text-center">
          <p className="text-slate-400">Belum ada prompt yang dipublish.</p>
        </div>
      )}
    </main>
  );
}
