import { requireAdmin } from "@/lib/auth/require-admin";
import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import CategoryForm from "./CategoryForm";

export default async function NewCategoryPage() {
  await requireAdmin();

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <AdminNav />

      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Admin</p>
          <h1 className="mt-3 text-3xl font-black">Category Baru</h1>
        </div>
        <Link href="/dashboard/categories" className="text-sm text-slate-400 hover:text-slate-200">
          ← Kembali ke Categories
        </Link>
      </div>

      <div className="mt-8 max-w-xl">
        <CategoryForm />
      </div>
    </main>
  );
}
