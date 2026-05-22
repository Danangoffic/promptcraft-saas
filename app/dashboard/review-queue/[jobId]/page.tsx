import { requireAdmin } from '@/lib/auth/require-admin';

interface ReviewDetailPageProps {
  params: Promise<{ jobId: string }>;
}

export default async function ReviewDetailPage({ params }: ReviewDetailPageProps) {
  const admin = await requireAdmin();
  if (!admin) return <div className="p-10">Unauthorized</div>;

  const { jobId } = await params;

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-black">Review Queue</h1>
      <p className="mt-4 text-slate-300">
        Job ID: {jobId}
      </p>
      <div className="mt-8 rounded-3xl border border-yellow-500/20 bg-yellow-500/10 p-6">
        <p className="text-yellow-200">Review queue belum dimigrasikan ke local auth. Fitur ini akan tersedia setelah migrasi selesai.</p>
      </div>
    </div>
  );
}
