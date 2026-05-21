import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { categoryRepository } from "@/lib/db/categories";
import AdminNav from "@/components/dashboard/AdminNav";
import CategoryForm from "../../new/CategoryForm";

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;

  const category = await categoryRepository.findById(id);
  if (!category) notFound();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <AdminNav />
      <Link href="/dashboard/categories" className="text-sm text-slate-400 hover:text-slate-200">
        ← Kembali
      </Link>
      <h1 className="mt-6 text-3xl font-black">Edit Category</h1>
      <p className="mt-2 text-sm text-slate-400">
        {category._count.prompts} prompts · {category._count.generationSchedules} schedules
      </p>
      <CategoryForm
        initialData={{
          id: category.id,
          name: category.name,
          slug: category.slug,
          description: category.description,
        }}
      />
    </main>
  );
}
