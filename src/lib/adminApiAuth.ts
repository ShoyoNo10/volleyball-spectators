import { NextRequest } from "next/server";

export function isAdminRequest(req: NextRequest) {
  const adminAuth = req.headers.get("x-admin-auth");

  return adminAuth === "true";
}