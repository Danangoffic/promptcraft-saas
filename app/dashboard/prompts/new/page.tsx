import { requireAdmin } from "@/lib/auth/require-admin";
import Link from "next/link";
import AdminNav from "@/components/dashboard/AdminNav";
import PromptForm from "./PromptForm";

export default async function NewPromptPage() {
  await requireAdmin();

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <AdminNav />
      <Link href="/dashboard/prompts" className="text-sm text-slate-400 hover:text-slate-200">
        ← Kembali
      </Link>
      <h1 className="mt-6 text-3xl font-black">Create New Prompt</h1>
      <PromptForm />
    </main>
  );
}
