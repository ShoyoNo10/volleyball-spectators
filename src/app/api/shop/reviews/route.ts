import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import { shopCustomerId } from "@/src/lib/shop/customerAuth";
import Order from "@/src/models/shop/Order";
import Product from "@/src/models/shop/Product";
import Review from "@/src/models/shop/Review";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const productId = req.nextUrl.searchParams.get("productId") || "";
    if (!mongoose.isValidObjectId(productId))
      return NextResponse.json({ error: "Барааны ID буруу" }, { status: 400 });
    await connectDB();
    const reviews = await Review.find({ productId })
      .select("rating comment createdAt")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return NextResponse.json(
      { reviews },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("SHOP REVIEWS GET", err);
    return NextResponse.json(
      { error: "Үнэлгээнүүдийг татаж чадсангүй" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const origin = req.headers.get("origin");
    if (origin && origin !== req.nextUrl.origin)
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    const body = await req.json();
    const { orderId, productId, rating, comment = "" } = body || {};
    if (
      !mongoose.isValidObjectId(orderId) ||
      !mongoose.isValidObjectId(productId) ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      typeof comment !== "string" ||
      comment.length > 1000
    )
      return NextResponse.json(
        { error: "Үнэлгээний мэдээлэл буруу" },
        { status: 400 },
      );
    await connectDB();
    const userId = await shopCustomerId(req);
    if (!userId)
      return NextResponse.json(
        { error: "Үнэлгээ өгөхийн тулд нэвтэрнэ үү" },
        { status: 401 },
      );
    const order = await Order.findOne({ _id: orderId, userId })
      .select(
        "items paymentStatus deliveryStatus orderType depositStatus balanceStatus",
      )
      .lean();
    if (!order)
      return NextResponse.json(
        { error: "Өөрийн захиалга олдсонгүй" },
        { status: 403 },
      );
    const paid =
      order.paymentStatus === "PAID" &&
      (order.orderType !== "preorder" ||
        (order.depositStatus === "PAID" && order.balanceStatus === "PAID"));
    if (!paid || order.deliveryStatus !== "DELIVERED")
      return NextResponse.json(
        { error: "Зөвхөн бүрэн төлөгдөж, хүргэгдсэн барааг үнэлнэ" },
        { status: 403 },
      );
    if (
      !order.items.some(
        (item: { productId: mongoose.Types.ObjectId }) =>
          String(item.productId) === productId,
      )
    )
      return NextResponse.json(
        { error: "Энэ бараа захиалгад байхгүй" },
        { status: 403 },
      );
    const product = await Product.exists({ _id: productId });
    if (!product)
      return NextResponse.json({ error: "Бараа олдсонгүй" }, { status: 404 });
    try {
      await Review.create({
        orderId,
        productId,
        userId,
        rating,
        comment: comment.trim(),
      });
    } catch (err: unknown) {
      if (
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        err.code === 11000
      )
        return NextResponse.json(
          { error: "Энэ захиалгын бараанд аль хэдийн үнэлгээ өгсөн" },
          { status: 409 },
        );
      throw err;
    }
    // Дундаж оноог одоогийн review-уудаас дахин тооцоолно.
    const totals = await Review.aggregate([
      { $match: { productId: new mongoose.Types.ObjectId(productId) } },
      {
        $group: {
          _id: null,
          ratingSum: { $sum: "$rating" },
          ratingCount: { $sum: 1 },
        },
      },
    ]);
    await Product.updateOne(
      { _id: productId },
      {
        $set: {
          ratingSum: totals[0]?.ratingSum || 0,
          ratingCount: totals[0]?.ratingCount || 0,
        },
      },
    );
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("SHOP REVIEWS POST", err);
    return NextResponse.json(
      { error: "Үнэлгээ хадгалахад алдаа гарлаа" },
      { status: 500 },
    );
  }
}
