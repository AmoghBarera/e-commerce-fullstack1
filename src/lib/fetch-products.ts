import { prisma } from "@/lib/prisma";
import {
  buildProductWhere,
  clampPagination,
  sortOrder,
  type SortKey,
} from "@/lib/product-search";

export async function fetchProductsForStorefront(params: {
  q?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  color?: string;
  material?: string;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
}) {
  let categoryId: string | undefined;
  if (params.categorySlug) {
    const cat = await prisma.category.findUnique({
      where: { slug: params.categorySlug },
      select: { id: true },
    });
    if (!cat) {
      return { items: [], total: 0, page: 1, pageSize: 12, pages: 1 };
    }
    categoryId = cat.id;
  }

  const minCents =
    params.minPrice != null ? Math.round(params.minPrice * 100) : undefined;
  const maxCents =
    params.maxPrice != null ? Math.round(params.maxPrice * 100) : undefined;

  const where = buildProductWhere(
    {
      q: params.q,
      minPriceCents: minCents,
      maxPriceCents: maxCents,
      brand: params.brand,
      color: params.color,
      material: params.material,
      sort: params.sort,
    },
    categoryId
  );

  const { page, pageSize, skip } = clampPagination(
    params.page,
    params.pageSize
  );

  const [total, items] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: sortOrder(params.sort),
      skip,
      take: pageSize,
      include: {
        category: { select: { name: true } },
      },
    }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function fetchFacetSource() {
  const products = await prisma.product.findMany({
    select: { brand: true, color: true, material: true },
  });
  const brands = new Set<string>();
  const colors = new Set<string>();
  const materials = new Set<string>();
  for (const p of products) {
    if (p.brand) brands.add(p.brand);
    if (p.color) colors.add(p.color);
    if (p.material) materials.add(p.material);
  }
  return {
    brands: [...brands].sort(),
    colors: [...colors].sort(),
    materials: [...materials].sort(),
  };
}
