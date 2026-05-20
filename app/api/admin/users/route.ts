import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { adminUsersRepository } from "@/lib/db/admin-users";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("q") || undefined;
  const role = searchParams.get("role") as "user" | "admin" | undefined;
  const page = parseInt(searchParams.get("page") || "1", 10);

  const result = await adminUsersRepository.findAll({ search, role: role || undefined, page });
  return NextResponse.json(result);
}
