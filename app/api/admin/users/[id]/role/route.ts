import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { adminUserRepository } from "@/lib/db/admin-users";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await request.json();
  const { role } = body;

  if (!role || !["user", "admin"].includes(role)) {
    return NextResponse.json({ error: "Role harus 'user' atau 'admin'" }, { status: 400 });
  }

  const targetId = BigInt(id);
  if (targetId === session.userId && role === "user") {
    return NextResponse.json({ error: "Tidak bisa menghapus role admin sendiri" }, { status: 400 });
  }

  const updated = await adminUserRepository.updateRole(targetId, role);
  return NextResponse.json({ user: updated });
}
