import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/require-admin";
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSubscriptionStatus } from "@/lib/subscription";
import { bookmarkRepository } from "@/lib/db/bookmarks";
import BookmarkButton from "@/components/BookmarkButton";
import PaymentStatus from "./PaymentStatus";

/**
 * /dashboard — Admin area landing page.
 * Penjagaan dilakukan oleh requireAdmin(); non-admin akan di-redirect ke /unauthorized.
 * Admin diarahkan langsung ke review queue.
 */
export default async function DashboardPage() {
  await requireAdmin();
  redirect("/dashboard/prompts/review-queue");
  const supabase = await createClient();
  const { user, isPremium } = await getSubscriptionStatus();
  const { data: prompts } = await supabase
    .from("prompts")
    .select("id,title,slug,excerpt,access_level,model_target,awareness_lesson,prompt_categories(name)")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(12);

  // Get user's bookmarked prompt IDs for quick lookup
  let bookmarkedIds: Set<string> = new Set();
  if (user) {
    const bookmarks = await bookmarkRepository.findByUserId(user.id);
    bookmarkedIds = new Set(bookmarks.map((b) => b.promptId));
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <Suspense fallback={null}>
        <PaymentStatus />
      </Suspense>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Dashboard</p>
          <h1 className="mt-3 text-4xl font-black">Prompt library</h1>
          <p className="mt-2 text-slate-300">Status akun: {isPremium ? "Premium aktif" : "Free"}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/bookmarks"
            className="rounded-full border border-white/20 bg-white/5 px-4 py-2 font-bold text-slate-200 hover:bg-white/10"
          >
            ♥ Tersimpan ({bookmarkedIds.size})
          </Link>
          {!isPremium && (
            <Link href="/pricing" className="rounded-full bg-cyan-300 px-4 py-2 font-bold text-slate-950">
              Upgrade
            </Link>
          )}
        </div>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {(prompts || []).map((prompt) => (
          <div key={prompt.id} className="group relative rounded-3xl border border-white/10 bg-white/5 p-6 hover:bg-white/10">
            {/* Bookmark button */}
            <div className="absolute right-4 top-4 z-10">
              <BookmarkButton
                promptId={prompt.id}
                initialBookmarked={bookmarkedIds.has(prompt.id)}
                size="sm"
              />
            </div>

            <Link href={`/dashboard/prompts/${prompt.slug}`}>
              <div className="mb-4 flex items-center gap-3">
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase text-cyan-200">{prompt.access_level}</span>
                <span className="text-xs text-slate-400">{prompt.model_target}</span>
              </div>
              <h2 className="text-xl font-bold pr-10">{prompt.title}</h2>
              <p className="mt-3 text-sm text-slate-300">{prompt.excerpt}</p>
              {prompt.awareness_lesson && <p className="mt-4 text-xs text-slate-400">Awareness: {prompt.awareness_lesson}</p>}
            </Link>
          </div>
        ))}
      </div>
    </main>
  );
}
