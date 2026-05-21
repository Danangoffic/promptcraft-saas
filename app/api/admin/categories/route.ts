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

export async function GET() {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const categories = await categoryRepository.findAll();
  return NextResponse.json({ categories });
}

export async function POST(request: NextRequest) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  const { name, slug, description } = body;

  if (!name || !slug) {
    return NextResponse.json({ error: "Name dan slug wajib diisi" }, { status: 400 });
  }

  if (!/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: "Slug hanya boleh huruf kecil, angka, dan dash" }, { status: 400 });
  }

  const exists = await categoryRepository.slugExists(slug);
  if (exists) {
    return NextResponse.json({ error: "Slug sudah digunakan" }, { status: 409 });
  }

  const category = await categoryRepository.create({ name, slug, description: description || undefined });
  return NextResponse.json({ category }, { status: 201 });
}
