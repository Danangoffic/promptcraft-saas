import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";

export default async function ReviewQueuePage() {
  const admin = await requireAdmin();
  if (!admin) return <div className="p-10">Unauthorized</div>;

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-black">Review Queue</h1>
      <div className="mt-8 rounded-3xl border border-yellow-500/20 bg-yellow-500/10 p-6">
        <p className="text-yellow-200">Review queue belum dimigrasikan ke local auth. Fitur ini akan tersedia setelah migrasi selesai.</p>
      </div>
    </div>
  );
}
