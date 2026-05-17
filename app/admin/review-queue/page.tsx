import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/require-admin';

interface ReviewQueuePageProps {
  searchParams?: {
    page?: string;
    status?: string;
  };
}

export default async function ReviewQueuePage({ searchParams }: ReviewQueuePageProps) {
  const { supabase } = await requireAdmin();

  const page = Number(searchParams?.page || '1');
  const limit = 20;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const status = searchParams?.status || 'needs_review';

  const { data: jobs, count } = await supabase
    .from('generated_prompt_jobs')
    .select('*', { count: 'exact' })
    .eq('status', status)
    .order('created_at', { ascending: false })
    .range(from, to);

  const totalPages = Math.max(1, Math.ceil((count || 0) / limit));

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Admin</p>
          <h1 className="mt-2 text-4xl font-black">Review Queue</h1>
        </div>
      </div>

      <div className="mt-8 flex gap-3">
        <Link href="/admin/review-queue?status=needs_review" className="rounded-full border border-white/10 px-4 py-2 text-sm">
          Needs Review
        </Link>
        <Link href="/admin/review-queue?status=rejected" className="rounded-full border border-white/10 px-4 py-2 text-sm">
          Rejected
        </Link>
        <Link href="/admin/review-queue?status=published" className="rounded-full border border-white/10 px-4 py-2 text-sm">
          Published
        </Link>
      </div>

      <div className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-white/5">
        <table className="min-w-full divide-y divide-white/10 text-sm">
          <thead>
            <tr className="text-left text-slate-400">
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Access</th>
              <th className="px-6 py-4">Evaluation</th>
              <th className="px-6 py-4">Safety</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {(jobs || []).map((job) => (
              <tr key={job.id} className="border-t border-white/5">
                <td className="px-6 py-4 font-medium">{job.title}</td>
                <td className="px-6 py-4 uppercase">{job.access_level}</td>
                <td className="px-6 py-4">{job.evaluation_score ?? '-'}</td>
                <td className="px-6 py-4">{job.safety_score ?? '-'}</td>
                <td className="px-6 py-4">{job.status}</td>
                <td className="px-6 py-4">
                  <Link href={`/admin/review-queue/${job.id}`} className="rounded-full bg-cyan-300 px-4 py-2 text-xs font-semibold text-slate-950">
                    Review
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm text-slate-400">
          Page {page} of {totalPages}
        </p>

        <div className="flex gap-3">
          {page > 1 && (
            <Link
              href={`/admin/review-queue?page=${page - 1}&status=${status}`}
              className="rounded-full border border-white/10 px-4 py-2 text-sm"
            >
              Previous
            </Link>
          )}

          {page < totalPages && (
            <Link
              href={`/admin/review-queue?page=${page + 1}&status=${status}`}
              className="rounded-full border border-white/10 px-4 py-2 text-sm"
            >
              Next
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
