import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { ReviewForm } from "@/components/review-form";
import { getAppUrl } from "@/lib/env";
import { formatMoney } from "@/lib/money";
import { prisma } from "@/lib/prisma";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    select: { name: true, description: true, imageUrl: true },
  });
  if (!product) return { title: "Product" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      images: product.imageUrl ? [product.imageUrl] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      reviews: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 50,
      },
    },
  });

  if (!product) notFound();

  const agg = await prisma.review.aggregate({
    where: { productId: product.id, status: "APPROVED" },
    _avg: { rating: true },
    _count: true,
  });

  const avg = agg._avg.rating ?? 0;
  const count = agg._count;

  const base = getAppUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: [product.imageUrl],
    sku: product.sku,
    brand: product.brand
      ? { "@type": "Brand", name: product.brand }
      : undefined,
    offers: {
      "@type": "Offer",
      url: `${base}/products/${product.slug}`,
      priceCurrency: "USD",
      price: (product.priceCents / 100).toFixed(2),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    aggregateRating:
      count > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: avg.toFixed(1),
            reviewCount: count,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
    review: product.reviews.map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.authorName },
      datePublished: r.createdAt.toISOString(),
      reviewBody: r.body,
      name: r.title,
      reviewRating: {
        "@type": "Rating",
        ratingValue: r.rating,
        bestRating: 5,
        worstRating: 1,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-800">
          <Image
            src={product.imageUrl}
            alt=""
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
        <div>
          <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
            {product.category.name}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            {product.name}
          </h1>
          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-semibold">
              {formatMoney(product.priceCents)}
            </span>
            {product.compareAtCents != null &&
              product.compareAtCents > product.priceCents && (
                <span className="text-lg text-zinc-400 line-through">
                  {formatMoney(product.compareAtCents)}
                </span>
              )}
          </div>
          {count > 0 && (
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {avg.toFixed(1)} / 5 · {count} verified review
              {count === 1 ? "" : "s"}
            </p>
          )}
          <p className="mt-6 whitespace-pre-wrap text-zinc-700 leading-relaxed dark:text-zinc-300">
            {product.description}
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
            {product.brand && (
              <>
                <dt className="text-zinc-500">Brand</dt>
                <dd>{product.brand}</dd>
              </>
            )}
            {product.color && (
              <>
                <dt className="text-zinc-500">Color</dt>
                <dd>{product.color}</dd>
              </>
            )}
            {product.material && (
              <>
                <dt className="text-zinc-500">Material</dt>
                <dd>{product.material}</dd>
              </>
            )}
            <dt className="text-zinc-500">SKU</dt>
            <dd className="font-mono text-xs">{product.sku}</dd>
            <dt className="text-zinc-500">Stock</dt>
            <dd>{product.stock}</dd>
          </dl>
          <div className="mt-8">
            <AddToCart
              productId={product.id}
              slug={product.slug}
              name={product.name}
              priceCents={product.priceCents}
              imageUrl={product.imageUrl}
              stock={product.stock}
            />
          </div>
        </div>
      </div>

      <section className="mt-16 border-t border-zinc-200 pt-12 dark:border-zinc-800">
        <h2 className="text-xl font-semibold">Customer reviews</h2>
        {product.reviews.length === 0 ? (
          <p className="mt-4 text-zinc-500">
            No published reviews yet. Be the first after moderation.
          </p>
        ) : (
          <ul className="mt-6 space-y-6">
            {product.reviews.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{r.authorName}</span>
                  <span className="text-amber-600 dark:text-amber-400">
                    {"★".repeat(r.rating)}
                    {"☆".repeat(5 - r.rating)}
                  </span>
                  <time
                    dateTime={r.createdAt.toISOString()}
                    className="text-xs text-zinc-500"
                  >
                    {r.createdAt.toLocaleDateString()}
                  </time>
                </div>
                <h3 className="mt-2 font-medium">{r.title}</h3>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {r.body}
                </p>
              </li>
            ))}
          </ul>
        )}
        <ReviewForm productId={product.id} />
      </section>
    </div>
  );
}
