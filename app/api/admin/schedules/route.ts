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

export async function GET() {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const schedules = await scheduleRepository.findAll();
  return NextResponse.json({ schedules });
}

export async function POST(request: NextRequest) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  const { name, accessLevel, categoryId, frequency, topic, modelTarget, isActive } = body;

  if (!name || !accessLevel || !frequency || !topic) {
    return NextResponse.json({ error: "name, accessLevel, frequency, dan topic wajib diisi" }, { status: 400 });
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(6, 0, 0, 0);

  const schedule = await scheduleRepository.create({
    name,
    accessLevel,
    categoryId: categoryId || null,
    frequency,
    topic,
    modelTarget: modelTarget || null,
    isActive: isActive ?? true,
    nextRunAt: tomorrow,
  });

  return NextResponse.json({ schedule }, { status: 201 });
}
