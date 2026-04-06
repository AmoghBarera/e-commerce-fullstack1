import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { ProductFilters } from "@/components/product-filters";
import {
  fetchFacetSource,
  fetchProductsForStorefront,
} from "@/lib/fetch-products";
import type { SortKey } from "@/lib/product-search";
import { prisma } from "@/lib/prisma";

type SearchParams = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  return v;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const q = first(sp.q);
  const category = first(sp.category);
  const minPrice = first(sp.minPrice);
  const maxPrice = first(sp.maxPrice);
  const brand = first(sp.brand);
  const color = first(sp.color);
  const material = first(sp.material);
  const sort = first(sp.sort) as SortKey | undefined;
  const page = first(sp.page);

  const [categories, facets, result] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    fetchFacetSource(),
    fetchProductsForStorefront({
      q,
      categorySlug: category,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      brand,
      color,
      material,
      sort: sort ?? "newest",
      page: page ? Number(page) : 1,
    }),
  ]);

  const qStr = new URLSearchParams();
  if (q) qStr.set("q", q);
  if (category) qStr.set("category", category);
  if (minPrice) qStr.set("minPrice", minPrice);
  if (maxPrice) qStr.set("maxPrice", maxPrice);
  if (brand) qStr.set("brand", brand);
  if (color) qStr.set("color", color);
  if (material) qStr.set("material", material);
  if (sort && sort !== "newest") qStr.set("sort", sort);
  const baseQuery = qStr.toString();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Shop</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        {result.total} product{result.total === 1 ? "" : "s"}
      </p>

      <div className="mt-8">
        <ProductFilters
          categories={categories.map((c) => ({
            slug: c.slug,
            name: c.name,
          }))}
          facets={facets}
        />
      </div>

      {result.items.length === 0 ? (
        <p className="mt-12 text-center text-zinc-500">
          No matches. Try broader filters or{" "}
          <Link href="/products" className="text-teal-700 underline dark:text-teal-400">
            reset
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      )}

      {result.pages > 1 && (
        <nav
          className="mt-12 flex justify-center gap-2"
          aria-label="Pagination"
        >
          {Array.from({ length: result.pages }, (_, i) => i + 1).map((pg) => {
            const qs = new URLSearchParams(baseQuery);
            if (pg > 1) qs.set("page", String(pg));
            else qs.delete("page");
            const href = `/products${qs.toString() ? `?${qs}` : ""}`;
            return (
              <Link
                key={pg}
                href={href}
                className={`flex h-9 min-w-9 items-center justify-center rounded-lg border text-sm font-medium ${
                  pg === result.page
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                    : "border-zinc-200 text-zinc-700 hover:border-zinc-300 dark:border-zinc-700 dark:text-zinc-300"
                }`}
              >
                {pg}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
