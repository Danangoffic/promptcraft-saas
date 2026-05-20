import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { scheduleRepository } from "@/lib/db/schedules";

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

  const schedule = await scheduleRepository.update(id, {
    name: body.name,
    accessLevel: body.accessLevel,
    categoryId: body.categoryId || null,
    frequency: body.frequency,
    topic: body.topic,
    modelTarget: body.modelTarget || null,
    isActive: body.isActive,
  });

  return NextResponse.json({ schedule });
}
