// import { NextRequest, NextResponse } from "next/server";
// import mongoose from "mongoose";
// import { connectDB } from "@/src/lib/mongodb";
// import Order from "@/src/models/shop/Order";
// import { isShopAdmin } from "@/src/lib/shop/auth";
// import { canManageShop } from "@/src/lib/shop/adminRequest";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// export async function GET() {
//   if (!(await isShopAdmin())) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }
//   try {
//     await connectDB();
//     const orders = await Order.find({ orderType: "preorder" })
//       .sort({ createdAt: -1 }).limit(200).lean();
//     return NextResponse.json(orders, { headers: { "Cache-Control": "no-store" } });
//   } catch (error) {
//     console.error("SHOP PREORDER LIST:", error);
//     return NextResponse.json({ error: "Захиалга татаж чадсангүй" }, { status: 500 });
//   }
// }

// export async function PATCH(req: NextRequest) {
//   if (!(await canManageShop(req))) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }
//   try {
//     const { id, preorderStatus } = await req.json();
//     if (typeof id !== "string" || !mongoose.isValidObjectId(id) ||
//         !["SOURCING", "ARRIVED"].includes(preorderStatus)) {
//       return NextResponse.json({ error: "Мэдээлэл буруу" }, { status: 400 });
//     }
//     await connectDB();
//     const fromStatuses = preorderStatus === "SOURCING" ? ["ORDERED"] : ["ORDERED", "SOURCING"];
//     const order = await Order.findOneAndUpdate(
//       {
//         _id: id,
//         orderType: "preorder",
//         depositStatus: "PAID",
//         paymentStatus: { $nin: ["CANCELLED", "REVIEW_REQUIRED"] },
//         preorderStatus: { $in: fromStatuses },
//       },
//       {
//         $set: {
//           preorderStatus,
//           ...(preorderStatus === "ARRIVED" ? { arrivedAt: new Date() } : {}),
//         },
//       },
//       { new: true }
//     );
//     if (!order) {
//       return NextResponse.json({ error: "Захиалга олдсонгүй, урьдчилгаа төлөгдөөгүй эсвэл төлөв өөрчлөх боломжгүй" }, { status: 409 });
//     }
//     return NextResponse.json({ success: true, preorderStatus: order.preorderStatus });
//   } catch (error) {
//     console.error("SHOP PREORDER UPDATE:", error);
//     return NextResponse.json({ error: "Төлөв шинэчлэхэд алдаа гарлаа" }, { status: 500 });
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

export async function GET() {
  if (!(await isShopAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    await connectDB();

    // Зөвхөн урьдчилгаа төлсөн захиалгууд
    const orders = await Order.find({
      orderType: "preorder",
      depositStatus: "PAID",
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
    console.error("SHOP PREORDER LIST:", error);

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
    const { id, preorderStatus } = await req.json();

    if (
      typeof id !== "string" ||
      !mongoose.isValidObjectId(id) ||
      !["SOURCING", "ARRIVED"].includes(preorderStatus)
    ) {
      return NextResponse.json(
        { error: "Мэдээлэл буруу" },
        { status: 400 }
      );
    }

    await connectDB();

    const fromStatuses =
      preorderStatus === "SOURCING"
        ? ["ORDERED"]
        : ["ORDERED", "SOURCING"];

    const order = await Order.findOneAndUpdate(
      {
        _id: id,
        orderType: "preorder",
        depositStatus: "PAID",
        paymentStatus: {
          $nin: ["CANCELLED", "REVIEW_REQUIRED"],
        },
        preorderStatus: {
          $in: fromStatuses,
        },
      },
      {
        $set: {
          preorderStatus,
          ...(preorderStatus === "ARRIVED"
            ? { arrivedAt: new Date() }
            : {}),
        },
      },
      { new: true }
    );

    if (!order) {
      return NextResponse.json(
        {
          error:
            "Захиалга олдсонгүй, урьдчилгаа төлөгдөөгүй эсвэл төлөв өөрчлөх боломжгүй",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      preorderStatus: order.preorderStatus,
    });
  } catch (error) {
    console.error("SHOP PREORDER UPDATE:", error);

    return NextResponse.json(
      { error: "Төлөв шинэчлэхэд алдаа гарлаа" },
      { status: 500 }
    );
  }
}
