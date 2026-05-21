import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { adminPromptsRepository } from "@/lib/db/admin-prompts";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;

  try {
    const prompt = await adminPromptsRepository.togglePublish(id);
    return NextResponse.json({ isPublished: prompt.isPublished });
  } catch {
    return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
  }
}
