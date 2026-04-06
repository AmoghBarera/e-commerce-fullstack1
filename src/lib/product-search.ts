import type { Prisma } from "@prisma/client";

export type SortKey = "newest" | "price_asc" | "price_desc" | "name";

export type ProductSearchParams = {
  q?: string;
  categorySlug?: string;
  minPriceCents?: number;
  maxPriceCents?: number;
  brand?: string;
  color?: string;
  material?: string;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
};

const DEFAULT_PAGE_SIZE = 12;

export function buildProductWhere(
  p: ProductSearchParams,
  categoryId: string | undefined
): Prisma.ProductWhereInput {
  const and: Prisma.ProductWhereInput[] = [];

  if (categoryId) {
    and.push({ categoryId });
  }

  const q = p.q?.trim();
  if (q) {
    and.push({
      OR: [
        { name: { contains: q } },
        { description: { contains: q } },
        { sku: { contains: q } },
        { brand: { contains: q } },
      ],
    });
  }

  if (p.minPriceCents != null && p.minPriceCents >= 0) {
    and.push({ priceCents: { gte: p.minPriceCents } });
  }
  if (p.maxPriceCents != null && p.maxPriceCents >= 0) {
    and.push({ priceCents: { lte: p.maxPriceCents } });
  }
  if (p.brand?.trim()) {
    and.push({ brand: { equals: p.brand.trim() } });
  }
  if (p.color?.trim()) {
    and.push({ color: { equals: p.color.trim() } });
  }
  if (p.material?.trim()) {
    and.push({ material: { equals: p.material.trim() } });
  }

  return and.length ? { AND: and } : {};
}

export function sortOrder(sort: SortKey | undefined): Prisma.ProductOrderByWithRelationInput {
  switch (sort) {
    case "price_asc":
      return { priceCents: "asc" };
    case "price_desc":
      return { priceCents: "desc" };
    case "name":
      return { name: "asc" };
    case "newest":
    default:
      return { createdAt: "desc" };
  }
}

export function clampPagination(page?: number, pageSize?: number) {
  const ps = Math.min(Math.max(pageSize ?? DEFAULT_PAGE_SIZE, 1), 48);
  const pg = Math.max(page ?? 1, 1);
  return { page: pg, pageSize: ps, skip: (pg - 1) * ps };
}
