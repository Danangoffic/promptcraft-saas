import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const q = searchParams.get("q");

  if (!q || q.trim().length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await prisma.prompt.findMany({
      where: {
        isPublished: true,
        title: {
          contains: q.trim(),
          mode: "insensitive",
        },
      },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        accessLevel: true,
        category: {
          select: {
            name: true,
          },
        },
      },
      take: 8,
    });

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ results: [] });
  }
}
