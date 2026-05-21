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

export async function GET(request: NextRequest) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const result = await adminPromptsRepository.findAll({
    search: searchParams.get("q") || undefined,
    categoryId: searchParams.get("categoryId") || undefined,
    accessLevel: (searchParams.get("accessLevel") as "free" | "premium" | "enthusiast") || undefined,
    isPublished: searchParams.get("isPublished") === "true" ? true : searchParams.get("isPublished") === "false" ? false : undefined,
    page: parseInt(searchParams.get("page") || "1", 10),
  });

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();

  if (!body.title || !body.content || !body.accessLevel) {
    return NextResponse.json({ error: "title, content, dan accessLevel wajib diisi" }, { status: 400 });
  }

  // Auto-generate slug if not provided
  if (!body.slug) {
    body.slug = body.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim() + "-" + Date.now();
  }

  // Check slug uniqueness
  const slugExists = await adminPromptsRepository.slugExists(body.slug);
  if (slugExists) {
    return NextResponse.json({ error: "Slug sudah digunakan" }, { status: 409 });
  }

  // Parse JSON fields
  const parseJson = (val: unknown) => {
    if (!val) return [];
    if (typeof val === "string") {
      try { return JSON.parse(val); } catch { return []; }
    }
    return val;
  };

  const prompt = await adminPromptsRepository.create({
    title: body.title,
    slug: body.slug,
    categoryId: body.categoryId || null,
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
    isPublished: body.isPublished || false,
    createdBy: user.id,
  });

  return NextResponse.json({ prompt }, { status: 201 });
}
