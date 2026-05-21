import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { adminUsersRepository } from "@/lib/db/admin-users";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await request.json();
  const { role } = body;

  if (!role || !["user", "admin"].includes(role)) {
    return NextResponse.json({ error: "Role harus 'user' atau 'admin'" }, { status: 400 });
  }

  // Prevent admin from removing their own admin role
  if (id === user.id && role === "user") {
    return NextResponse.json({ error: "Tidak bisa menghapus role admin sendiri" }, { status: 400 });
  }

  const updated = await adminUsersRepository.updateRole(id, role);
  return NextResponse.json({ profile: updated });
}
