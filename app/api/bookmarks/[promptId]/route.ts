import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { bookmarkRepository } from "@/lib/db/bookmarks";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ promptId: string }> }
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { promptId } = await params;

  if (!promptId) {
    return NextResponse.json(
      { error: "promptId is required" },
      { status: 400 }
    );
  }

  try {
    await bookmarkRepository.delete(user.id, promptId);
    return NextResponse.json({ success: true, bookmarked: false });
  } catch {
    return NextResponse.json(
      { error: "Bookmark tidak ditemukan" },
      { status: 404 }
    );
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ promptId: string }> }
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { promptId } = await params;

  const bookmarked = await bookmarkRepository.isBookmarked(user.id, promptId);
  return NextResponse.json({ bookmarked });
}
