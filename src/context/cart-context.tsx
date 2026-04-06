"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartLine = {
  productId: string;
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
  quantity: number;
};

type CartContextValue = {
  lines: CartLine[];
  ready: boolean;
  add: (item: Omit<CartLine, "quantity"> & { quantity?: number }) => void;
  remove: (productId: string) => void;
  setQty: (productId: string, quantity: number) => void;
  clear: () => void;
  totalCents: number;
  itemCount: number;
};

const CART_KEY = "shop_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = localStorage.getItem(CART_KEY);
        if (raw) setLines(JSON.parse(raw) as CartLine[]);
      } catch {
        /* ignore corrupt cart */
      }
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(CART_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const add = useCallback(
    (item: Omit<CartLine, "quantity"> & { quantity?: number }) => {
      setLines((prev) => {
        const i = prev.findIndex((l) => l.productId === item.productId);
        const qty = item.quantity ?? 1;
        if (i >= 0) {
          const next = [...prev];
          next[i] = { ...next[i], quantity: next[i].quantity + qty };
          return next;
        }
        return [
          ...prev,
          {
            productId: item.productId,
            slug: item.slug,
            name: item.name,
            priceCents: item.priceCents,
            imageUrl: item.imageUrl,
            quantity: qty,
          },
        ];
      });
    },
    []
  );

  const remove = useCallback((productId: string) => {
    setLines((prev) => prev.filter((l) => l.productId !== productId));
  }, []);

  const setQty = useCallback(
    (productId: string, quantity: number) => {
      if (quantity < 1) {
        setLines((prev) => prev.filter((l) => l.productId !== productId));
        return;
      }
      setLines((prev) =>
        prev.map((l) =>
          l.productId === productId ? { ...l, quantity } : l
        )
      );
    },
    []
  );

  const clear = useCallback(() => setLines([]), []);

  const { totalCents, itemCount } = useMemo(() => {
    let t = 0;
    let c = 0;
    for (const l of lines) {
      t += l.priceCents * l.quantity;
      c += l.quantity;
    }
    return { totalCents: t, itemCount: c };
  }, [lines]);

  const value = useMemo(
    () => ({
      lines,
      ready,
      add,
      remove,
      setQty,
      clear,
      totalCents,
      itemCount,
    }),
    [lines, ready, add, remove, setQty, clear, totalCents, itemCount]
  );

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
