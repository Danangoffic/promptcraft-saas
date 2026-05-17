import { createClient } from '@/lib/supabase/server';

export type AdminReviewAction = 'edited' | 'approved' | 'published' | 'rejected';

export async function recordAdminReviewEvent(input: {
  jobId: string;
  adminUserId: string;
  action: AdminReviewAction;
  notes?: string | null;
}) {
  const supabase = await createClient();

  await supabase.from('admin_review_events').insert({
    job_id: input.jobId,
    admin_user_id: input.adminUserId,
    action: input.action,
    notes: input.notes ?? null
  });
}
