import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import { shopCustomerId } from "@/src/lib/shop/customerAuth";
import Review from "@/src/models/shop/Review";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  await connectDB();
  const userId = await shopCustomerId(req);
  if (!userId) return NextResponse.json({ reviews: [] });
  const orders = (req.nextUrl.searchParams.get("orderIds") || "")
    .split(",")
    .filter((id) => mongoose.isValidObjectId(id))
    .slice(0, 100);
  if (!orders.length) return NextResponse.json({ reviews: [] });
  const reviews = await Review.find({ userId, orderId: { $in: orders } })
    .select("orderId productId rating")
    .lean();
  return NextResponse.json(
    { reviews },
    { headers: { "Cache-Control": "no-store" } },
  );
}
