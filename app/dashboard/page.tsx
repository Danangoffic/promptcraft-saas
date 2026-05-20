import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSubscriptionStatus } from "@/lib/subscription";
import { bookmarkRepository } from "@/lib/db/bookmarks";
import BookmarkButton from "@/components/BookmarkButton";
import PromptCoverImage from "@/components/PromptCoverImage";
import Pagination from "@/components/Pagination";
import DashboardFilters from "./DashboardFilters";
import PaymentStatus from "./PaymentStatus";

const PAGE_SIZE = 12;

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function DashboardPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { user, isPremium } = await getSubscriptionStatus();

  // Parse filter params
  const q = typeof params.q === "string" ? params.q : "";
  const category = typeof params.category === "string" ? params.category : "";
  const level = typeof params.level === "string" ? params.level : "";
  const difficulty = typeof params.difficulty === "string" ? params.difficulty : "";
  const page = Math.max(1, parseInt(typeof params.page === "string" ? params.page : "1", 10));
  const offset = (page - 1) * PAGE_SIZE;

  // Build query
  let query = supabase
    .from("prompts")
    .select(
      "id,title,slug,excerpt,access_level,model_target,difficulty,awareness_lesson,cover_image_url,prompt_categories!inner(name,slug)",
      { count: "exact" }
    )
    .eq("is_published", true);

  if (q) {
    query = query.or(`title.ilike.%${q}%,excerpt.ilike.%${q}%`);
  }
  if (category) {
    query = query.eq("prompt_categories.slug", category);
  }
  if (level) {
    query = query.eq("access_level", level);
  }
  if (difficulty) {
    query = query.eq("difficulty", difficulty);
  }

  query = query.order("created_at", { ascending: false }).range(offset, offset + PAGE_SIZE - 1);

  const { data: prompts, count } = await query;

  // If category filter is active but no inner join match, retry without inner
  const totalCount = count || 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  // Fetch categories for filter dropdown
  const { data: categories } = await supabase
    .from("prompt_categories")
    .select("id,name,slug")
    .order("name");

  // Get user's bookmarked prompt IDs
  let bookmarkedIds: Set<string> = new Set();
  if (user) {
    const bookmarks = await bookmarkRepository.findByUserId(user.id);
    bookmarkedIds = new Set(bookmarks.map((b) => b.prompt.id));
  }

  // Build searchParams for pagination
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
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Dashboard</p>
          <h1 className="mt-3 text-4xl font-black">Prompt library</h1>
          <p className="mt-2 text-slate-300">
            {isPremium ? "Premium aktif" : "Free"} · {totalCount} prompt
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/bookmarks"
            className="rounded-full border border-white/20 bg-white/5 px-4 py-2 font-bold text-slate-200 hover:bg-white/10"
          >
            ♥ Tersimpan ({bookmarkedIds.size})
          </Link>
          <Link
            href="/dashboard/challenges"
            className="rounded-full border border-white/20 bg-white/5 px-4 py-2 font-bold text-slate-200 hover:bg-white/10"
          >
            Challenges
          </Link>
          {!isPremium && (
            <Link href="/pricing" className="rounded-full bg-cyan-300 px-4 py-2 font-bold text-slate-950">
              Upgrade
            </Link>
          )}
        </div>
      </div>

      {/* Filters */}
      <Suspense fallback={null}>
        <DashboardFilters categories={categories || []} />
      </Suspense>

      {/* Results */}
      {(prompts || []).length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-4xl">🔍</p>
          <h2 className="mt-4 text-xl font-bold">Tidak ada prompt ditemukan</h2>
          <p className="mt-2 text-sm text-slate-400">Coba ubah filter atau kata kunci pencarian.</p>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {(prompts || []).map((prompt) => (
              <div
                key={prompt.id}
                className="group relative rounded-3xl border border-white/10 bg-white/5 p-6 hover:bg-white/10"
              >
                {/* Bookmark button */}
                <div className="absolute right-4 top-4 z-10">
                  <BookmarkButton
                    promptId={prompt.id}
                    initialBookmarked={bookmarkedIds.has(prompt.id)}
                    size="sm"
                  />
                </div>

                {/* Cover image */}
                <PromptCoverImage src={prompt.cover_image_url} alt={prompt.title} variant="card" />

                <Link href={`/dashboard/prompts/${prompt.slug}`}>
                  <div className="mb-4 flex items-center gap-2">
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase text-cyan-200">
                      {prompt.access_level}
                    </span>
                    {prompt.difficulty && (
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-300">
                        {prompt.difficulty}
                      </span>
                    )}
                    {prompt.model_target && (
                      <span className="text-xs text-slate-400">{prompt.model_target}</span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold pr-10">{prompt.title}</h2>
                  <p className="mt-3 text-sm text-slate-300">{prompt.excerpt}</p>
                  {prompt.awareness_lesson && (
                    <p className="mt-4 text-xs text-slate-400">
                      Awareness: {prompt.awareness_lesson}
                    </p>
                  )}
                </Link>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            baseUrl="/dashboard"
            searchParams={paginationParams}
          />
        </>
      )}
    </main>
  );
}
