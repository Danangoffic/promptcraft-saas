import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { adminPromptsRepository } from "@/lib/db/admin-prompts";

async function requireAdminApi() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") return null;
  return user;
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await request.json();

  // Check slug uniqueness if changed
  if (body.slug) {
    const slugExists = await adminPromptsRepository.slugExists(body.slug, id);
    if (slugExists) {
      return NextResponse.json({ error: "Slug sudah digunakan" }, { status: 409 });
    }
  }

  const parseJson = (val: unknown) => {
    if (val === undefined) return undefined;
    if (!val) return [];
    if (typeof val === "string") {
      try { return JSON.parse(val); } catch { return []; }
    }
    return val;
  };

  const prompt = await adminPromptsRepository.update(id, {
    title: body.title,
    slug: body.slug,
    categoryId: body.categoryId === "" ? null : body.categoryId,
    excerpt: body.excerpt || null,
    content: body.content,
    negativePrompt: body.negativePrompt || null,
    modelTarget: body.modelTarget || null,
    useCase: body.useCase || null,
    difficulty: body.difficulty || null,
    accessLevel: body.accessLevel,
    awarenessLesson: body.awarenessLesson || null,
    breakdown: parseJson(body.breakdown),
    variables: parseJson(body.variables),
    testingChecklist: parseJson(body.testingChecklist),
    failureModes: parseJson(body.failureModes),
    coverImageUrl: body.coverImageUrl || null,
    isPublished: body.isPublished,
  });

  return NextResponse.json({ prompt });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;

  try {
    await adminPromptsRepository.delete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 400 });
  }
}
