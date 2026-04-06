import Link from "next/link";
import { CartBadge } from "@/components/cart-badge";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          Northline
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          <Link
            href="/products"
            className="transition hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Shop
          </Link>
          <Link
            href="/cart"
            className="flex items-center gap-1.5 transition hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Cart
            <CartBadge />
          </Link>
        </nav>
      </div>
    </header>
  );
}
