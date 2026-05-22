import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { bookmarkRepository } from "@/lib/db/bookmarks";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ promptId: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { promptId } = await params;
  const result = await bookmarkRepository.toggle(session.userId, promptId);
  return NextResponse.json(result);
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ promptId: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { promptId } = await params;
  const bookmarked = await bookmarkRepository.isBookmarked(session.userId, promptId);
  return NextResponse.json({ bookmarked });
}
