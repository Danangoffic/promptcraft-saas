'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/require-admin';
import { recordAdminReviewEvent } from '@/lib/admin/review-audit';

export async function approvePromptJob(jobId: string) {
  const { supabase, user } = await requireAdmin();

  const { data: job } = await supabase
    .from('generated_prompt_jobs')
    .select('*')
    .eq('id', jobId)
    .single();

  if (!job) {
    throw new Error('Job not found');
  }

  const { data: publishedPrompt } = await supabase
    .from('prompts')
    .insert({
      title: job.title,
      content: job.content,
      access_level: job.access_level,
      model_target: job.model_target,
      category_id: job.category_id,
      is_published: true,
      excerpt: job.excerpt || null
    })
    .select('id')
    .single();

  await supabase
    .from('generated_prompt_jobs')
    .update({
      status: 'published',
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      published_prompt_id: publishedPrompt?.id || null
    })
    .eq('id', jobId);

  await recordAdminReviewEvent({
    jobId,
    adminUserId: user.id,
    action: 'published'
  });

  revalidatePath('/admin/review-queue');
}

export async function rejectPromptJob(jobId: string, reason: string) {
  const { supabase, user } = await requireAdmin();

  await supabase
    .from('generated_prompt_jobs')
    .update({
      status: 'rejected',
      rejection_reason: reason,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString()
    })
    .eq('id', jobId);

  await recordAdminReviewEvent({
    jobId,
    adminUserId: user.id,
    action: 'rejected',
    notes: reason
  });

  revalidatePath('/admin/review-queue');
}

export async function updatePromptJob(jobId: string, formData: FormData) {
  const { supabase, user } = await requireAdmin();

  const title = String(formData.get('title') || '');
  const content = String(formData.get('content') || '');

  await supabase
    .from('generated_prompt_jobs')
    .update({
      title,
      content,
      updated_at: new Date().toISOString()
    })
    .eq('id', jobId);

  await recordAdminReviewEvent({
    jobId,
    adminUserId: user.id,
    action: 'edited'
  });

  revalidatePath(`/admin/review-queue/${jobId}`);
}
