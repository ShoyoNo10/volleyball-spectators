
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import Order from "@/src/models/shop/Order";
import { verifyShopPayment } from "@/src/lib/shop/payment";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const sender = req.nextUrl.searchParams.get("sender");

    if (!sender) {
      return new NextResponse("NO_SENDER", { status: 400 });
    }

    await connectDB();

    const order = await Order.findOne({
      senderInvoiceNo: sender,
    });

    if (!order || !order.invoiceId) {
      return new NextResponse("ORDER_NOT_FOUND", { status: 404 });
    }

    // Callback өөрөө төлбөр баталж чадахгүй.
    // Заавал QPay API руу дахин шалгана.
    await verifyShopPayment(order.invoiceId);

    return new NextResponse("SUCCESS");
  } catch (error) {
    console.error("SHOP QPAY CALLBACK:", error);

    return new NextResponse("ERROR", { status: 500 });
  }
}
