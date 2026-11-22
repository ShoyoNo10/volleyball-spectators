import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import Order from "@/src/models/shop/Order";
import { hashGuestToken, shopCustomerId } from "@/src/lib/shop/customerAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const publicFields =
  "_id items orderType subtotal deliveryFee total paymentStatus deliveryStatus preorderStatus depositStatus balanceStatus depositAmount remainingAmount createdAt deliveredAt";

export async function POST(req: NextRequest) {
  try {
    const origin = req.headers.get("origin");
    if (origin && origin !== req.nextUrl.origin)
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    const body = await req.json();
    const entries: unknown = body?.guestOrders;
    if (!Array.isArray(entries) || entries.length > 100)
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    const guests: { orderId: string; token: string }[] = entries.filter(
      (entry): entry is { orderId: string; token: string } =>
        !!entry &&
        typeof entry.orderId === "string" &&
        mongoose.isValidObjectId(entry.orderId) &&
        typeof entry.token === "string" &&
        /^[a-f0-9]{64}$/.test(entry.token),
    );
    await connectDB();
    const userId = await shopCustomerId(req);
    const conditions: Record<string, unknown>[] = [];
    if (userId) conditions.push({ userId });
    for (const guest of guests)
      conditions.push({
        _id: guest.orderId,
        guestAccessTokenHash: hashGuestToken(guest.token),
      });
    if (!conditions.length)
      return NextResponse.json(
        { orders: [], loggedIn: false },
        { headers: { "Cache-Control": "no-store" } },
      );
    const orders = await Order.find({ $or: conditions })
      .select(publicFields)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return NextResponse.json(
      { orders, loggedIn: Boolean(userId) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("SHOP CUSTOMER ORDERS:", err);
    return NextResponse.json(
      { error: "Захиалгуудыг татаж чадсангүй" },
      { status: 500 },
    );
  }
}
