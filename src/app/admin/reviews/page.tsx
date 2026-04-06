import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminReviewTable } from "@/components/admin-review-table";
import { AdminSignOut } from "@/components/admin-sign-out";
import { verifyAdminSession } from "@/lib/admin-auth";

export default async function AdminReviewsPage() {
  if (!(await verifyAdminSession())) {
    redirect("/admin/login");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Review moderation</h1>
        <div className="flex items-center gap-4 text-sm">
          <Link
            href="/"
            className="text-teal-700 hover:underline dark:text-teal-400"
          >
            Storefront
          </Link>
          <AdminSignOut />
        </div>
      </div>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Approve reviews to show them on product pages and in JSON-LD for SEO.
      </p>
      <AdminReviewTable />
    </div>
  );
}
