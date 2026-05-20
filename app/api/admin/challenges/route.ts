import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { challengeRepository } from "@/lib/db/challenges";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Check admin role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { title, description, accessLevel, basePrompt, expectedLearning, isPublished } = body;

  if (!title || !description || !accessLevel) {
    return NextResponse.json({ error: "Title, description, dan accessLevel wajib diisi" }, { status: 400 });
  }

  const challenge = await challengeRepository.create({
    title,
    description,
    accessLevel,
    basePrompt: basePrompt || undefined,
    expectedLearning: expectedLearning || undefined,
    isPublished: isPublished || false,
  });

  return NextResponse.json({ challenge }, { status: 201 });
}
