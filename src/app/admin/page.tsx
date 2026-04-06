import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";

export default async function AdminIndexPage() {
  if (await verifyAdminSession()) {
    redirect("/admin/reviews");
  }
  redirect("/admin/login");
}
