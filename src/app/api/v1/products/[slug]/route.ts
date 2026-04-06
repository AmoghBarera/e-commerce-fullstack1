import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { slug } = await params;
  if (!slug || slug.length > 120) {
    return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: { select: { slug: true, name: true } },
      reviews: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 50,
        select: {
          id: true,
          authorName: true,
          rating: true,
          title: true,
          body: true,
          createdAt: true,
        },
      },
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const agg = await prisma.review.aggregate({
    where: { productId: product.id, status: "APPROVED" },
    _avg: { rating: true },
    _count: true,
  });

  return NextResponse.json({
    ...product,
    reviewStats: {
      count: agg._count,
      averageRating: agg._avg.rating ?? null,
    },
  });
}
