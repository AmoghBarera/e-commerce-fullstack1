"use client";

import { useState } from "react";

export function ReviewForm({ productId }: { productId: string }) {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">(
    "idle"
  );
  const [message, setMessage] = useState("");

  return (
    <form
      className="mt-6 space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus("loading");
        const fd = new FormData(e.currentTarget);
        const payload = {
          productId,
          authorName: String(fd.get("authorName") ?? ""),
          authorEmail: String(fd.get("authorEmail") ?? ""),
          rating: Number(fd.get("rating")),
          title: String(fd.get("title") ?? ""),
          body: String(fd.get("body") ?? ""),
        };
        try {
          const res = await fetch("/api/reviews", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            setStatus("err");
            setMessage(data.error ?? "Could not submit review");
            return;
          }
          setStatus("ok");
          setMessage(data.message ?? "Submitted.");
          e.currentTarget.reset();
        } catch {
          setStatus("err");
          setMessage("Network error");
        }
      }}
    >
      <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        Write a review
      </h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span>Name</span>
          <input
            name="authorName"
            required
            maxLength={120}
            className="h-10 rounded-lg border border-zinc-300 px-3 dark:border-zinc-600 dark:bg-zinc-950"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span>Email</span>
          <input
            name="authorEmail"
            type="email"
            required
            maxLength={254}
            className="h-10 rounded-lg border border-zinc-300 px-3 dark:border-zinc-600 dark:bg-zinc-950"
          />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm">
        <span>Rating</span>
        <select
          name="rating"
          required
          className="h-10 max-w-xs rounded-lg border border-zinc-300 px-3 dark:border-zinc-600 dark:bg-zinc-950"
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} — {n === 5 ? "Excellent" : n === 1 ? "Poor" : "Stars"}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Title</span>
        <input
          name="title"
          required
          maxLength={200}
          className="h-10 rounded-lg border border-zinc-300 px-3 dark:border-zinc-600 dark:bg-zinc-950"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Review</span>
        <textarea
          name="body"
          required
          rows={4}
          maxLength={5000}
          className="rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-950"
        />
      </label>
      <button
        type="submit"
        disabled={status === "loading"}
        className="h-10 rounded-full bg-zinc-900 px-6 text-sm font-semibold text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {status === "loading" ? "Submitting…" : "Submit for moderation"}
      </button>
      {status === "ok" && (
        <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
          {message}
        </p>
      )}
      {status === "err" && (
        <p className="text-sm font-medium text-red-600 dark:text-red-400">
          {message}
        </p>
      )}
    </form>
  );
}
