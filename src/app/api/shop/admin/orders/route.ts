
// import { NextRequest, NextResponse } from "next/server";
// import mongoose from "mongoose";
// import { connectDB } from "@/src/lib/mongodb";
// import Order from "@/src/models/shop/Order";
// import { isShopAdmin } from "@/src/lib/shop/auth";
// import { canManageShop } from "@/src/lib/shop/adminRequest";

// export const dynamic = "force-dynamic";

// const statuses = [
//   "PENDING",
//   "PREPARING",
//   "SHIPPING",
//   "DELIVERED",
// ];

// export async function GET() {
//   if (!(await isShopAdmin())) {
//     return NextResponse.json(
//       { error: "Unauthorized" },
//       { status: 401 }
//     );
//   }

//   await connectDB();

//   const orders = await Order.find({
//     paymentStatus: { $in: ["PAID", "REVIEW_REQUIRED"] },
//   })
//     .sort({ createdAt: -1 })
//     .limit(200)
//     .lean();

//   return NextResponse.json(orders, {
//     headers: { "Cache-Control": "no-store" },
//   });
// }

// export async function PATCH(req: NextRequest) {
//   if (!(await canManageShop(req))) {
//     return NextResponse.json(
//       { error: "Unauthorized" },
//       { status: 401 }
//     );
//   }

//   try {
//     const { id, deliveryStatus } = await req.json();

//     if (
//       !mongoose.isValidObjectId(id) ||
//       !statuses.includes(deliveryStatus)
//     ) {
//       return NextResponse.json(
//         { error: "Мэдээлэл буруу" },
//         { status: 400 }
//       );
//     }

//     await connectDB();

//     const order = await Order.findOne({
//       _id: id,
//       paymentStatus: "PAID",
//       stockDeducted: true,
//     });

//     if (!order) {
//       return NextResponse.json(
//         { error: "Баталгаажсан захиалга олдсонгүй" },
//         { status: 404 }
//       );
//     }

//     order.deliveryStatus = deliveryStatus;

//     if (deliveryStatus === "DELIVERED") {
//       order.deliveredAt = new Date();
//     } else {
//       order.deliveredAt = null;
//     }

//     await order.save();

//     return NextResponse.json({
//       success: true,
//       deliveryStatus: order.deliveryStatus,
//     });
//   } catch (error) {
//     console.error("SHOP DELIVERY UPDATE:", error);

//     return NextResponse.json(
//       { error: "Төлөв өөрчлөхөд алдаа гарлаа" },
//       { status: 500 }
//     );
//   }
// }






import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import Order from "@/src/models/shop/Order";
import { isShopAdmin } from "@/src/lib/shop/auth";
import { canManageShop } from "@/src/lib/shop/adminRequest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const deliveryStatuses = [
  "PENDING",
  "PREPARING",
  "SHIPPING",
  "DELIVERED",
] as const;

export async function GET() {
  if (!(await isShopAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    await connectDB();

    const orders = await Order.find({
      $or: [
        {
          orderType: { $ne: "preorder" },
          paymentStatus: {
            $in: ["PAID", "REVIEW_REQUIRED"],
          },
        },
        {
          orderType: "preorder",
          paymentStatus: "PAID",
          depositStatus: "PAID",
          balanceStatus: "PAID",
          preorderStatus: {
            $in: ["ARRIVED", "COMPLETED"],
          },
        },
        {
          orderType: "preorder",
          paymentStatus: "REVIEW_REQUIRED",
        },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    return NextResponse.json(orders, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("SHOP ADMIN ORDERS GET:", error);

    return NextResponse.json(
      { error: "Захиалга татаж чадсангүй" },
      { status: 500 }
    );
  }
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
      typeof id !== "string" ||
      !mongoose.isValidObjectId(id) ||
      !deliveryStatuses.includes(deliveryStatus)
    ) {
      return NextResponse.json(
        { error: "Мэдээлэл буруу" },
        { status: 400 }
      );
    }

    await connectDB();

    const eligibleOrder = {
      _id: id,
      paymentStatus: "PAID",
      $or: [
        {
          orderType: { $ne: "preorder" },
          stockDeducted: true,
        },
        {
          orderType: "preorder",
          depositStatus: "PAID",
          balanceStatus: "PAID",
          preorderStatus: {
            $in: ["ARRIVED", "COMPLETED"],
          },
        },
      ],
    };

    const update: Record<string, unknown> = {
      deliveryStatus,
      deliveredAt:
        deliveryStatus === "DELIVERED"
          ? new Date()
          : null,
    };

    if (deliveryStatus === "DELIVERED") {
      update.preorderStatus = "COMPLETED";
    }

    // Preorder-ийг хүргэгдсэн үед дууссан болгоно.
    // Regular захиалгын preorderStatus-ийг өөрчлөхгүй.
    const order = await Order.findOne(eligibleOrder);

    if (!order) {
      return NextResponse.json(
        {
          error:
            "Төлбөр бүрэн баталгаажаагүй эсвэл захиалга олдсонгүй",
        },
        { status: 409 }
      );
    }

    if (order.orderType !== "preorder") {
      delete update.preorderStatus;
    } else if (
      deliveryStatus !== "DELIVERED" &&
      order.preorderStatus === "COMPLETED"
    ) {
      update.preorderStatus = "ARRIVED";
    }

    const updated = await Order.findOneAndUpdate(
      eligibleOrder,
      { $set: update },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Төлөв өөрчилж чадсангүй" },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      deliveryStatus: updated.deliveryStatus,
      preorderStatus: updated.preorderStatus,
    });
  } catch (error) {
    console.error("SHOP ADMIN ORDERS PATCH:", error);

    return NextResponse.json(
      { error: "Хүргэлтийн төлөв өөрчлөхөд алдаа гарлаа" },
      { status: 500 }
    );
  }
}
