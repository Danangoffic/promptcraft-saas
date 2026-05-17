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

  const { data: job } = await supabase
    .from('generated_prompt_jobs')
    .select('*')
    .eq('id', validated.jobId)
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
    .eq('id', validated.jobId);

  await recordAdminReviewEvent({
    jobId: validated.jobId,
    adminUserId: user.id,
    action: 'published'
  });

  revalidatePath('/admin/review-queue');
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

  revalidatePath('/admin/review-queue');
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

  revalidatePath(`/admin/review-queue/${validated.jobId}`);
}
