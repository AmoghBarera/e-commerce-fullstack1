export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-zinc-200 bg-zinc-50 py-10 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="font-medium text-zinc-800 dark:text-zinc-200">
          Northline — demo storefront
        </p>
        <p>Secure checkout powered by Stripe. Reviews moderated before publish.</p>
      </div>
    </footer>
  );
}
