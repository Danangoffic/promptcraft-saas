import { requireAdmin } from '@/lib/auth/require-admin';
import { approvePromptJob, rejectPromptJob, updatePromptJob } from './actions';

interface ReviewDetailPageProps {
  params: Promise<{
    jobId: string;
  }>;
}

function formatAuditAction(action: string) {
  const labelMap: Record<string, string> = {
    edited: 'Edited',
    published: 'Published',
    rejected: 'Rejected',
    approved: 'Approved'
  };

  return labelMap[action] || action.replaceAll('_', ' ');
}

export default async function ReviewDetailPage({ params }: ReviewDetailPageProps) {
  const { jobId } = await params;

  const { supabase } = await requireAdmin();

  const { data: job } = await supabase
    .from('generated_prompt_jobs')
    .select('*')
    .eq('id', jobId)
    .single();

  const { data: auditEvents } = await supabase
    .from('admin_review_events')
    .select('id, action, notes, created_at, admin_user_id')
    .eq('job_id', jobId)
    .order('created_at', { ascending: false })
    .limit(20);

  if (!job) {
    return <div className="p-10">Job not found.</div>;
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Review Prompt</p>
          <h1 className="mt-3 text-4xl font-black">{job.title}</h1>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
          <p>Status: {job.status}</p>
          <p>Evaluation: {job.evaluation_score ?? '-'}</p>
          <p>Safety: {job.safety_score ?? '-'}</p>
        </div>
      </div>

      <form action={updatePromptJob.bind(null, jobId)} className="mt-10 space-y-6 rounded-3xl border border-white/10 bg-white/5 p-8">
        <div>
          <label className="mb-2 block text-sm font-medium">Title</label>
          <input
            type="text"
            name="title"
            defaultValue={job.title}
            className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Content</label>
          <textarea
            name="content"
            defaultValue={job.content}
            rows={18}
            className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Admin Notes</label>
          <textarea
            name="adminNotes"
            defaultValue={job.admin_notes || ''}
            rows={4}
            className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3"
          />
        </div>

        <div className="flex flex-wrap gap-4">
          <button
            type="submit"
            className="rounded-full bg-white px-5 py-3 font-semibold text-slate-950"
          >
            Save Changes
          </button>
        </div>
      </form>

      <div className="mt-8 flex flex-wrap gap-4">
        <form action={approvePromptJob.bind(null, jobId)}>
          <button className="rounded-full bg-cyan-300 px-5 py-3 font-semibold text-slate-950">
            Approve & Publish
          </button>
        </form>
      </div>

      <form action={rejectPromptJob} className="mt-8 rounded-3xl border border-red-500/20 bg-red-500/5 p-6">
        <input type="hidden" name="jobId" value={jobId} />

        <label className="mb-2 block text-sm font-medium text-red-100">
          Rejection Reason
        </label>

        <textarea
          name="reason"
          required
          placeholder="Explain why this generated prompt is rejected"
          rows={5}
          className="w-full rounded-2xl border border-red-500/20 bg-slate-950 px-4 py-3 text-white"
        />

        <button className="mt-4 rounded-full bg-red-500 px-5 py-3 font-semibold text-white">
          Reject Prompt
        </button>
      </form>

      {job.failure_modes && (
        <div className="mt-10 rounded-3xl border border-red-500/20 bg-red-500/5 p-6">
          <h2 className="text-lg font-bold text-red-200">Failure Modes</h2>
          <pre className="mt-4 overflow-auto whitespace-pre-wrap text-sm text-red-100">
            {JSON.stringify(job.failure_modes, null, 2)}
          </pre>
        </div>
      )}

      <section className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-8">
        <h2 className="text-2xl font-black">Activity Timeline</h2>
        <p className="mt-2 text-sm text-slate-400">Latest admin review activity for this generated prompt.</p>

        {auditEvents && auditEvents.length > 0 ? (
          <ol className="mt-6 space-y-4">
            {auditEvents.map((event) => (
              <li key={event.id} className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-semibold">{formatAuditAction(event.action)}</p>
                  <time className="text-xs text-slate-400">
                    {event.created_at ? new Date(event.created_at).toLocaleString() : '-'}
                  </time>
                </div>
                <p className="mt-1 text-xs text-slate-500">Admin: {event.admin_user_id || '-'}</p>
                {event.notes && <p className="mt-3 text-sm text-slate-300">{event.notes}</p>}
              </li>
            ))}
          </ol>
        ) : (
          <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/60 p-6 text-sm text-slate-400">
            No review activity yet.
          </div>
        )}
      </section>
    </main>
  );
}
