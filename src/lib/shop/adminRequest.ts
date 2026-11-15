
import "server-only";

import { NextRequest } from "next/server";
import { isShopAdmin } from "./auth";

export async function canManageShop(req: NextRequest) {
  if (!(await isShopAdmin())) return false;

  const origin = req.headers.get("origin");
  if (!origin) return false;

  return origin === req.nextUrl.origin;
}
