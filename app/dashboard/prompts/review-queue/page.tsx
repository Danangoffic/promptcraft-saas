import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/require-admin';
import { reviewQueueFilterSchema } from '@/lib/admin/review-validation';
import {
  REVIEW_QUEUE_PAGE_SIZE,
  buildReviewQueueHref,
  hasActiveReviewQueueFilters
} from '@/lib/admin/review-query';

interface ReviewQueuePageProps {
  searchParams?: Record<string, string | string[] | undefined>;
}

function getStringParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ReviewQueuePage({ searchParams }: ReviewQueuePageProps) {
  const { supabase } = await requireAdmin();

  const filters = reviewQueueFilterSchema.parse({
    page: getStringParam(searchParams?.page),
    status: getStringParam(searchParams?.status),
    q: getStringParam(searchParams?.q),
    accessLevel: getStringParam(searchParams?.accessLevel),
    minEvaluationScore: getStringParam(searchParams?.minEvaluationScore),
    maxSafetyScore: getStringParam(searchParams?.maxSafetyScore),
    fromDate: getStringParam(searchParams?.fromDate),
    toDate: getStringParam(searchParams?.toDate)
  });

  const from = (filters.page - 1) * REVIEW_QUEUE_PAGE_SIZE;
  const to = from + REVIEW_QUEUE_PAGE_SIZE - 1;

  let query = supabase
    .from('generated_prompt_jobs')
    .select('*', { count: 'exact' })
    .eq('status', filters.status);

  if (filters.q) {
    query = query.or(`title.ilike.%${filters.q}%,content.ilike.%${filters.q}%`);
  }

  if (filters.accessLevel !== 'all') {
    query = query.eq('access_level', filters.accessLevel);
  }

  if (filters.minEvaluationScore !== undefined) {
    query = query.gte('evaluation_score', filters.minEvaluationScore);
  }

  if (filters.maxSafetyScore !== undefined) {
    query = query.lte('safety_score', filters.maxSafetyScore);
  }

  if (filters.fromDate) {
    query = query.gte('created_at', filters.fromDate);
  }

  if (filters.toDate) {
    query = query.lte('created_at', filters.toDate);
  }

  const { data: jobs, count } = await query
    .order('created_at', { ascending: false })
    .range(from, to);

  const totalPages = Math.max(1, Math.ceil((count || 0) / REVIEW_QUEUE_PAGE_SIZE));
  const hasActiveFilters = hasActiveReviewQueueFilters(filters);

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Admin</p>
          <h1 className="mt-2 text-4xl font-black">Review Queue</h1>
          <p className="mt-3 text-sm text-slate-400">
            Review generated prompts before they are published to the prompt library.
          </p>
        </div>
      </div>

      <form className="mt-8 grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-medium">Search</label>
          <input
            type="search"
            name="q"
            defaultValue={filters.q}
            placeholder="Search title or content"
            className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Status</label>
          <select name="status" defaultValue={filters.status} className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3">
            <option value="needs_review">Needs Review</option>
            <option value="published">Published</option>
            <option value="rejected">Rejected</option>
            <option value="failed">Failed</option>
            <option value="processing">Processing</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Access Level</label>
          <select name="accessLevel" defaultValue={filters.accessLevel} className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3">
            <option value="all">All</option>
            <option value="free">Free</option>
            <option value="premium">Premium</option>
            <option value="enthusiast">Enthusiast</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Min Evaluation</label>
          <input
            type="number"
            name="minEvaluationScore"
            min="0"
            max="100"
            defaultValue={filters.minEvaluationScore ?? ''}
            className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Max Safety</label>
          <input
            type="number"
            name="maxSafetyScore"
            min="0"
            max="100"
            defaultValue={filters.maxSafetyScore ?? ''}
            className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">From Date</label>
          <input
            type="date"
            name="fromDate"
            defaultValue={filters.fromDate ?? ''}
            className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">To Date</label>
          <input
            type="date"
            name="toDate"
            defaultValue={filters.toDate ?? ''}
            className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3"
          />
        </div>

        <input type="hidden" name="page" value="1" />

        <div className="flex items-end gap-3 md:col-span-4">
          <button className="rounded-full bg-cyan-300 px-5 py-3 font-semibold text-slate-950">
            Apply Filters
          </button>
          <Link href="/dashboard/prompts/review-queue" className="rounded-full border border-white/10 px-5 py-3 font-semibold">
            Reset
          </Link>
        </div>
      </form>

      <div className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-white/5">
        <table className="min-w-full divide-y divide-white/10 text-sm">
          <thead>
            <tr className="text-left text-slate-400">
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Access</th>
              <th className="px-6 py-4">Evaluation</th>
              <th className="px-6 py-4">Safety</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Created</th>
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
                <td className="px-6 py-4">{job.created_at ? new Date(job.created_at).toLocaleDateString() : '-'}</td>
                <td className="px-6 py-4">
                  <Link href={`/dashboard/prompts/review-queue/${job.id}`} className="rounded-full bg-cyan-300 px-4 py-2 text-xs font-semibold text-slate-950">
                    Review
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {(!jobs || jobs.length === 0) && (
          <div className="px-6 py-16 text-center">
            <h2 className="text-xl font-bold">No generated prompts found</h2>
            <p className="mt-2 text-sm text-slate-400">
              {hasActiveFilters ? 'Try adjusting your filters.' : 'There are no jobs for this status yet.'}
            </p>
            {hasActiveFilters && (
              <Link href="/dashboard/prompts/review-queue" className="mt-6 inline-flex rounded-full bg-white px-5 py-3 font-semibold text-slate-950">
                Reset Filters
              </Link>
            )}
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm text-slate-400">
          Page {filters.page} of {totalPages}
        </p>

        <div className="flex gap-3">
          {filters.page > 1 && (
            <Link
              href={buildReviewQueueHref(filters, filters.page - 1)}
              className="rounded-full border border-white/10 px-4 py-2 text-sm"
            >
              Previous
            </Link>
          )}

          {filters.page < totalPages && (
            <Link
              href={buildReviewQueueHref(filters, filters.page + 1)}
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
