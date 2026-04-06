"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form
        className="w-full max-w-sm space-y-4 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        onSubmit={async (e) => {
          e.preventDefault();
          setErr(null);
          setBusy(true);
          try {
            const res = await fetch("/api/admin/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ password }),
            });
            if (!res.ok) {
              setErr("Invalid password");
              setBusy(false);
              return;
            }
            router.push("/admin/reviews");
            router.refresh();
          } catch {
            setErr("Network error");
            setBusy(false);
          }
        }}
      >
        <h1 className="text-xl font-semibold">Admin</h1>
        <p className="text-sm text-zinc-500">
          Sign in to moderate reviews. Use a strong password in production.
        </p>
        <label className="block text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block h-10 w-full rounded-lg border border-zinc-300 px-3 dark:border-zinc-600 dark:bg-zinc-950"
            autoComplete="current-password"
          />
        </label>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button
          type="submit"
          disabled={busy}
          className="h-10 w-full rounded-full bg-zinc-900 text-sm font-semibold text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {busy ? "…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
