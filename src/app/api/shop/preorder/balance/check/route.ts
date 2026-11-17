
import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { connectDB } from "@/src/lib/mongodb";
import Order from "@/src/models/shop/Order";
import { verifyPreorderPayment } from "@/src/lib/shop/preorder-payment";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    if (req.headers.get("origin") !== req.nextUrl.origin) {
      return NextResponse.json(
        { error: "Invalid origin" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const token = body?.token;
    const invoiceId = body?.invoiceId;

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/.test(token) ||
      typeof invoiceId !== "string" ||
      !invoiceId.trim()
    ) {
      return NextResponse.json(
        { error: "Мэдээлэл буруу" },
        { status: 400 }
      );
    }

    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    await connectDB();

    const order = await Order.findOne({
      orderType: "preorder",
      balancePaymentTokenHash: tokenHash,
      balanceInvoiceId: invoiceId,
    }).select(
      "_id balanceInvoiceId balanceStatus paymentStatus"
    );

    if (!order) {
      return NextResponse.json(
        { error: "Төлбөр олдсонгүй" },
        { status: 404 }
      );
    }

    if (
      order.balanceStatus === "PAID" &&
      order.paymentStatus === "PAID"
    ) {
      return NextResponse.json({
        paid: true,
        status: "FULLY_PAID",
      });
    }

    const result = await verifyPreorderPayment(invoiceId);

    return NextResponse.json(
      {
        paid:
          result.status === "FULLY_PAID",
        status: result.status,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("BALANCE CHECK:", error);

    return NextResponse.json(
      { error: "Төлбөр шалгахад алдаа гарлаа" },
      { status: 500 }
    );
  }
}
