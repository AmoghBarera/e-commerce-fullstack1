"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Row = {
  id: string;
  status: string;
  rating: number;
  title: string;
  body: string;
  authorName: string;
  authorEmail: string;
  createdAt: string;
  product: { slug: string; name: string };
};

export function AdminReviewTable() {
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/reviews");
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      setItems(data.items ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function moderate(reviewId: string, status: "APPROVED" | "REJECTED") {
    const res = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewId, status }),
    });
    if (!res.ok) return;
    await load();
  }

  if (loading) {
    return <p className="mt-8 text-zinc-500">Loading…</p>;
  }
  if (error) {
    return <p className="mt-8 text-red-600">{error}</p>;
  }

  return (
    <div className="mt-8 overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
          <tr>
            <th className="p-3 font-medium">Product</th>
            <th className="p-3 font-medium">Author</th>
            <th className="p-3 font-medium">Rating</th>
            <th className="p-3 font-medium">Status</th>
            <th className="p-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr
              key={r.id}
              className="border-b border-zinc-100 dark:border-zinc-800"
            >
              <td className="p-3">
                <Link
                  href={`/products/${r.product.slug}`}
                  className="font-medium text-teal-700 hover:underline dark:text-teal-400"
                >
                  {r.product.name}
                </Link>
                <p className="mt-1 max-w-xs truncate text-xs text-zinc-500">
                  {r.title}: {r.body}
                </p>
              </td>
              <td className="p-3">
                <div>{r.authorName}</div>
                <div className="text-xs text-zinc-500">{r.authorEmail}</div>
              </td>
              <td className="p-3">{r.rating} / 5</td>
              <td className="p-3">
                <span
                  className={
                    r.status === "APPROVED"
                      ? "text-teal-700 dark:text-teal-400"
                      : r.status === "REJECTED"
                        ? "text-red-600"
                        : "text-amber-700 dark:text-amber-400"
                  }
                >
                  {r.status}
                </span>
              </td>
              <td className="p-3">
                <div className="flex flex-wrap gap-2">
                  {r.status !== "APPROVED" && (
                    <button
                      type="button"
                      onClick={() => moderate(r.id, "APPROVED")}
                      className="rounded-lg bg-zinc-900 px-2 py-1 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                    >
                      Approve
                    </button>
                  )}
                  {r.status !== "REJECTED" && (
                    <button
                      type="button"
                      onClick={() => moderate(r.id, "REJECTED")}
                      className="rounded-lg border border-zinc-300 px-2 py-1 text-xs dark:border-zinc-600"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 && (
        <p className="p-8 text-center text-zinc-500">No reviews yet.</p>
      )}
    </div>
  );
}
