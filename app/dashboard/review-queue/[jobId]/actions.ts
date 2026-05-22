'use server';

// TODO: Migrate review-queue actions from Supabase to Prisma
export async function approvePromptJob(_jobId: string) {
  return { error: "Review queue belum dimigrasikan ke local auth" };
}

export async function rejectPromptJob(_jobId: string, _reason?: string) {
  return { error: "Review queue belum dimigrasikan ke local auth" };
}

export async function updatePromptJob(_jobId: string, _data: Record<string, unknown>) {
  return { error: "Review queue belum dimigrasikan ke local auth" };
}
