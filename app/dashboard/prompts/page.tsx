import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { adminPromptsRepository } from "@/lib/db/admin-prompts";
import { categoryRepository } from "@/lib/db/categories";
import AdminNav from "@/components/dashboard/AdminNav";

interface Props {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminPromptsPage({ searchParams }: Props) {
  await requireAdmin();

  const params = searchParams ? await searchParams : {};
  const search = typeof params.q === "string" ? params.q : undefined;
  const categoryId = typeof params.categoryId === "string" ? params.categoryId : undefined;
  const accessLevel = typeof params.accessLevel === "string" ? (params.accessLevel as "free" | "premium" | "enthusiast") : undefined;
  const isPublished = params.isPublished === "true" ? true : params.isPublished === "false" ? false : undefined;
  const page = Math.max(1, parseInt(typeof params.page === "string" ? params.page : "1", 10));

  const [result, categories] = await Promise.all([
    adminPromptsRepository.findAll({ search, categoryId, accessLevel, isPublished, page }),
    categoryRepository.findAll(),
  ]);

  const { prompts, total, totalPages } = result;

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <AdminNav />

      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Admin</p>
          <h1 className="mt-3 text-3xl font-black">Manage Prompts</h1>
          <p className="mt-2 text-sm text-slate-400">{total} prompts total</p>
        </div>
        <Link href="/dashboard/prompts/new" className="rounded-full bg-cyan-300 px-5 py-2.5 font-bold text-slate-950">
          + New Prompt
        </Link>
      </div>

      {/* Filters */}
      <form className="mt-6 flex flex-wrap gap-3">
        <input type="text" name="q" defaultValue={search} placeholder="Search title..."
          className="rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm text-white placeholder-slate-400 outline-none focus:border-cyan-300" />
        <select name="categoryId" defaultValue={categoryId || ""}
          className="rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white outline-none">
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select name="accessLevel" defaultValue={accessLevel || ""}
          className="rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white outline-none">
          <option value="">All Levels</option>
          <option value="free">Free</option>
          <option value="premium">Premium</option>
          <option value="enthusiast">Enthusiast</option>
        </select>
        <select name="isPublished" defaultValue={isPublished === undefined ? "" : String(isPublished)}
          className="rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white outline-none">
          <option value="">All Status</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </select>
        <button className="rounded-full bg-cyan-300 px-5 py-2.5 text-sm font-bold text-slate-950">Filter</button>
        {(search || categoryId || accessLevel || isPublished !== undefined) && (
          <Link href="/dashboard/prompts" className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-bold text-slate-300 hover:bg-white/10">Reset</Link>
        )}
      </form>

      {/* Table */}
      <div className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-white/5">
        <table className="min-w-full divide-y divide-white/10 text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-slate-400">
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Level</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Bookmarks</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {prompts.map((prompt) => (
              <tr key={prompt.id}>
                <td className="px-6 py-4">
                  <p className="font-bold">{prompt.title}</p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">{prompt.slug}</p>
                </td>
                <td className="px-6 py-4 text-slate-400">{prompt.category?.name || "—"}</td>
                <td className="px-6 py-4">
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs uppercase">{prompt.accessLevel}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    prompt.isPublished ? "bg-green-500/20 text-green-300" : "bg-yellow-500/20 text-yellow-300"
                  }`}>
                    {prompt.isPublished ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-400">{prompt._count.bookmarks}</td>
                <td className="px-6 py-4">
                  <Link
                    href={`/dashboard/prompts/${prompt.id}/edit`}
                    className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/20"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {prompts.length === 0 && (
          <div className="px-6 py-16 text-center text-slate-400">No prompts found.</div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <span className="text-sm text-slate-400">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={`/dashboard/prompts?page=${page - 1}${search ? `&q=${search}` : ""}${categoryId ? `&categoryId=${categoryId}` : ""}${accessLevel ? `&accessLevel=${accessLevel}` : ""}`}
                className="rounded-full border border-white/20 px-4 py-2 text-sm text-slate-200 hover:bg-white/10">Prev</Link>
            )}
            {page < totalPages && (
              <Link href={`/dashboard/prompts?page=${page + 1}${search ? `&q=${search}` : ""}${categoryId ? `&categoryId=${categoryId}` : ""}${accessLevel ? `&accessLevel=${accessLevel}` : ""}`}
                className="rounded-full border border-white/20 px-4 py-2 text-sm text-slate-200 hover:bg-white/10">Next</Link>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
