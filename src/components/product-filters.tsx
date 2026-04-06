"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";

type Category = { slug: string; name: string };
type Facets = { brands: string[]; colors: string[]; materials: string[] };

export function ProductFilters({
  categories,
  facets,
}: {
  categories: Category[];
  facets: Facets;
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const [pending, startTransition] = useTransition();

  const apply = useCallback(
    (formData: FormData) => {
      const params = new URLSearchParams();
      const q = String(formData.get("q") ?? "").trim();
      const category = String(formData.get("category") ?? "");
      const minPrice = String(formData.get("minPrice") ?? "").trim();
      const maxPrice = String(formData.get("maxPrice") ?? "").trim();
      const brand = String(formData.get("brand") ?? "");
      const color = String(formData.get("color") ?? "");
      const material = String(formData.get("material") ?? "");
      const sort = String(formData.get("sort") ?? "newest");

      if (q) params.set("q", q);
      if (category) params.set("category", category);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (brand) params.set("brand", brand);
      if (color) params.set("color", color);
      if (material) params.set("material", material);
      if (sort && sort !== "newest") params.set("sort", sort);

      startTransition(() => {
        router.push(`/products?${params.toString()}`);
      });
    },
    [router]
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply(new FormData(e.currentTarget));
      }}
      className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-[12rem] flex-1 flex-col gap-1 text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">Search</span>
          <input
            name="q"
            type="search"
            defaultValue={sp.get("q") ?? ""}
            placeholder="Name, SKU, brand…"
            autoComplete="off"
            maxLength={200}
            className="h-10 rounded-lg border border-zinc-300 bg-white px-3 dark:border-zinc-600 dark:bg-zinc-950"
          />
        </label>
        <label className="flex min-w-[10rem] flex-col gap-1 text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">Category</span>
          <select
            name="category"
            defaultValue={sp.get("category") ?? ""}
            className="h-10 rounded-lg border border-zinc-300 bg-white px-3 dark:border-zinc-600 dark:bg-zinc-950"
          >
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex w-28 flex-col gap-1 text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">Min $</span>
          <input
            name="minPrice"
            type="number"
            min={0}
            step={0.01}
            defaultValue={sp.get("minPrice") ?? ""}
            className="h-10 rounded-lg border border-zinc-300 bg-white px-3 dark:border-zinc-600 dark:bg-zinc-950"
          />
        </label>
        <label className="flex w-28 flex-col gap-1 text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">Max $</span>
          <input
            name="maxPrice"
            type="number"
            min={0}
            step={0.01}
            defaultValue={sp.get("maxPrice") ?? ""}
            className="h-10 rounded-lg border border-zinc-300 bg-white px-3 dark:border-zinc-600 dark:bg-zinc-950"
          />
        </label>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-[8rem] flex-col gap-1 text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">Brand</span>
          <select
            name="brand"
            defaultValue={sp.get("brand") ?? ""}
            className="h-10 rounded-lg border border-zinc-300 bg-white px-3 dark:border-zinc-600 dark:bg-zinc-950"
          >
            <option value="">Any</option>
            {facets.brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-[8rem] flex-col gap-1 text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">Color</span>
          <select
            name="color"
            defaultValue={sp.get("color") ?? ""}
            className="h-10 rounded-lg border border-zinc-300 bg-white px-3 dark:border-zinc-600 dark:bg-zinc-950"
          >
            <option value="">Any</option>
            {facets.colors.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-[8rem] flex-col gap-1 text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">Material</span>
          <select
            name="material"
            defaultValue={sp.get("material") ?? ""}
            className="h-10 rounded-lg border border-zinc-300 bg-white px-3 dark:border-zinc-600 dark:bg-zinc-950"
          >
            <option value="">Any</option>
            {facets.materials.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-[10rem] flex-col gap-1 text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">Sort</span>
          <select
            name="sort"
            defaultValue={sp.get("sort") ?? "newest"}
            className="h-10 rounded-lg border border-zinc-300 bg-white px-3 dark:border-zinc-600 dark:bg-zinc-950"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price ↑</option>
            <option value="price_desc">Price ↓</option>
            <option value="name">Name A–Z</option>
          </select>
        </label>
        <button
          type="submit"
          disabled={pending}
          className="h-10 rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {pending ? "…" : "Apply"}
        </button>
      </div>
    </form>
  );
}
