import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { categoryRepository } from "@/lib/db/categories";
import AdminNav from "@/components/dashboard/AdminNav";

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const categories = await categoryRepository.findAll();

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <AdminNav />

      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Admin</p>
          <h1 className="mt-3 text-3xl font-black">Categories</h1>
          <p className="mt-2 text-sm text-slate-400">{categories.length} categories</p>
        </div>
        <Link
          href="/dashboard/categories/new"
          className="rounded-full bg-cyan-300 px-5 py-2.5 font-bold text-slate-950"
        >
          + Category Baru
        </Link>
      </div>

      <div className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-white/5">
        <table className="min-w-full divide-y divide-white/10 text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-slate-400">
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Slug</th>
              <th className="px-6 py-4">Prompts</th>
              <th className="px-6 py-4">Schedules</th>
              <th className="px-6 py-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="px-6 py-4 font-bold">{cat.name}</td>
                <td className="px-6 py-4 font-mono text-xs text-slate-400">{cat.slug}</td>
                <td className="px-6 py-4">{cat._count.prompts}</td>
                <td className="px-6 py-4">{cat._count.generationSchedules}</td>
                <td className="px-6 py-4">
                  <Link
                    href={`/dashboard/categories/${cat.id}/edit`}
                    className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/20"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {categories.length === 0 && (
          <div className="px-6 py-16 text-center text-slate-400">
            Belum ada category. Buat yang pertama!
          </div>
        )}
      </div>
    </main>
  );
}
