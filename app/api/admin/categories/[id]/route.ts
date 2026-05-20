import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { categoryRepository } from "@/lib/db/categories";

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
  const { name, slug, description } = body;

  if (slug && !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: "Slug hanya boleh huruf kecil, angka, dan dash" }, { status: 400 });
  }

  if (slug) {
    const exists = await categoryRepository.slugExists(slug, id);
    if (exists) {
      return NextResponse.json({ error: "Slug sudah digunakan" }, { status: 409 });
    }
  }

  const category = await categoryRepository.update(id, { name, slug, description });
  return NextResponse.json({ category });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;

  try {
    await categoryRepository.delete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
