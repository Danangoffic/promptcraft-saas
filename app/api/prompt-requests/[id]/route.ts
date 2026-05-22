import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { promptRequestRepository } from "@/lib/db/prompt-requests";
import type { PromptRequestStatus } from "@/generated/prisma/client/client";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { status, adminNotes } = body;

  if (!status || !Object.values(["pending", "reviewed", "completed", "rejected"]).includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  try {
    const result = await promptRequestRepository.updateStatus(
      id,
      status as PromptRequestStatus,
      adminNotes
    );
    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to update prompt request:", error);
    return NextResponse.json({ error: "Failed to update request" }, { status: 500 });
  }
}
