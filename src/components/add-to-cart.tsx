"use client";

import { useState } from "react";
import { useCart } from "@/context/cart-context";

type Props = {
  productId: string;
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
  stock: number;
};

export function AddToCart({
  productId,
  slug,
  name,
  priceCents,
  imageUrl,
  stock,
}: Props) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState<string | null>(null);

  if (stock < 1) {
    return (
      <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
        Out of stock
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-zinc-600 dark:text-zinc-400">Quantity</span>
        <input
          type="number"
          min={1}
          max={Math.min(stock, 99)}
          value={qty}
          onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
          className="h-10 w-24 rounded-lg border border-zinc-300 bg-white px-3 dark:border-zinc-600 dark:bg-zinc-900"
        />
      </label>
      <button
        type="button"
        onClick={() => {
          const q = Math.min(Math.max(qty, 1), stock, 99);
          add({
            productId,
            slug,
            name,
            priceCents,
            imageUrl,
            quantity: q,
          });
          setMsg("Added to cart");
          setTimeout(() => setMsg(null), 2000);
        }}
        className="h-10 rounded-full bg-zinc-900 px-6 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
      >
        Add to cart
      </button>
      {msg && (
        <span className="text-sm font-medium text-teal-700 dark:text-teal-400">
          {msg}
        </span>
      )}
    </div>
  );
}
