import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        The link may be broken or the product was removed.
      </p>
      <Link
        href="/products"
        className="mt-6 text-sm font-medium text-teal-700 underline dark:text-teal-400"
      >
        Browse products
      </Link>
    </div>
  );
}
