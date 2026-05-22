import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { bookmarkRepository } from "@/lib/db/bookmarks";
import { subscriptionRepository } from "@/lib/db/subscriptions";

const FREE_BOOKMARK_LIMIT = 5;

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const bookmarks = await bookmarkRepository.findByUserId(session.userId);
  return NextResponse.json({ bookmarks });
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { promptId } = body;
  if (!promptId || typeof promptId !== "string") {
    return NextResponse.json({ error: "promptId is required" }, { status: 400 });
  }

  const isAlreadyBookmarked = await bookmarkRepository.isBookmarked(session.userId, promptId);
  if (!isAlreadyBookmarked) {
    const hasSubscription = await subscriptionRepository.hasActiveSubscription(session.userId);
    if (!hasSubscription) {
      const count = await bookmarkRepository.countByUserId(session.userId);
      if (count >= FREE_BOOKMARK_LIMIT) {
        return NextResponse.json(
          { error: `Free user maksimal ${FREE_BOOKMARK_LIMIT} bookmark.`, limitReached: true },
          { status: 403 }
        );
      }
    }
  }

  const result = await bookmarkRepository.toggle(session.userId, promptId);
  return NextResponse.json(result);
}
