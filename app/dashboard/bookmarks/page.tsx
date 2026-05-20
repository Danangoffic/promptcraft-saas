import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { bookmarkRepository } from "@/lib/db/bookmarks";
import { subscriptionRepository } from "@/lib/db/subscriptions";
import BookmarkButton from "@/components/BookmarkButton";

const FREE_BOOKMARK_LIMIT = 5;

export default async function BookmarksPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [bookmarks, hasSubscription] = await Promise.all([
    bookmarkRepository.findByUserId(user.id),
    subscriptionRepository.hasActiveSubscription(user.id),
  ]);

  const bookmarkCount = bookmarks.length;

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">
            Bookmarks
          </p>
          <h1 className="mt-3 text-4xl font-black">Prompt Tersimpan</h1>
          <p className="mt-2 text-slate-300">
            {bookmarkCount} prompt disimpan
            {!hasSubscription && (
              <span className="ml-2 text-xs text-slate-400">
                ({bookmarkCount}/{FREE_BOOKMARK_LIMIT} slot terpakai)
              </span>
            )}
          </p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-full border border-white/20 bg-white/5 px-4 py-2 font-bold text-slate-200 hover:bg-white/10"
        >
          ← Kembali ke Library
        </Link>
      </div>

      {/* Upgrade banner for free users */}
      {!hasSubscription && bookmarkCount >= FREE_BOOKMARK_LIMIT && (
        <div className="mt-6 rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-5">
          <p className="font-bold text-cyan-200">Batas bookmark tercapai!</p>
          <p className="mt-1 text-sm text-slate-300">
            Upgrade ke Premium untuk menyimpan unlimited bookmark.
          </p>
          <Link
            href="/pricing"
            className="mt-3 inline-flex rounded-full bg-cyan-300 px-4 py-2 text-sm font-bold text-slate-950"
          >
            Upgrade Sekarang
          </Link>
        </div>
      )}

      {/* Bookmarks grid */}
      {bookmarkCount === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-5xl">♡</p>
          <h2 className="mt-4 text-xl font-bold">Belum ada prompt tersimpan</h2>
          <p className="mt-2 text-sm text-slate-400">
            Simpan prompt favoritmu dari library untuk akses cepat.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex rounded-full bg-cyan-300 px-5 py-3 font-bold text-slate-950"
          >
            Jelajahi Library
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {bookmarks.map((bookmark) => (
            <div
              key={bookmark.id}
              className="group relative rounded-3xl border border-white/10 bg-white/5 p-6 hover:bg-white/10"
            >
              {/* Bookmark remove button */}
              <div className="absolute right-4 top-4">
                <BookmarkButton
                  promptId={bookmark.prompt.id}
                  initialBookmarked={true}
                  size="sm"
                />
              </div>

              <Link href={`/dashboard/prompts/${bookmark.prompt.slug}`}>
                <div className="mb-4 flex items-center gap-3">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase text-cyan-200">
                    {bookmark.prompt.accessLevel}
                  </span>
                  {bookmark.prompt.modelTarget && (
                    <span className="text-xs text-slate-400">
                      {bookmark.prompt.modelTarget}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold pr-10">{bookmark.prompt.title}</h2>
                <p className="mt-3 text-sm text-slate-300">
                  {bookmark.prompt.excerpt}
                </p>
                {bookmark.prompt.category && (
                  <p className="mt-3 text-xs text-slate-400">
                    {bookmark.prompt.category.name}
                  </p>
                )}
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
