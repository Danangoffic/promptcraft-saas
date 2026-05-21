import { requireAdmin } from "@/lib/auth/require-admin";
import Link from "next/link";
import AdminNav from "@/components/dashboard/AdminNav";
import CategoryForm from "./CategoryForm";

export default async function NewCategoryPage() {
  await requireAdmin();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <AdminNav />
      <Link href="/dashboard/categories" className="text-sm text-slate-400 hover:text-slate-200">
        ← Kembali
      </Link>
      <h1 className="mt-6 text-3xl font-black">Category Baru</h1>
      <CategoryForm />
    </main>
  );
}
