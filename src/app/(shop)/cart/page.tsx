"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/cart-context";
import { formatMoney } from "@/lib/money";

export default function CartPage() {
  const { lines, remove, setQty, totalCents, ready, clear } = useCart();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!ready) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-zinc-500">
        Loading cart…
      </div>
    );
  }

  async function checkout() {
    setErr(null);
    if (!email.trim()) {
      setErr("Enter your email for the receipt.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerEmail: email.trim(),
          items: lines.map((l) => ({
            productId: l.productId,
            quantity: l.quantity,
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(data.error ?? "Checkout failed");
        setBusy(false);
        return;
      }
      if (data.url) {
        window.location.href = data.url as string;
        return;
      }
      setErr("No checkout URL returned");
    } catch {
      setErr("Network error");
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Cart</h1>

      {lines.length === 0 ? (
        <p className="mt-8 text-zinc-600 dark:text-zinc-400">
          Your cart is empty.{" "}
          <Link href="/products" className="font-medium text-teal-700 underline dark:text-teal-400">
            Continue shopping
          </Link>
          .
        </p>
      ) : (
        <>
          <ul className="mt-8 divide-y divide-zinc-200 dark:divide-zinc-800">
            {lines.map((line) => (
              <li
                key={line.productId}
                className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/products/${line.slug}`}
                  className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800"
                >
                  <Image
                    src={line.imageUrl}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${line.slug}`}
                    className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
                  >
                    {line.name}
                  </Link>
                  <p className="mt-1 text-sm text-zinc-500">
                    {formatMoney(line.priceCents)} each
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={line.quantity}
                    onChange={(e) =>
                      setQty(line.productId, Number(e.target.value) || 1)
                    }
                    className="h-9 w-16 rounded-lg border border-zinc-300 px-2 dark:border-zinc-600 dark:bg-zinc-900"
                    aria-label="Quantity"
                  />
                  <button
                    type="button"
                    onClick={() => remove(line.productId)}
                    className="text-sm text-red-600 hover:underline dark:text-red-400"
                  >
                    Remove
                  </button>
                </div>
                <p className="text-right text-sm font-semibold sm:w-28">
                  {formatMoney(line.priceCents * line.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-6 border-t border-zinc-200 pt-8 dark:border-zinc-800 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Email for receipt
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 block h-10 w-full max-w-sm rounded-lg border border-zinc-300 px-3 dark:border-zinc-600 dark:bg-zinc-900"
                  autoComplete="email"
                />
              </label>
              {err && (
                <p className="text-sm text-red-600 dark:text-red-400">{err}</p>
              )}
              <p className="text-xs text-zinc-500">
                You will complete payment on Stripe’s secure hosted checkout.
                Card data never touches this server.
              </p>
            </div>
            <div className="flex flex-col items-stretch gap-3 sm:items-end">
              <p className="text-lg font-semibold">
                Total {formatMoney(totalCents)}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => clear()}
                  className="h-10 rounded-full border border-zinc-300 px-4 text-sm font-medium dark:border-zinc-600"
                >
                  Clear cart
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => checkout()}
                  className="h-10 rounded-full bg-zinc-900 px-6 text-sm font-semibold text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
                >
                  {busy ? "Redirecting…" : "Checkout with Stripe"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
