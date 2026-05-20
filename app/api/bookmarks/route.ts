import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { bookmarkRepository } from "@/lib/db/bookmarks";
import { subscriptionRepository } from "@/lib/db/subscriptions";

const FREE_BOOKMARK_LIMIT = 5;

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookmarks = await bookmarkRepository.findByUserId(user.id);
  return NextResponse.json({ bookmarks });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { promptId } = body;

  if (!promptId || typeof promptId !== "string") {
    return NextResponse.json(
      { error: "promptId is required" },
      { status: 400 }
    );
  }

  // Check if user is trying to add (not remove) — enforce limit for free users
  const isAlreadyBookmarked = await bookmarkRepository.isBookmarked(
    user.id,
    promptId
  );

  if (!isAlreadyBookmarked) {
    // Adding a new bookmark — check limits for free users
    const hasSubscription = await subscriptionRepository.hasActiveSubscription(
      user.id
    );

    if (!hasSubscription) {
      const count = await bookmarkRepository.countByUserId(user.id);
      if (count >= FREE_BOOKMARK_LIMIT) {
        return NextResponse.json(
          {
            error: `Free user hanya bisa menyimpan maksimal ${FREE_BOOKMARK_LIMIT} bookmark. Upgrade untuk unlimited.`,
            limitReached: true,
          },
          { status: 403 }
        );
      }
    }
  }

  const result = await bookmarkRepository.toggle(user.id, promptId);
  return NextResponse.json(result);
}
