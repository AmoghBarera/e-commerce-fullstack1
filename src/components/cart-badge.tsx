"use client";

import { useCart } from "@/context/cart-context";

export function CartBadge() {
  const { itemCount, ready } = useCart();
  if (!ready || itemCount === 0) return null;
  return (
    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-900 px-1 text-[10px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
      {itemCount > 99 ? "99+" : itemCount}
    </span>
  );
}
