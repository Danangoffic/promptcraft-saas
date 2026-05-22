import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { promptRequestRepository } from "@/lib/db/prompt-requests";
import type { PromptRequestStatus } from "@/generated/prisma/client/client";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { status, adminNotes } = body;

  const validStatuses = ["pending", "reviewed", "completed", "rejected"];
  if (!status || !validStatuses.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  try {
    const result = await promptRequestRepository.updateStatus(id, status as PromptRequestStatus, adminNotes);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to update prompt request:", error);
    return NextResponse.json({ error: "Failed to update request" }, { status: 500 });
  }
}
