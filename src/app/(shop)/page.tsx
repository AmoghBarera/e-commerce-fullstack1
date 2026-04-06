import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/money";

export default async function HomePage() {
  const featured = await prisma.product.findMany({
    where: { featured: true },
    take: 4,
    orderBy: { createdAt: "desc" },
    include: { category: { select: { name: true } } },
  });

  return (
    <div>
      <section className="border-b border-zinc-200 bg-gradient-to-b from-white to-zinc-50 px-4 py-16 dark:border-zinc-800 dark:from-zinc-950 dark:to-zinc-900 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-medium uppercase tracking-widest text-teal-600 dark:text-teal-400">
            Built for speed & trust
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
            Commerce that stays fast as your catalogue grows.
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            Indexed search and filters, moderated reviews with structured data
            for SEO, and PCI-scoped payments through Stripe Checkout.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="inline-flex h-11 items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
            >
              Browse catalogue
            </Link>
            <Link
              href="/products?q=headphones"
              className="inline-flex h-11 items-center justify-center rounded-full border border-zinc-300 px-6 text-sm font-semibold text-zinc-800 transition hover:border-zinc-400 dark:border-zinc-600 dark:text-zinc-200"
            >
              Try search
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight">Featured</h2>
          <Link
            href="/products"
            className="text-sm font-medium text-teal-700 hover:underline dark:text-teal-400"
          >
            View all
          </Link>
        </div>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <li key={p.id}>
              <Link
                href={`/products/${p.slug}`}
                className="group block overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
              >
                <div className="relative aspect-square bg-zinc-100 dark:bg-zinc-800">
                  <Image
                    src={p.imageUrl}
                    alt=""
                    fill
                    className="object-cover transition group-hover:scale-[1.02]"
                    sizes="(max-width: 640px) 100vw, 25vw"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {p.category.name}
                  </p>
                  <h3 className="mt-1 font-medium text-zinc-900 dark:text-zinc-100">
                    {p.name}
                  </h3>
                  <p className="mt-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                    {formatMoney(p.priceCents)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        {featured.length === 0 && (
          <p className="mt-8 text-zinc-500">
            Run <code className="rounded bg-zinc-200 px-1 dark:bg-zinc-800">npm run db:seed</code>{" "}
            to load demo products.
          </p>
        )}
      </section>
    </div>
  );
}
