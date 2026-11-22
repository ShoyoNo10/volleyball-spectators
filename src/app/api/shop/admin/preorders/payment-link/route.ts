// import { NextRequest, NextResponse } from "next/server";
// import { randomBytes, createHash } from "node:crypto";
// import mongoose from "mongoose";
// import { connectDB } from "@/src/lib/mongodb";
// import Order from "@/src/models/shop/Order";
// import { canManageShop } from "@/src/lib/shop/adminRequest";

// export const runtime = "nodejs";

// export async function POST(req: NextRequest) {
//   if (!(await canManageShop(req))) {
//     return NextResponse.json(
//       { error: "Unauthorized" },
//       { status: 401 }
//     );
//   }

//   try {
//     const { orderId } = await req.json();

//     if (
//       typeof orderId !== "string" ||
//       !mongoose.isValidObjectId(orderId)
//     ) {
//       return NextResponse.json(
//         { error: "Захиалгын ID буруу" },
//         { status: 400 }
//       );
//     }

//     await connectDB();

//     const token = randomBytes(32).toString("hex");

//     const tokenHash = createHash("sha256")
//       .update(token)
//       .digest("hex");

//     const order = await Order.findOneAndUpdate(
//       {
//         _id: orderId,
//         orderType: "preorder",
//         depositStatus: "PAID",
//         balanceStatus: { $in: ["NOT_DUE", "PENDING"] },
//         preorderStatus: "ARRIVED",
//         paymentStatus: "PENDING",
//       },
//       {
//         $set: {
//           balancePaymentTokenHash: tokenHash,
//           balancePaymentTokenCreatedAt: new Date(),
//         },
//       },
//       { new: true }
//     );

//     if (!order) {
//       return NextResponse.json(
//         {
//           error:
//             "Бараа ирээгүй, урьдчилгаа төлөгдөөгүй эсвэл захиалга хаагдсан",
//         },
//         { status: 409 }
//       );
//     }

//     const url =
//       `${req.nextUrl.origin}/shop/preorder/balance?token=${token}`;

//     return NextResponse.json({
//       success: true,
//       url,
//     });
//   } catch (error) {
//     console.error("PREORDER PAYMENT LINK:", error);

//     return NextResponse.json(
//       { error: "Холбоос үүсгэж чадсангүй" },
//       { status: 500 }
//     );
//   }
// }

import { NextRequest, NextResponse } from "next/server";
import { randomBytes, createHash } from "node:crypto";
import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import Order from "@/src/models/shop/Order";
import { canManageShop } from "@/src/lib/shop/adminRequest";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!(await canManageShop(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { orderId } = await req.json();

    if (typeof orderId !== "string" || !mongoose.isValidObjectId(orderId)) {
      return NextResponse.json(
        { error: "Захиалгын ID буруу" },
        { status: 400 },
      );
    }

    await connectDB();

    const token = randomBytes(32).toString("hex");

    const tokenHash = createHash("sha256").update(token).digest("hex");

    const order = await Order.findOneAndUpdate(
      {
        _id: orderId,
        orderType: "preorder",
        depositStatus: "PAID",
        balanceStatus: { $in: ["NOT_DUE", "PENDING"] },
        preorderStatus: "ARRIVED",
        paymentStatus: "PENDING",

        // Өмнө нь холбоос үүсээгүй байх ёстой.
        balancePaymentTokenHash: { $in: [null, ""] },
      },
      {
        $set: {
          balancePaymentTokenHash: tokenHash,
          balancePaymentTokenCreatedAt: new Date(),
        },
      },
      { new: true },
    );

    if (!order) {
      const existing = await Order.findById(orderId).select(
        "+balancePaymentTokenHash",
      );

      if (
        existing?.orderType === "preorder" &&
        existing.balancePaymentTokenHash &&
        existing.depositStatus === "PAID" &&
        existing.preorderStatus === "ARRIVED" &&
        existing.paymentStatus === "PENDING"
      ) {
        return NextResponse.json(
          {
            error:
              "Энэ захиалгад төлбөрийн холбоос аль хэдийн үүссэн байна. Өмнөх холбоосоо ашиглана уу.",
            code: "LINK_ALREADY_EXISTS",
          },
          { status: 409 },
        );
      }

      return NextResponse.json(
        {
          error:
            "Бараа ирээгүй, урьдчилгаа төлөгдөөгүй эсвэл захиалга хаагдсан",
        },
        { status: 409 },
      );
    }

    const baseUrl = process.env.BASE_URL;

    if (!baseUrl) {
      throw new Error("BASE_URL is missing");
    }

    const url =
      `${baseUrl.replace(/\/+$/, "")}` +
      `/shop/preorder/balance?token=${token}`;

    return NextResponse.json(
      {
        success: true,
        url,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("PREORDER PAYMENT LINK:", error);

    return NextResponse.json(
      { error: "Холбоос үүсгэж чадсангүй" },
      { status: 500 },
    );
  }
}
