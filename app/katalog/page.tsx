import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSubscriptionStatus } from "@/lib/subscription";
import { bookmarkRepository } from "@/lib/db/bookmarks";
import { promptRepository } from "@/lib/db/prompts";
import { prisma } from "@/lib/prisma";
import BookmarkButton from "@/components/BookmarkButton";
import PromptCoverImage from "@/components/PromptCoverImage";
import Pagination from "@/components/Pagination";
import KatalogFilters from "./KatalogFilters";
import PaymentStatus from "./PaymentStatus";

const PAGE_SIZE = 12;

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function KatalogPage({ searchParams }: Props) {
  const params = await searchParams;
  const { user, isPremium } = await getSubscriptionStatus();

  const q = typeof params.q === "string" ? params.q : "";
  const category = typeof params.category === "string" ? params.category : "";
  const level = typeof params.level === "string" ? params.level : "";
  const difficulty = typeof params.difficulty === "string" ? params.difficulty : "";
  const page = Math.max(1, parseInt(typeof params.page === "string" ? params.page : "1", 10));

  const [{ prompts, total }, categories] = await Promise.all([
    promptRepository.findWithFilters({
      q,
      categorySlug: category,
      accessLevel: level,
      difficulty,
      page,
      pageSize: PAGE_SIZE,
    }),
    prisma.promptCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  let bookmarkedIds: Set<string> = new Set();
  if (user) {
    const bookmarks = await bookmarkRepository.findByUserId(user.id);
    bookmarkedIds = new Set(bookmarks.map((b) => b.prompt.id));
  }

  const paginationParams: Record<string, string> = {};
  if (q) paginationParams.q = q;
  if (category) paginationParams.category = category;
  if (level) paginationParams.level = level;
  if (difficulty) paginationParams.difficulty = difficulty;

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <Suspense fallback={null}>
        <PaymentStatus />
      </Suspense>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Katalog</p>
          <h1 className="mt-3 text-4xl font-black">Prompt Library</h1>
          <p className="mt-2 text-slate-300">
            {isPremium ? "Premium aktif" : "Free"} · {total} prompt
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/katalog/bookmarks" className="rounded-full border border-white/20 bg-white/5 px-4 py-2 font-bold text-slate-200 hover:bg-white/10">
            ♥ Tersimpan ({bookmarkedIds.size})
          </Link>
          <Link href="/katalog/challenges" className="rounded-full border border-white/20 bg-white/5 px-4 py-2 font-bold text-slate-200 hover:bg-white/10">
            Challenges
          </Link>
          {!isPremium && (
            <Link href="/pricing" className="rounded-full bg-cyan-300 px-4 py-2 font-bold text-slate-950">Upgrade</Link>
          )}
        </div>
      </div>

      <Suspense fallback={null}>
        <KatalogFilters categories={categories} />
      </Suspense>

      {prompts.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-4xl">🔍</p>
          <h2 className="mt-4 text-xl font-bold">Tidak ada prompt ditemukan</h2>
          <p className="mt-2 text-sm text-slate-400">Coba ubah filter atau kata kunci pencarian.</p>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {prompts.map((prompt) => (
              <div key={prompt.id} className="group relative rounded-3xl border border-white/10 bg-white/5 p-6 hover:bg-white/10">
                <div className="absolute right-4 top-4 z-10">
                  <BookmarkButton promptId={prompt.id} initialBookmarked={bookmarkedIds.has(prompt.id)} size="sm" />
                </div>
                <PromptCoverImage src={prompt.coverImageUrl} alt={prompt.title} variant="card" />
                <Link href={`/katalog/${prompt.slug}`}>
                  <div className="mb-4 flex items-center gap-2">
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase text-cyan-200">{prompt.accessLevel}</span>
                    {prompt.difficulty && <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-300">{prompt.difficulty}</span>}
                    {prompt.modelTarget && <span className="text-xs text-slate-400">{prompt.modelTarget}</span>}
                  </div>
                  <h2 className="text-xl font-bold pr-10">{prompt.title}</h2>
                  <p className="mt-3 text-sm text-slate-300">{prompt.excerpt}</p>
                  {prompt.awarenessLesson && <p className="mt-4 text-xs text-slate-400">Awareness: {prompt.awarenessLesson}</p>}
                </Link>
              </div>
            ))}
          </div>
          <Pagination currentPage={page} totalPages={totalPages} baseUrl="/katalog" searchParams={paginationParams} />
        </>
      )}
    </main>
  );
}
