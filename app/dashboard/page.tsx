import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/require-admin";

/**
 * /dashboard — Admin area landing page.
 * Penjagaan dilakukan oleh requireAdmin(); non-admin akan di-redirect ke /unauthorized.
 * Admin diarahkan langsung ke review queue.
 */
export default async function DashboardPage() {
  await requireAdmin();
  redirect("/dashboard/prompts/review-queue");
}
