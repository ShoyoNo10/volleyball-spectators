
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import Order from "@/src/models/shop/Order";
import { verifyShopPayment } from "@/src/lib/shop/payment";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    if (req.headers.get("origin") !== req.nextUrl.origin) {
      return NextResponse.json(
        { error: "Invalid origin" },
        { status: 403 }
      );
    }

    const { orderId, invoiceId } = await req.json();

    if (
      !mongoose.isValidObjectId(orderId) ||
      typeof invoiceId !== "string" ||
      !invoiceId
    ) {
      return NextResponse.json(
        { error: "Invalid order" },
        { status: 400 }
      );
    }

    await connectDB();

    const order = await Order.findOne({
      _id: orderId,
      invoiceId,
    });

    if (!order) {
      return NextResponse.json(
        { error: "Захиалга олдсонгүй" },
        { status: 404 }
      );
    }

    const result = await verifyShopPayment(invoiceId);

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("SHOP PAYMENT CHECK:", error);

    return NextResponse.json(
      { error: "Төлбөр шалгахад алдаа гарлаа" },
      { status: 500 }
    );
  }
}
