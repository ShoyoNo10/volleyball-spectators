// import { NextRequest, NextResponse } from "next/server";
// import mongoose from "mongoose";
// import { timingSafeEqual } from "node:crypto";
// import { connectDB } from "@/src/lib/mongodb";
// import Order from "@/src/models/shop/Order";
// import { hashGuestToken, shopCustomerId } from "@/src/lib/shop/customerAuth";
// import { verifyPreorderPayment } from "@/src/lib/shop/preorder-payment";

// export const runtime = "nodejs";

// export async function POST(req: NextRequest) {
//   try {
//     if (req.headers.get("origin") !== req.nextUrl.origin) {
//       return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
//     }

//     const body = await req.json();
//     const { orderId, invoiceId, guestToken } = body ?? {};

//     if (
//       typeof orderId !== "string" ||
//       !mongoose.isValidObjectId(orderId) ||
//       typeof invoiceId !== "string" ||
//       !invoiceId.trim()
//     ) {
//       return NextResponse.json({ error: "Invalid order" }, { status: 400 });
//     }

//     await connectDB();

//     const order = await Order.findOne({
//       _id: orderId,
//       orderType: "preorder",
//       $or: [{ invoiceId }, { balanceInvoiceId: invoiceId }],
//     }).select("+guestAccessTokenHash");

//     if (!order) {
//       return NextResponse.json(
//         { error: "Захиалга олдсонгүй" },
//         { status: 404 },
//       );
//     }

//     const userId = await shopCustomerId(req);

//     const isOwner =
//       userId !== null &&
//       order.userId != null &&
//       String(order.userId) === String(userId);

//     let isGuest = false;

//     if (
//       typeof guestToken === "string" &&
//       /^[a-f0-9]{64}$/i.test(guestToken) &&
//       typeof order.guestAccessTokenHash === "string"
//     ) {
//       const expected = Buffer.from(order.guestAccessTokenHash, "hex");
//       const actual = Buffer.from(hashGuestToken(guestToken), "hex");

//       if (expected.length === actual.length) {
//         isGuest = timingSafeEqual(expected, actual);
//       }
//     }

//     if (!isOwner && !isGuest) {
//       return NextResponse.json(
//         { error: "Энэ захиалгыг шалгах эрхгүй" },
//         { status: 403 },
//       );
//     }

//     const result = await verifyPreorderPayment(invoiceId);

//     return NextResponse.json(result, {
//       headers: { "Cache-Control": "no-store" },
//     });
//   } catch (error) {
//     console.error("PREORDER PAYMENT CHECK:", error);

//     return NextResponse.json(
//       { error: "Төлбөр шалгахад алдаа гарлаа" },
//       { status: 500 },
//     );
//   }
// }

import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { connectDB } from "@/src/lib/mongodb";
import Order from "@/src/models/shop/Order";
import { verifyPreorderPayment } from "@/src/lib/shop/preorder-payment";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    if (req.headers.get("origin") !== req.nextUrl.origin) {
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    }

    const body = await req.json();
    const { token, invoiceId } = body ?? {};

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/.test(token) ||
      typeof invoiceId !== "string" ||
      !invoiceId.trim()
    ) {
      return NextResponse.json(
        { error: "Төлбөрийн мэдээлэл буруу" },
        { status: 400 },
      );
    }

    await connectDB();

    const tokenHash = createHash("sha256").update(token).digest("hex");

    const order = await Order.findOne({
      orderType: "preorder",
      balancePaymentTokenHash: tokenHash,
      balanceInvoiceId: invoiceId,
    });

    if (!order) {
      return NextResponse.json(
        { error: "Төлбөр шалгах эрхгүй" },
        { status: 403 },
      );
    }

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
