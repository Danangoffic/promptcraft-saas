'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/require-admin';
import { recordAdminReviewEvent } from '@/lib/admin/review-audit';
import {
  approvePromptJobSchema,
  rejectPromptJobSchema,
  updatePromptJobSchema
} from '@/lib/admin/review-validation';

export async function approvePromptJob(jobId: string) {
  const validated = approvePromptJobSchema.parse({ jobId });

  const { supabase, user } = await requireAdmin();

  const { data: job, error: jobError } = await supabase
    .from('generated_prompt_jobs')
    .select('*')
    .eq('id', validated.jobId)
    .single();

  if (jobError || !job) {
    throw new Error('Job not found');
  }

  if (job.published_prompt_id) {
    revalidatePath('/dashboard/prompts/review-queue');
    revalidatePath(`/dashboard/prompts/review-queue/${validated.jobId}`);
    return;
  }

  if (job.status !== 'needs_review') {
    throw new Error('Only jobs with needs_review status can be published');
  }

  const { data: lockedJob, error: lockError } = await supabase
    .from('generated_prompt_jobs')
    .update({
      status: 'processing',
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString()
    })
    .eq('id', validated.jobId)
    .eq('status', 'needs_review')
    .is('published_prompt_id', null)
    .select('*')
    .single();

  if (lockError || !lockedJob) {
    throw new Error('This job is already being processed or has been published');
  }

  const { data: publishedPrompt, error: publishError } = await supabase
    .from('prompts')
    .insert({
      title: lockedJob.title,
      content: lockedJob.content,
      access_level: lockedJob.access_level,
      model_target: lockedJob.model_target,
      category_id: lockedJob.category_id,
      is_published: true,
      excerpt: lockedJob.excerpt || null
    })
    .select('id')
    .single();

  if (publishError || !publishedPrompt) {
    await supabase
      .from('generated_prompt_jobs')
      .update({ status: 'needs_review' })
      .eq('id', validated.jobId)
      .eq('status', 'processing');

    throw new Error('Failed to publish prompt');
  }

  await supabase
    .from('generated_prompt_jobs')
    .update({
      status: 'published',
      published_prompt_id: publishedPrompt.id
    })
    .eq('id', validated.jobId)
    .eq('status', 'processing')
    .is('published_prompt_id', null);

  await recordAdminReviewEvent({
    jobId: validated.jobId,
    adminUserId: user.id,
    action: 'published'
  });

  revalidatePath('/dashboard/prompts/review-queue');
  revalidatePath(`/dashboard/prompts/review-queue/${validated.jobId}`);
}

export async function rejectPromptJob(formData: FormData) {
  const validated = rejectPromptJobSchema.parse({
    jobId: String(formData.get('jobId') || ''),
    reason: String(formData.get('reason') || '')
  });

  const { supabase, user } = await requireAdmin();

  await supabase
    .from('generated_prompt_jobs')
    .update({
      status: 'rejected',
      rejection_reason: validated.reason,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString()
    })
    .eq('id', validated.jobId);

  await recordAdminReviewEvent({
    jobId: validated.jobId,
    adminUserId: user.id,
    action: 'rejected',
    notes: validated.reason
  });

  revalidatePath('/dashboard/prompts/review-queue');
}

export async function updatePromptJob(jobId: string, formData: FormData) {
  const validated = updatePromptJobSchema.parse({
    jobId,
    title: String(formData.get('title') || ''),
    content: String(formData.get('content') || ''),
    adminNotes: String(formData.get('adminNotes') || '')
  });

  const { supabase, user } = await requireAdmin();

  await supabase
    .from('generated_prompt_jobs')
    .update({
      title: validated.title,
      content: validated.content,
      admin_notes: validated.adminNotes || null,
      updated_at: new Date().toISOString()
    })
    .eq('id', validated.jobId);

  await recordAdminReviewEvent({
    jobId: validated.jobId,
    adminUserId: user.id,
    action: 'edited',
    notes: validated.adminNotes
  });

  revalidatePath(`/dashboard/prompts/review-queue/${validated.jobId}`);
}
