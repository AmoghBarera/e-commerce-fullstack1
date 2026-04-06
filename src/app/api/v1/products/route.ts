import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  buildProductWhere,
  clampPagination,
  sortOrder,
} from "@/lib/product-search";
import { productListQuerySchema } from "@/lib/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = Object.fromEntries(searchParams.entries());
  const parsed = productListQuerySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const q = parsed.data;
  let categoryId: string | undefined;
  if (q.category) {
    const cat = await prisma.category.findUnique({
      where: { slug: q.category },
      select: { id: true },
    });
    if (!cat) {
      return NextResponse.json({
        items: [],
        total: 0,
        page: q.page ?? 1,
        pageSize: q.pageSize ?? 12,
      });
    }
    categoryId = cat.id;
  }

  const minCents =
    q.minPrice != null ? Math.round(q.minPrice * 100) : undefined;
  const maxCents =
    q.maxPrice != null ? Math.round(q.maxPrice * 100) : undefined;

  const where = buildProductWhere(
    {
      q: q.q,
      minPriceCents: minCents,
      maxPriceCents: maxCents,
      brand: q.brand,
      color: q.color,
      material: q.material,
      sort: q.sort,
    },
    categoryId
  );

  const { page, pageSize, skip } = clampPagination(q.page, q.pageSize);

  const [total, items] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: sortOrder(q.sort),
      skip,
      take: pageSize,
      select: {
        id: true,
        slug: true,
        name: true,
        priceCents: true,
        compareAtCents: true,
        imageUrl: true,
        brand: true,
        color: true,
        material: true,
        category: { select: { slug: true, name: true } },
      },
    }),
  ]);

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
