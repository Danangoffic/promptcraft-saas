import { requireAdmin } from "@/lib/auth/require-admin";
import Link from "next/link";
import ChallengeForm from "./ChallengeForm";

export default async function NewChallengePage() {
  await requireAdmin();

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link href="/dashboard/challenges" className="text-sm text-slate-400 hover:text-slate-200">
        ← Kembali
      </Link>
      <h1 className="mt-6 text-3xl font-black">Buat Challenge Baru</h1>
      <ChallengeForm />
    </main>
  );
}
