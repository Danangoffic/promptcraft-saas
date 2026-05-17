import { z } from 'zod';

export const reviewJobStatusSchema = z.enum([
  'needs_review',
  'published',
  'rejected',
  'failed',
  'processing'
]);

export const uuidSchema = z.string().uuid();

export const approvePromptJobSchema = z.object({
  jobId: uuidSchema
});

export const rejectPromptJobSchema = z.object({
  jobId: uuidSchema,
  reason: z.string().trim().min(1, 'Rejection reason is required')
});

export const updatePromptJobSchema = z.object({
  jobId: uuidSchema,
  title: z.string().trim().min(1, 'Title is required'),
  content: z.string().trim().min(1, 'Content is required'),
  adminNotes: z.string().trim().optional()
});

export const reviewQueueFilterSchema = z.object({
  page: z.coerce.number().int().positive().catch(1),
  status: reviewJobStatusSchema.catch('needs_review')
});

export type ReviewJobStatus = z.infer<typeof reviewJobStatusSchema>;
