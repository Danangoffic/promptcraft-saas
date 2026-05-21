import { describe, expect, it } from 'vitest';
import {
  approvePromptJobSchema,
  rejectPromptJobSchema,
  reviewQueueFilterSchema,
  updatePromptJobSchema
} from '@/lib/admin/review-validation';
import { buildReviewQueueHref, hasActiveReviewQueueFilters } from '@/lib/admin/review-query';

const validUuid = '00000000-0000-4000-8000-000000000000';

describe('admin review validation schemas', () => {
  it('accepts a valid approve payload', () => {
    const result = approvePromptJobSchema.parse({ jobId: validUuid });

    expect(result.jobId).toBe(validUuid);
  });

  it('rejects an invalid approve UUID', () => {
    const result = approvePromptJobSchema.safeParse({ jobId: 'not-a-uuid' });

    expect(result.success).toBe(false);
  });

  it('requires a rejection reason', () => {
    const result = rejectPromptJobSchema.safeParse({ jobId: validUuid, reason: '' });

    expect(result.success).toBe(false);
  });

  it('requires title and content when updating a job', () => {
    const result = updatePromptJobSchema.safeParse({
      jobId: validUuid,
      title: '',
      content: '',
      adminNotes: ''
    });

    expect(result.success).toBe(false);
  });

  it('falls back invalid filters safely', () => {
    const filters = reviewQueueFilterSchema.parse({
      page: 'not-a-number',
      status: 'invalid-status'
    });

    expect(filters.page).toBe(1);
    expect(filters.status).toBe('needs_review');
  });

  it('parses valid review queue filters', () => {
    const filters = reviewQueueFilterSchema.parse({
      page: '2',
      status: 'rejected',
      q: 'pricing',
      accessLevel: 'premium',
      minEvaluationScore: '70',
      maxSafetyScore: '30',
      fromDate: '2026-05-01',
      toDate: '2026-05-17'
    });

    expect(filters).toMatchObject({
      page: 2,
      status: 'rejected',
      q: 'pricing',
      accessLevel: 'premium',
      minEvaluationScore: 70,
      maxSafetyScore: 30,
      fromDate: '2026-05-01',
      toDate: '2026-05-17'
    });
  });
});

describe('admin review query helpers', () => {
  it('preserves filters when building pagination hrefs', () => {
    const filters = reviewQueueFilterSchema.parse({
      page: '1',
      status: 'needs_review',
      q: 'prompt pricing',
      accessLevel: 'premium',
      minEvaluationScore: '80',
      maxSafetyScore: '20',
      fromDate: '2026-05-01',
      toDate: '2026-05-17'
    });

    const href = buildReviewQueueHref(filters, 2);

    expect(href).toContain('/dashboard/review-queue?');
    expect(href).toContain('status=needs_review');
    expect(href).toContain('page=2');
    expect(href).toContain('q=prompt+pricing');
    expect(href).toContain('accessLevel=premium');
    expect(href).toContain('minEvaluationScore=80');
    expect(href).toContain('maxSafetyScore=20');
    expect(href).toContain('fromDate=2026-05-01');
    expect(href).toContain('toDate=2026-05-17');
  });

  it('detects active filters', () => {
    const defaultFilters = reviewQueueFilterSchema.parse({});
    const activeFilters = reviewQueueFilterSchema.parse({ q: 'abc' });

    expect(hasActiveReviewQueueFilters(defaultFilters)).toBe(false);
    expect(hasActiveReviewQueueFilters(activeFilters)).toBe(true);
  });
});
