import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { promptRequestRepository } from "@/lib/db/prompt-requests";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const requests = await promptRequestRepository.findByUserId(session.userId);
  return NextResponse.json({ requests });
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { title, description, useCase } = body;

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (!description || typeof description !== "string" || description.trim().length === 0) {
    return NextResponse.json({ error: "Description is required" }, { status: 400 });
  }

  try {
    const result = await promptRequestRepository.create(session.userId, {
      title: title.trim(),
      description: description.trim(),
      useCase: useCase?.trim(),
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Failed to create prompt request:", error);
    return NextResponse.json({ error: "Failed to create request" }, { status: 500 });
  }
}
