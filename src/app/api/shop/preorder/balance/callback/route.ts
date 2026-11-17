
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import Order from "@/src/models/shop/Order";
import { verifyPreorderPayment } from "@/src/lib/shop/preorder-payment";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const sender = req.nextUrl.searchParams.get("sender");

    if (!sender || !sender.startsWith("PREORDER-BALANCE-")) {
      return NextResponse.json(
        { error: "Invalid sender" },
        { status: 400 }
      );
    }

    await connectDB();

    const order = await Order.findOne({
      orderType: "preorder",
      balanceSenderInvoiceNo: sender,
    }).select("balanceInvoiceId");

    if (!order?.balanceInvoiceId) {
      return NextResponse.json(
        { error: "Invoice not found" },
        { status: 404 }
      );
    }

    const result = await verifyPreorderPayment(
      order.balanceInvoiceId
    );

    return NextResponse.json({
      success: true,
      status: result.status,
    });
  } catch (error) {
    console.error("BALANCE CALLBACK:", error);

    return NextResponse.json(
      { error: "Payment verification failed" },
      { status: 500 }
    );
  }
}
