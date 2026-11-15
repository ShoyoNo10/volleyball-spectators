
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import Order from "@/src/models/shop/Order";
import { isShopAdmin } from "@/src/lib/shop/auth";
import { canManageShop } from "@/src/lib/shop/adminRequest";

export const dynamic = "force-dynamic";

const statuses = [
  "PENDING",
  "PREPARING",
  "SHIPPING",
  "DELIVERED",
];

export async function GET() {
  if (!(await isShopAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  await connectDB();

  const orders = await Order.find({
    paymentStatus: { $in: ["PAID", "REVIEW_REQUIRED"] },
  })
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  return NextResponse.json(orders, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function PATCH(req: NextRequest) {
  if (!(await canManageShop(req))) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id, deliveryStatus } = await req.json();

    if (
      !mongoose.isValidObjectId(id) ||
      !statuses.includes(deliveryStatus)
    ) {
      return NextResponse.json(
        { error: "Мэдээлэл буруу" },
        { status: 400 }
      );
    }

    await connectDB();

    const order = await Order.findOne({
      _id: id,
      paymentStatus: "PAID",
      stockDeducted: true,
    });

    if (!order) {
      return NextResponse.json(
        { error: "Баталгаажсан захиалга олдсонгүй" },
        { status: 404 }
      );
    }

    order.deliveryStatus = deliveryStatus;

    if (deliveryStatus === "DELIVERED") {
      order.deliveredAt = new Date();
    } else {
      order.deliveredAt = null;
    }

    await order.save();

    return NextResponse.json({
      success: true,
      deliveryStatus: order.deliveryStatus,
    });
  } catch (error) {
    console.error("SHOP DELIVERY UPDATE:", error);

    return NextResponse.json(
      { error: "Төлөв өөрчлөхөд алдаа гарлаа" },
      { status: 500 }
    );
  }
}
