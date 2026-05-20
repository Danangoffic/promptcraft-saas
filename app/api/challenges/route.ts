import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { challengeRepository } from "@/lib/db/challenges";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Default to free-level challenges if not authenticated
  const accessLevel = user ? undefined : "free";

  const challenges = await challengeRepository.findPublished(
    accessLevel as "free" | undefined
  );

  return NextResponse.json({ challenges });
}
