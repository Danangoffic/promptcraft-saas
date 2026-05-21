import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;

  // Prevent banning yourself
  if (id === user.id) {
    return NextResponse.json({ error: "Tidak bisa ban diri sendiri" }, { status: 400 });
  }

  const body = await request.json();
  const { action } = body; // "ban" or "unban"

  const service = createServiceClient();

  if (action === "ban") {
    // Ban user by setting banned_until to far future
    const { error } = await service.auth.admin.updateUserById(id, {
      ban_duration: "876000h", // 100 years
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, banned: true });
  } else if (action === "unban") {
    const { error } = await service.auth.admin.updateUserById(id, {
      ban_duration: "none",
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, banned: false });
  }

  return NextResponse.json({ error: "Action harus 'ban' atau 'unban'" }, { status: 400 });
}
