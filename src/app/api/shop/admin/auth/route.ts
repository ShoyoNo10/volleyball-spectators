
import { NextRequest, NextResponse } from "next/server";
import {
  SHOP_ADMIN_COOKIE,
  checkShopCredentials,
  createShopSession,
  isShopAdmin,
} from "@/src/lib/shop/auth";

export const runtime = "nodejs";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: 60 * 60 * 12,
};

export async function GET() {
  return NextResponse.json(
    { authenticated: await isShopAdmin() },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const username =
      typeof body.username === "string" ? body.username : "";
    const password =
      typeof body.password === "string" ? body.password : "";

    if (!checkShopCredentials(username, password)) {
      return NextResponse.json(
        { error: "Нэвтрэх мэдээлэл буруу байна" },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ success: true });

    res.cookies.set(
      SHOP_ADMIN_COOKIE,
      createShopSession(),
      cookieOptions
    );

    return res;
} catch (error) {
  console.error("SHOP ADMIN LOGIN ERROR:", error);

  return NextResponse.json(
    { error: "Нэвтрэхэд алдаа гарлаа" },
    { status: 500 }
  );
}
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });

  res.cookies.set(SHOP_ADMIN_COOKIE, "", {
    ...cookieOptions,
    maxAge: 0,
  });

  return res;
}
