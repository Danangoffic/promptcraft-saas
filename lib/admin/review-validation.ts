import { z } from 'zod';

export const reviewJobStatusSchema = z.enum([
  'needs_review',
  'published',
  'rejected',
  'failed',
  'processing'
]);

export const accessLevelSchema = z.enum(['free', 'premium', 'enthusiast']);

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
  status: reviewJobStatusSchema.catch('needs_review'),
  q: z.string().trim().catch(''),
  accessLevel: z.union([accessLevelSchema, z.literal('all')]).catch('all'),
  minEvaluationScore: z.coerce.number().min(0).max(100).optional().catch(undefined),
  maxSafetyScore: z.coerce.number().min(0).max(100).optional().catch(undefined),
  fromDate: z.string().trim().optional().catch(undefined),
  toDate: z.string().trim().optional().catch(undefined)
});

export type ReviewJobStatus = z.infer<typeof reviewJobStatusSchema>;
export type ReviewQueueFilters = z.infer<typeof reviewQueueFilterSchema>;
