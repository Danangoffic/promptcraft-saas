import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { categoryRepository } from "@/lib/db/categories";

async function requireAdminApi() {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({ where: { id: session.userId }, select: { role: true } });
  if (user?.role !== "admin") return null;
  return session;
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
  const { name, slug, description, imageUrl } = body;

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

  const category = await categoryRepository.create({ name, slug, description: description || undefined, imageUrl: imageUrl || null });
  return NextResponse.json({ category }, { status: 201 });
}
