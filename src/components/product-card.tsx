import Image from "next/image";
import Link from "next/link";
import { formatMoney } from "@/lib/money";

export type ProductCardProduct = {
  id: string;
  slug: string;
  name: string;
  priceCents: number;
  compareAtCents: number | null;
  imageUrl: string;
  category: { name: string };
};

export function ProductCard({ product }: { product: ProductCardProduct }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
    >
      <div className="relative aspect-[4/3] bg-zinc-100 dark:bg-zinc-800">
        <Image
          src={product.imageUrl}
          alt=""
          fill
          className="object-cover transition group-hover:scale-[1.02]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {product.category.name}
        </p>
        <h2 className="mt-1 flex-1 text-base font-medium leading-snug text-zinc-900 dark:text-zinc-100">
          {product.name}
        </h2>
        <div className="mt-3 flex flex-wrap items-baseline gap-2">
          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            {formatMoney(product.priceCents)}
          </span>
          {product.compareAtCents != null &&
            product.compareAtCents > product.priceCents && (
              <span className="text-xs text-zinc-400 line-through">
                {formatMoney(product.compareAtCents)}
              </span>
            )}
        </div>
      </div>
    </Link>
  );
}
