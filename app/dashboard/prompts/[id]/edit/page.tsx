import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { adminPromptsRepository } from "@/lib/db/admin-prompts";
import AdminNav from "@/components/dashboard/AdminNav";
import PromptForm from "../../new/PromptForm";

export default async function EditPromptPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;

  const prompt = await adminPromptsRepository.findByIdFull(id);
  if (!prompt) notFound();

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <AdminNav />
      <Link href="/dashboard/prompts" className="text-sm text-slate-400 hover:text-slate-200">
        ← Kembali
      </Link>
      <h1 className="mt-6 text-3xl font-black">Edit Prompt</h1>
      <p className="mt-2 text-sm text-slate-400">
        {prompt._count.bookmarks} bookmarks · {prompt.variations.length} variations
      </p>

      <PromptForm
        initialData={{
          id: prompt.id,
          title: prompt.title,
          slug: prompt.slug,
          categoryId: prompt.categoryId,
          excerpt: prompt.excerpt,
          content: prompt.content,
          negativePrompt: prompt.negativePrompt,
          modelTarget: prompt.modelTarget,
          useCase: prompt.useCase,
          difficulty: prompt.difficulty,
          accessLevel: prompt.accessLevel,
          awarenessLesson: prompt.awarenessLesson,
          breakdown: Array.isArray(prompt.breakdown) ? prompt.breakdown as unknown[] : [],
          variables: Array.isArray(prompt.variables) ? prompt.variables as unknown[] : [],
          testingChecklist: Array.isArray(prompt.testingChecklist) ? prompt.testingChecklist as unknown[] : [],
          failureModes: Array.isArray(prompt.failureModes) ? prompt.failureModes as unknown[] : [],
          coverImageUrl: prompt.coverImageUrl,
          isPublished: prompt.isPublished,
          variations: prompt.variations.map((v) => ({
            id: v.id,
            title: v.title,
            content: v.content,
            notes: v.notes || undefined,
          })),
        }}
      />
    </main>
  );
}
