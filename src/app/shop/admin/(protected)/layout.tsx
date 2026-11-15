
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { isShopAdmin } from "@/src/lib/shop/auth";

export const dynamic = "force-dynamic";

export default async function ProtectedShopAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (!(await isShopAdmin())) {
    redirect("/shop/admin/login");
  }

  return <>{children}</>;
}
