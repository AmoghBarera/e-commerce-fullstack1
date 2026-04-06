import Link from "next/link";

type Props = { searchParams: Promise<{ session_id?: string }> };

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const sp = await searchParams;
  const sid = sp.session_id;

  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Thank you</h1>
      <p className="mt-4 text-zinc-600 dark:text-zinc-400">
        Your payment was received. A confirmation email will arrive from Stripe
        when the session is complete.
      </p>
      {sid && (
        <p className="mt-2 font-mono text-xs text-zinc-500">
          Session: {sid.slice(0, 24)}…
        </p>
      )}
      <Link
        href="/products"
        className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
      >
        Back to shop
      </Link>
    </div>
  );
}
