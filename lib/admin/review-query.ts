import type { ReviewQueueFilters } from '@/lib/admin/review-validation';

export const REVIEW_QUEUE_PAGE_SIZE = 20;

export function buildReviewQueueHref(filters: ReviewQueueFilters, page: number) {
  const params = new URLSearchParams();

  params.set('status', filters.status);
  params.set('page', String(page));

  if (filters.q) params.set('q', filters.q);
  if (filters.accessLevel !== 'all') params.set('accessLevel', filters.accessLevel);
  if (filters.minEvaluationScore !== undefined) params.set('minEvaluationScore', String(filters.minEvaluationScore));
  if (filters.maxSafetyScore !== undefined) params.set('maxSafetyScore', String(filters.maxSafetyScore));
  if (filters.fromDate) params.set('fromDate', filters.fromDate);
  if (filters.toDate) params.set('toDate', filters.toDate);

  return `/dashboard/prompts/review-queue?${params.toString()}`;
}

export function hasActiveReviewQueueFilters(filters: ReviewQueueFilters) {
  return Boolean(
    filters.q ||
      filters.accessLevel !== 'all' ||
      filters.minEvaluationScore !== undefined ||
      filters.maxSafetyScore !== undefined ||
      filters.fromDate ||
      filters.toDate
  );
}
