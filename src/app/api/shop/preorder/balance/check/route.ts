// import { NextRequest, NextResponse } from "next/server";
// import { createHash } from "node:crypto";
// import { connectDB } from "@/src/lib/mongodb";
// import Order from "@/src/models/shop/Order";
// import { verifyPreorderPayment } from "@/src/lib/shop/preorder-payment";

// export const runtime = "nodejs";

// export async function POST(req: NextRequest) {
//   try {
//     if (req.headers.get("origin") !== req.nextUrl.origin) {
//       return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
//     }

//     const body = await req.json();
//     const { token, invoiceId } = body ?? {};

//     if (
//       typeof token !== "string" ||
//       !/^[a-f0-9]{64}$/.test(token) ||
//       typeof invoiceId !== "string" ||
//       !invoiceId.trim()
//     ) {
//       return NextResponse.json(
//         { error: "Төлбөрийн мэдээлэл буруу" },
//         { status: 400 },
//       );
//     }

//     await connectDB();

//     const tokenHash = createHash("sha256").update(token).digest("hex");

//     const order = await Order.findOne({
//       orderType: "preorder",
//       balancePaymentTokenHash: tokenHash,
//       balanceInvoiceId: invoiceId,
//     });

//     if (!order) {
//       return NextResponse.json(
//         { error: "Төлбөр шалгах эрхгүй" },
//         { status: 403 },
//       );
//     }

//     const result = await verifyPreorderPayment(invoiceId);

//     return NextResponse.json(result, {
//       headers: { "Cache-Control": "no-store" },
//     });
//   } catch (error) {
//     console.error("BALANCE PAYMENT CHECK:", error);

//     return NextResponse.json(
//       { error: "Төлбөр шалгахад алдаа гарлаа" },
//       { status: 500 },
//     );
//   }
// }

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import Order from "@/src/models/shop/Order";
import { verifyPreorderPayment } from "@/src/lib/shop/preorder-payment";
import { balanceAuth } from "@/src/lib/shop/balanceAuth";
export const runtime = "nodejs";
export async function POST(req: NextRequest) {
  try {
    if (req.headers.get("origin") !== req.nextUrl.origin)
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    const body = await req.json();
    const { invoiceId } = body ?? {};
    if (typeof invoiceId !== "string" || !invoiceId.trim())
      return NextResponse.json(
        { error: "Төлбөрийн мэдээлэл буруу" },
        { status: 400 },
      );
    await connectDB();
    const access = await balanceAuth(req, body ?? {});
    if (!access)
      return NextResponse.json(
        { error: "Төлбөр шалгах эрхгүй" },
        { status: 403 },
      );
    const order = await Order.findOne({
      orderType: "preorder",
      balanceInvoiceId: invoiceId,
      ...access,
    });
    if (!order)
      return NextResponse.json(
        { error: "Төлбөр шалгах эрхгүй" },
        { status: 403 },
      );
    const result = await verifyPreorderPayment(invoiceId);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("BALANCE PAYMENT CHECK:", error);
    return NextResponse.json(
      { error: "Төлбөр шалгахад алдаа гарлаа" },
      { status: 500 },
    );
  }
}
