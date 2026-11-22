// // import { NextRequest, NextResponse } from "next/server";

// // import mongoose from "mongoose";

// // import { randomUUID } from "node:crypto";

// // import { connectDB } from "@/src/lib/mongodb";

// // import { getQpayToken } from "@/src/lib/qpay";

// // import Product from "@/src/models/shop/Product";

// // import Order from "@/src/models/shop/Order";
// // import { newGuestAccess, shopCustomerId } from "@/src/lib/shop/customerAuth";

// // export const runtime = "nodejs";

// // type QPayResponse = {
// //   invoice_id?: string;

// //   qr_text?: string;

// //   qr_image?: string;

// //   qPay_shortUrl?: string;

// //   urls?: {
// //     name?: string;

// //     description?: string;

// //     logo?: string;

// //     link?: string;
// //   }[];
// // };

// // export async function POST(req: NextRequest) {
// //   try {
// //     if (req.headers.get("origin") !== req.nextUrl.origin) {
// //       return NextResponse.json(
// //         { error: "Invalid origin" },

// //         { status: 403 },
// //       );
// //     }

// //     const body = await req.json();

// //     const {
// //       productId,

// //       variantId,

// //       playerName,

// //       quantity,

// //       customer,

// //       deliveryMethod,
// //     } = body ?? {};

// //     // ========================================

// //     // VALIDATE REQUEST

// //     // ========================================

// //     if (
// //       typeof productId !== "string" ||
// //       !mongoose.isValidObjectId(productId) ||
// //       (variantId != null &&
// //         (typeof variantId !== "string" ||
// //           !mongoose.isValidObjectId(variantId))) ||
// //       (playerName != null &&
// //         (typeof playerName !== "string" || playerName.length > 100)) ||
// //       !Number.isSafeInteger(quantity) ||
// //       quantity < 1 ||
// //       quantity > 100 ||
// //       !customer ||
// //       typeof customer.name !== "string" ||
// //       customer.name.trim().length < 2 ||
// //       customer.name.length > 100 ||
// //       typeof customer.phone !== "string" ||
// //       !/^[0-9+()\s-]{8,20}$/.test(customer.phone) ||
// //       (customer.note != null &&
// //         (typeof customer.note !== "string" || customer.note.length > 1000)) ||
// //       !["pickup", "delivery"].includes(deliveryMethod) ||
// //       (deliveryMethod === "delivery" &&
// //         (typeof customer.address !== "string" ||
// //           customer.address.trim().length < 5 ||
// //           customer.address.length > 500))
// //     ) {
// //       return NextResponse.json(
// //         { error: "Захиалгын мэдээлэл буруу" },

// //         { status: 400 },
// //       );
// //     }

// //     // ========================================

// //     // LOAD PRODUCT

// //     // ========================================

// //     await connectDB();

// //     const product = await Product.findOne({
// //       _id: productId,

// //       active: true,
// //     }).lean();

// //     if (!product || product.availability !== "preorder") {
// //       return NextResponse.json(
// //         { error: "Preorder бараа олдсонгүй" },

// //         { status: 409 },
// //       );
// //     }

// //     // ========================================

// //     // PLAYER NAME VALIDATION

// //     // ========================================

// //     const selectedPlayerName =
// //       typeof playerName === "string" ? playerName.trim() : "";

// //     if (product.hasPlayerNames === true) {
// //       const allowedNames: string[] = product.playerNames || [];

// //       const hasUnnamedVariant =
// //         product.variants?.some(
// //           (variant: { playerName?: string }) =>
// //             (variant.playerName || "") === "",
// //         ) === true;

// //       if (
// //         selectedPlayerName
// //           ? !allowedNames.includes(selectedPlayerName)
// //           : !hasUnnamedVariant
// //       ) {
// //         return NextResponse.json(
// //           { error: "Тоглогчийн нэрээ зөв сонгоно уу" },

// //           { status: 400 },
// //         );
// //       }
// //     } else if (selectedPlayerName) {
// //       return NextResponse.json(
// //         {
// //           error: "Энэ бараанд тоглогчийн нэр сонгох боломжгүй",
// //         },

// //         { status: 400 },
// //       );
// //     }

// //     // ========================================

// //     // VARIANT VALIDATION

// //     // ========================================

// //     const hasVariants =
// //       product.hasColors === true ||
// //       product.hasSizes === true ||
// //       product.hasPlayerNames === true;

// //     type ProductVariant = {
// //       _id: mongoose.Types.ObjectId;

// //       color?: string;

// //       size?: string;

// //       playerName?: string;

// //       price?: number | null;
// //     };

// //     let selectedVariant: ProductVariant | null = null;

// //     if (hasVariants) {
// //       if (!variantId) {
// //         return NextResponse.json(
// //           { error: "Өнгө, размераа сонгоно уу" },

// //           { status: 400 },
// //         );
// //       }

// //       selectedVariant =
// //         product.variants?.find(
// //           (variant: ProductVariant) => String(variant._id) === variantId,
// //         ) || null;

// //       if (!selectedVariant) {
// //         return NextResponse.json(
// //           { error: "Сонгосон хувилбар олдсонгүй" },

// //           { status: 409 },
// //         );
// //       }

// //       if ((selectedVariant.playerName || "") !== selectedPlayerName) {
// //         return NextResponse.json(
// //           { error: "Тоглогчийн нэр сонгосон хувилбартай таарахгүй байна" },

// //           { status: 409 },
// //         );
// //       }
// //     } else if (variantId) {
// //       return NextResponse.json(
// //         { error: "Энэ бараанд хувилбар байхгүй" },

// //         { status: 400 },
// //       );
// //     }

// //     // ========================================

// //     // PRICE

// //     // ========================================

// //     const discountedPrice =
// //       Number.isSafeInteger(product.salePrice) &&
// //       product.salePrice >= 0 &&
// //       product.salePrice < product.price
// //         ? product.salePrice
// //         : product.price;

// //     const price =
// //       selectedVariant?.price != null ? selectedVariant.price : discountedPrice;

// //     if (!Number.isSafeInteger(price) || price <= 0) {
// //       return NextResponse.json(
// //         { error: "Барааны үнэ буруу" },

// //         { status: 409 },
// //       );
// //     }

// //     // ========================================

// //     // TOTAL / DEPOSIT

// //     // ========================================

// //     const subtotal = price * quantity;

// //     if (
// //       !Number.isSafeInteger(subtotal) ||
// //       (deliveryMethod === "delivery" && subtotal < 50000)
// //     ) {
// //       return NextResponse.json(
// //         { error: "Хүргэлтийн доод дүн 50,000₮" },

// //         { status: 400 },
// //       );
// //     }

// //     const deliveryFee = deliveryMethod === "delivery" ? 10000 : 0;

// //     const total = subtotal + deliveryFee;

// //     const depositAmount = Math.ceil(total / 2);

// //     const remainingAmount = total - depositAmount;

// //     if (!Number.isSafeInteger(total) || !Number.isSafeInteger(depositAmount)) {
// //       return NextResponse.json(
// //         { error: "Нийт төлбөр буруу" },

// //         { status: 400 },
// //       );
// //     }

// //     // ========================================

// //     // CREATE ORDER

// //     // ========================================

// //     const baseUrl = process.env.BASE_URL;

// //     const invoiceCode = process.env.QPAY_INVOICE_CODE;

// //     if (!baseUrl || !invoiceCode) {
// //       throw new Error("QPay configuration missing");
// //     }

// //     const senderInvoiceNo = `PREORDER-DEPOSIT-${randomUUID()}`;

// //     const userId = await shopCustomerId(req);
// //     const guest = newGuestAccess();
// //     const order = await Order.create({
// //       userId,
// //       guestAccessTokenHash: guest.hash,

// //       orderType: "preorder",

// //       items: [
// //         {
// //           productId: product._id,

// //           variantId: selectedVariant?._id ?? null,

// //           color: selectedVariant?.color || "",

// //           size: selectedVariant?.size || "",

// //           // Сонгосон тоглогчийн нэр

// //           playerName: selectedPlayerName,

// //           name: product.name,

// //           image: product.images?.[0] || "",

// //           price,

// //           quantity,
// //         },
// //       ],

// //       customer: {
// //         name: customer.name.trim(),

// //         phone: customer.phone.trim(),

// //         address:
// //           deliveryMethod === "delivery"
// //             ? customer.address.trim()
// //             : "Өөрөө авах",

// //         note: typeof customer.note === "string" ? customer.note.trim() : "",
// //       },

// //       deliveryMethod,

// //       subtotal,

// //       deliveryFee,

// //       total,

// //       depositAmount,

// //       remainingAmount,

// //       depositStatus: "PENDING",

// //       balanceStatus: "NOT_DUE",

// //       preorderStatus: "ORDERED",

// //       paymentStatus: "PENDING",

// //       senderInvoiceNo,
// //     });

// //     // ========================================

// //     // QPAY DEPOSIT INVOICE

// //     // ========================================

// //     const callbackUrl =
// //       `${baseUrl.replace(/\/+$/, "")}` +
// //       `/api/shop/preorder/callback?sender=` +
// //       encodeURIComponent(senderInvoiceNo);

// //     try {
// //       const token = await getQpayToken();

// //       const response = await fetch(
// //         "https\://merchant.qpay.mn/v2/invoice",

// //         {
// //           method: "POST",

// //           headers: {
// //             Authorization: `Bearer ${token}`,

// //             "Content-Type": "application/json",
// //           },

// //           body: JSON.stringify({
// //             invoice_code: invoiceCode,

// //             sender_invoice_no: senderInvoiceNo,

// //             invoice_receiver_code: "terminal",

// //             invoice_description: `VolleyLive preorder 50% #${order._id}`,

// //             amount: depositAmount,

// //             callback_url: callbackUrl,
// //           }),
// //         },
// //       );

// //       const data = (await response.json()) as QPayResponse;

// //       if (!response.ok || !data.invoice_id) {
// //         await Order.updateOne(
// //           { _id: order._id },

// //           {
// //             $set: {
// //               paymentStatus: "CANCELLED",

// //               preorderStatus: "CANCELLED",
// //             },
// //           },
// //         );

// //         return NextResponse.json(
// //           { error: "QPay invoice үүсгэж чадсангүй" },

// //           { status: 502 },
// //         );
// //       }

// //       await Order.updateOne(
// //         { _id: order._id },

// //         {
// //           $set: {
// //             invoiceId: data.invoice_id,

// //             qrText: data.qr_text || "",

// //             qrImage: data.qr_image || "",

// //             qpayUrl: data.qPay_shortUrl || "",

// //             qpayUrls: data.urls || [],
// //           },
// //         },
// //       );

// //       return NextResponse.json({
// //         orderId: String(order._id),
// //         guestToken: guest.token,

// //         invoiceId: data.invoice_id,

// //         qrText: data.qr_text || "",

// //         qrImage: data.qr_image || "",

// //         url: data.qPay_shortUrl || "",

// //         urls: data.urls || [],

// //         subtotal,

// //         deliveryFee,

// //         total,

// //         depositAmount,

// //         remainingAmount,

// //         status: "PENDING",
// //       });
// //     } catch (error) {
// //       // QPay invoice үүссэн эсэх нь тодорхойгүй үед

// //       // захиалгыг шууд цуцлахгүй.

// //       console.error(
// //         "PREORDER QPAY CREATE; CHECK ORDER:",

// //         String(order._id),

// //         error,
// //       );

// //       return NextResponse.json(
// //         {
// //           error:
// //             "QPay хариу тодорхойгүй. Дахин төлөхөөс өмнө захиалгаа шалгана уу.",
// //         },

// //         { status: 502 },
// //       );
// //     }
// //   } catch (error) {
// //     console.error("PREORDER CREATE:", error);

// //     return NextResponse.json(
// //       {
// //         error: "Preorder захиалга үүсгэхэд алдаа гарлаа",
// //       },

// //       { status: 500 },
// //     );
// //   }
// // }

// import { NextRequest, NextResponse } from "next/server";
// import mongoose from "mongoose";
// import { randomUUID } from "node:crypto";
// import { connectDB } from "@/src/lib/mongodb";
// import { getQpayToken } from "@/src/lib/qpay";
// import Product from "@/src/models/shop/Product";
// import Order from "@/src/models/shop/Order";
// import { newGuestAccess, shopCustomerId } from "@/src/lib/shop/customerAuth";

// export const runtime = "nodejs";

// type QPayResponse = {
//   invoice_id?: string;
//   qr_text?: string;
//   qr_image?: string;
//   qPay_shortUrl?: string;
//   urls?: {
//     name?: string;
//     description?: string;
//     logo?: string;
//     link?: string;
//   }[];
// };

// type ProductVariant = {
//   _id: mongoose.Types.ObjectId;
//   color?: string;
//   size?: string;
//   playerName?: string;
//   price?: number | null;
// };

// export async function POST(req: NextRequest) {
//   try {
//     if (req.headers.get("origin") !== req.nextUrl.origin) {
//       return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
//     }

//     const body = await req.json();

//     const {
//       productId,
//       variantId,
//       playerName,
//       quantity,
//       customer,
//       deliveryMethod,
//     } = body ?? {};

//     // REQUEST VALIDATION
//     if (
//       typeof productId !== "string" ||
//       !mongoose.isValidObjectId(productId) ||
//       (variantId != null &&
//         (typeof variantId !== "string" ||
//           !mongoose.isValidObjectId(variantId))) ||
//       (playerName != null &&
//         (typeof playerName !== "string" || playerName.length > 100)) ||
//       !Number.isSafeInteger(quantity) ||
//       quantity < 1 ||
//       quantity > 100 ||
//       !customer ||
//       typeof customer.name !== "string" ||
//       customer.name.trim().length < 2 ||
//       customer.name.length > 100 ||
//       typeof customer.phone !== "string" ||
//       !/^[0-9+()\s-]{8,20}$/.test(customer.phone) ||
//       (customer.note != null &&
//         (typeof customer.note !== "string" || customer.note.length > 1000)) ||
//       !["pickup", "delivery"].includes(deliveryMethod) ||
//       (deliveryMethod === "delivery" &&
//         (typeof customer.address !== "string" ||
//           customer.address.trim().length < 5 ||
//           customer.address.length > 500))
//     ) {
//       return NextResponse.json(
//         { error: "Захиалгын мэдээлэл буруу" },
//         { status: 400 },
//       );
//     }

//     await connectDB();

//     // PRODUCT
//     const product = await Product.findOne({
//       _id: productId,
//       active: true,
//     }).lean();

//     if (!product || product.availability !== "preorder") {
//       return NextResponse.json(
//         { error: "Preorder бараа олдсонгүй" },
//         { status: 409 },
//       );
//     }

//     // PLAYER NAME
//     const selectedPlayerName =
//       typeof playerName === "string" ? playerName.trim() : "";

//     if (product.hasPlayerNames === true) {
//       const allowedNames: string[] = product.playerNames || [];

//       const hasUnnamedVariant =
//         product.variants?.some(
//           (variant: { playerName?: string }) =>
//             (variant.playerName || "") === "",
//         ) === true;

//       if (
//         selectedPlayerName
//           ? !allowedNames.includes(selectedPlayerName)
//           : !hasUnnamedVariant
//       ) {
//         return NextResponse.json(
//           { error: "Тоглогчийн нэрээ зөв сонгоно уу" },
//           { status: 400 },
//         );
//       }
//     } else if (selectedPlayerName) {
//       return NextResponse.json(
//         {
//           error: "Энэ бараанд тоглогчийн нэр сонгох боломжгүй",
//         },
//         { status: 400 },
//       );
//     }

//     // VARIANT
//     const hasVariants =
//       product.hasColors === true ||
//       product.hasSizes === true ||
//       product.hasPlayerNames === true;

//     let selectedVariant: ProductVariant | null = null;

//     if (hasVariants) {
//       if (!variantId) {
//         return NextResponse.json(
//           { error: "Өнгө, размераа сонгоно уу" },
//           { status: 400 },
//         );
//       }

//       selectedVariant =
//         product.variants?.find(
//           (variant: ProductVariant) => String(variant._id) === variantId,
//         ) || null;

//       if (!selectedVariant) {
//         return NextResponse.json(
//           { error: "Сонгосон хувилбар олдсонгүй" },
//           { status: 409 },
//         );
//       }

//       if ((selectedVariant.playerName || "") !== selectedPlayerName) {
//         return NextResponse.json(
//           {
//             error: "Тоглогчийн нэр сонгосон хувилбартай таарахгүй байна",
//           },
//           { status: 409 },
//         );
//       }
//     } else if (variantId) {
//       return NextResponse.json(
//         { error: "Энэ бараанд хувилбар байхгүй" },
//         { status: 400 },
//       );
//     }

//     // PRICE
//     const discountedPrice =
//       Number.isSafeInteger(product.salePrice) &&
//       product.salePrice >= 0 &&
//       product.salePrice < product.price
//         ? product.salePrice
//         : product.price;

//     const price =
//       selectedVariant?.price != null ? selectedVariant.price : discountedPrice;

//     if (!Number.isSafeInteger(price) || price <= 0) {
//       return NextResponse.json({ error: "Барааны үнэ буруу" }, { status: 409 });
//     }

//     // TOTAL / DEPOSIT
//     const subtotal = price * quantity;

//     if (!Number.isSafeInteger(subtotal)) {
//       return NextResponse.json({ error: "Нийт төлбөр буруу" }, { status: 400 });
//     }

//     if (deliveryMethod === "delivery" && subtotal < 50000) {
//       return NextResponse.json(
//         { error: "Хүргэлтийн доод дүн 50,000₮" },
//         { status: 400 },
//       );
//     }

//     const deliveryFee = deliveryMethod === "delivery" ? 10000 : 0;

//     const total = subtotal + deliveryFee;
//     const depositAmount = Math.ceil(total / 2);
//     const remainingAmount = total - depositAmount;

//     if (
//       !Number.isSafeInteger(total) ||
//       !Number.isSafeInteger(depositAmount) ||
//       !Number.isSafeInteger(remainingAmount) ||
//       depositAmount <= 0 ||
//       remainingAmount <= 0
//     ) {
//       return NextResponse.json({ error: "Нийт төлбөр буруу" }, { status: 400 });
//     }

//     // CONFIG
//     const baseUrl = process.env.BASE_URL;
//     const invoiceCode = process.env.QPAY_INVOICE_CODE;

//     if (!baseUrl || !invoiceCode) {
//       throw new Error("QPAY_CONFIG_MISSING");
//     }

//     const senderInvoiceNo = `PREORDER-DEPOSIT-${randomUUID()}`;

//     const userId = await shopCustomerId(req);
//     const guest = newGuestAccess();

//     // CREATE ORDER
//     const order = await Order.create({
//       userId,
//       guestAccessTokenHash: guest.hash,

//       orderType: "preorder",

//       items: [
//         {
//           productId: product._id,
//           variantId: selectedVariant?._id ?? null,
//           color: selectedVariant?.color || "",
//           size: selectedVariant?.size || "",
//           playerName: selectedPlayerName,
//           name: product.name,
//           image: product.images?.[0] || "",
//           price,
//           quantity,
//         },
//       ],

//       customer: {
//         name: customer.name.trim(),
//         phone: customer.phone.trim(),
//         address:
//           deliveryMethod === "delivery"
//             ? customer.address.trim()
//             : "Өөрөө авах",
//         note: typeof customer.note === "string" ? customer.note.trim() : "",
//       },

//       deliveryMethod,
//       subtotal,
//       deliveryFee,
//       total,
//       depositAmount,
//       remainingAmount,

//       depositStatus: "PENDING",
//       balanceStatus: "NOT_DUE",
//       preorderStatus: "ORDERED",
//       paymentStatus: "PENDING",

//       senderInvoiceNo,
//     });

//     const callbackUrl =
//       `${baseUrl.replace(/\/+$/, "")}` +
//       "/api/shop/preorder/callback" +
//       `?sender=${encodeURIComponent(senderInvoiceNo)}`;

//     // QPAY INVOICE
//     try {
//       const token = await getQpayToken();

//       const response = await fetch("https://merchant.qpay.mn/v2/invoice", {
//         method: "POST",
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           invoice_code: invoiceCode,
//           sender_invoice_no: senderInvoiceNo,
//           invoice_receiver_code: "terminal",
//           invoice_description: `VolleyLive preorder 50% #${order._id}`,
//           amount: depositAmount,
//           callback_url: callbackUrl,
//         }),
//         cache: "no-store",
//       });


// if (!response.ok) {
//   const errorBody = await response.text();

//   console.error("PREORDER QPAY HTTP ERROR:", {
//     orderId: String(order._id),
//     status: response.status,
//     qpayError: errorBody,
//   });

//   return NextResponse.json(
//     {
//       error: "QPay invoice үүсгэхэд алдаа гарлаа",
//       orderId: String(order._id),
//     },
//     { status: 502 }
//   );
// }

// const data = (await response.json()) as QPayResponse;



//       if (!data.invoice_id) {
//         throw new Error("QPAY_INVOICE_ID_MISSING");
//       }

//       // INVOICE SAVE
//       const saved = await Order.updateOne(
//         {
//           _id: order._id,
//           orderType: "preorder",
//           senderInvoiceNo,
//           paymentStatus: "PENDING",
//           invoiceId: { $in: [null, ""] },
//         },
//         {
//           $set: {
//             invoiceId: data.invoice_id,
//             qrText: data.qr_text || "",
//             qrImage: data.qr_image || "",
//             qpayUrl: data.qPay_shortUrl || "",
//             qpayUrls: data.urls || [],
//           },
//         },
//       );

//       if (saved.modifiedCount !== 1) {
//         throw new Error("PREORDER_INVOICE_SAVE_FAILED");
//       }

//       return NextResponse.json(
//         {
//           orderId: String(order._id),
//           guestToken: guest.token,
//           invoiceId: data.invoice_id,
//           qrText: data.qr_text || "",
//           qrImage: data.qr_image || "",
//           url: data.qPay_shortUrl || "",
//           urls: data.urls || [],
//           subtotal,
//           deliveryFee,
//           total,
//           depositAmount,
//           remainingAmount,
//           status: "PENDING",
//         },
//         {
//           headers: {
//             "Cache-Control": "no-store",
//           },
//         },
//       );
//     } catch (error) {
//       // Invoice үүссэн эсэх тодорхойгүй үед
//       // захиалгыг автоматаар цуцлахгүй.
//       console.error("PREORDER QPAY CREATE:", String(order._id), error);

//       return NextResponse.json(
//         {
//           error:
//             "QPay-ийн хариу тодорхойгүй байна. Дахин захиалахаас өмнө админтай холбогдоно уу.",
//           orderId: String(order._id),
//         },
//         { status: 502 },
//       );
//     }
//   } catch (error) {
//     console.error("PREORDER CREATE:", error);

//     return NextResponse.json(
//       {
//         error: "Preorder захиалга үүсгэхэд алдаа гарлаа",
//       },
//       { status: 500 },
//     );
//   }
// }





import { NextRequest, NextResponse } from "next/server";

import mongoose from "mongoose";

import { randomUUID } from "node:crypto";

import { connectDB } from "@/src/lib/mongodb";

import { getQpayToken } from "@/src/lib/qpay";

import Product from "@/src/models/shop/Product";

import Order from "@/src/models/shop/Order";

import { newGuestAccess, shopCustomerId } from "@/src/lib/shop/customerAuth";

export const runtime = "nodejs";

type QPayResponse = {

  invoice_id?: string;

  qr_text?: string;

  qr_image?: string;

  qPay_shortUrl?: string;

  urls?: {

    name?: string;

    description?: string;

    logo?: string;

    link?: string;

  }[];

};

type ProductVariant = {

  _id: mongoose.Types.ObjectId;

  color?: string;

  size?: string;

  playerName?: string;

  price?: number | null;

};

export async function POST(req: NextRequest) {

  try {

    if (req.headers.get("origin") !== req.nextUrl.origin) {

      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });

    }

    const body = await req.json();

    const {

      productId,

      variantId,

      playerName,

      quantity,

      customer,

      deliveryMethod,

    } = body ?? {};

    // REQUEST VALIDATION

    if (

      typeof productId !== "string" ||

      !mongoose.isValidObjectId(productId) ||

      (variantId != null &&

        (typeof variantId !== "string" ||

          !mongoose.isValidObjectId(variantId))) ||

      (playerName != null &&

        (typeof playerName !== "string" || playerName.length > 100)) ||

      !Number.isSafeInteger(quantity) ||

      quantity < 1 ||

      quantity > 100 ||

      !customer ||

      typeof customer.name !== "string" ||

      customer.name.trim().length < 2 ||

      customer.name.length > 100 ||

      typeof customer.phone !== "string" ||

      !/^[0-9+()\s-]{8,20}$/.test(customer.phone) ||

      (customer.note != null &&

        (typeof customer.note !== "string" || customer.note.length > 1000)) ||

      !["pickup", "delivery"].includes(deliveryMethod) ||

      (deliveryMethod === "delivery" &&

        (typeof customer.address !== "string" ||

          customer.address.trim().length < 5 ||

          customer.address.length > 500))

    ) {

      return NextResponse.json(

        { error: "Захиалгын мэдээлэл буруу" },

        { status: 400 },

      );

    }

    await connectDB();

    // PRODUCT

    const product = await Product.findOne({

      _id: productId,

      active: true,

    }).lean();

    if (!product || product.availability !== "preorder") {

      return NextResponse.json(

        { error: "Preorder бараа олдсонгүй" },

        { status: 409 },

      );

    }

    // PLAYER NAME

    const selectedPlayerName =

      typeof playerName === "string" ? playerName.trim() : "";

    if (product.hasPlayerNames === true) {

      const allowedNames: string[] = product.playerNames || [];

      const hasUnnamedVariant =

        product.variants?.some(

          (variant: { playerName?: string }) =>

            (variant.playerName || "") === "",

        ) === true;

      if (

        selectedPlayerName

          ? !allowedNames.includes(selectedPlayerName)

          : !hasUnnamedVariant

      ) {

        return NextResponse.json(

          { error: "Тоглогчийн нэрээ зөв сонгоно уу" },

          { status: 400 },

        );

      }

    } else if (selectedPlayerName) {

      return NextResponse.json(

        {

          error: "Энэ бараанд тоглогчийн нэр сонгох боломжгүй",

        },

        { status: 400 },

      );

    }

    // VARIANT

    const hasVariants =

      product.hasColors === true ||

      product.hasSizes === true ||

      product.hasPlayerNames === true;

    let selectedVariant: ProductVariant | null = null;

    if (hasVariants) {

      if (!variantId) {

        return NextResponse.json(

          { error: "Өнгө, размераа сонгоно уу" },

          { status: 400 },

        );

      }

      selectedVariant =

        product.variants?.find(

          (variant: ProductVariant) => String(variant._id) === variantId,

        ) || null;

      if (!selectedVariant) {

        return NextResponse.json(

          { error: "Сонгосон хувилбар олдсонгүй" },

          { status: 409 },

        );

      }

      if ((selectedVariant.playerName || "") !== selectedPlayerName) {

        return NextResponse.json(

          {

            error: "Тоглогчийн нэр сонгосон хувилбартай таарахгүй байна",

          },

          { status: 409 },

        );

      }

    } else if (variantId) {

      return NextResponse.json(

        { error: "Энэ бараанд хувилбар байхгүй" },

        { status: 400 },

      );

    }

    // PRICE

    const discountedPrice =

      Number.isSafeInteger(product.salePrice) &&

      product.salePrice >= 0 &&

      product.salePrice < product.price

        ? product.salePrice

        : product.price;

    const price =

      selectedVariant?.price != null ? selectedVariant.price : discountedPrice;

    if (!Number.isSafeInteger(price) || price <= 0) {

      return NextResponse.json({ error: "Барааны үнэ буруу" }, { status: 409 });

    }

    // TOTAL / DEPOSIT

    const subtotal = price * quantity;

    if (!Number.isSafeInteger(subtotal)) {

      return NextResponse.json({ error: "Нийт төлбөр буруу" }, { status: 400 });

    }

    if (deliveryMethod === "delivery" && subtotal < 50000) {

      return NextResponse.json(

        { error: "Хүргэлтийн доод дүн 50,000₮" },

        { status: 400 },

      );

    }

    const deliveryFee = deliveryMethod === "delivery" ? 10000 : 0;

    const total = subtotal + deliveryFee;

    const depositAmount = Math.ceil(total / 2);

    const remainingAmount = total - depositAmount;

    if (

      !Number.isSafeInteger(total) ||

      !Number.isSafeInteger(depositAmount) ||

      !Number.isSafeInteger(remainingAmount) ||

      depositAmount <= 0 ||

      remainingAmount <= 0

    ) {

      return NextResponse.json({ error: "Нийт төлбөр буруу" }, { status: 400 });

    }

    // CONFIG

    const baseUrl = process.env.BASE_URL;

    const invoiceCode = process.env.QPAY_INVOICE_CODE;

    if (!baseUrl || !invoiceCode) {

      throw new Error("QPAY_CONFIG_MISSING");

    }

    const senderInvoiceNo = `PREORDER-DEPOSIT-${randomUUID().replace(/-/g, "").slice(0, 24)}`;

    const userId = await shopCustomerId(req);

    const guest = newGuestAccess();

    // CREATE ORDER

    const order = await Order.create({

      userId,

      guestAccessTokenHash: guest.hash,

      orderType: "preorder",

      items: [

        {

          productId: product._id,

          variantId: selectedVariant?._id ?? null,

          color: selectedVariant?.color || "",

          size: selectedVariant?.size || "",

          playerName: selectedPlayerName,

          name: product.name,

          image: product.images?.[0] || "",

          price,

          quantity,

        },

      ],

      customer: {

        name: customer.name.trim(),

        phone: customer.phone.trim(),

        address:

          deliveryMethod === "delivery"

            ? customer.address.trim()

            : "Өөрөө авах",

        note: typeof customer.note === "string" ? customer.note.trim() : "",

      },

      deliveryMethod,

      subtotal,

      deliveryFee,

      total,

      depositAmount,

      remainingAmount,

      depositStatus: "PENDING",

      balanceStatus: "NOT_DUE",

      preorderStatus: "ORDERED",

      paymentStatus: "PENDING",

      senderInvoiceNo,

    });

    const callbackUrl =

      `${baseUrl.replace(/\/+$/, "")}` +

      "/api/shop/preorder/callback" +

      `?sender=${encodeURIComponent(senderInvoiceNo)}`;

    // QPAY INVOICE

    try {

      const token = await getQpayToken();

      const response = await fetch("https://merchant.qpay.mn/v2/invoice", {

        method: "POST",

        headers: {

          Authorization: `Bearer ${token}`,

          "Content-Type": "application/json",

        },

        body: JSON.stringify({

          invoice_code: invoiceCode,

          sender_invoice_no: senderInvoiceNo,

          invoice_receiver_code: "terminal",

          invoice_description: `VolleyLive preorder 50% #${order._id}`,

          amount: depositAmount,

          callback_url: callbackUrl,

        }),

        cache: "no-store",

      });

if (!response.ok) {

  const errorBody = await response.text();

  console.error("PREORDER QPAY HTTP ERROR:", {

    orderId: String(order._id),

    status: response.status,

    qpayError: errorBody,

  });

  return NextResponse.json(

    {

      error: "QPay invoice үүсгэхэд алдаа гарлаа",

      orderId: String(order._id),

    },

    { status: 502 }

  );

}

const data = (await response.json()) as QPayResponse;

      if (!data.invoice_id) {

        throw new Error("QPAY_INVOICE_ID_MISSING");

      }

      // INVOICE SAVE

      const saved = await Order.updateOne(

        {

          _id: order._id,

          orderType: "preorder",

          senderInvoiceNo,

          paymentStatus: "PENDING",

          invoiceId: { $in: [null, ""] },

        },

        {

          $set: {

            invoiceId: data.invoice_id,

            qrText: data.qr_text || "",

            qrImage: data.qr_image || "",

            qpayUrl: data.qPay_shortUrl || "",

            qpayUrls: data.urls || [],

          },

        },

      );

      if (saved.modifiedCount !== 1) {

        throw new Error("PREORDER_INVOICE_SAVE_FAILED");

      }

      return NextResponse.json(

        {

          orderId: String(order._id),

          guestToken: guest.token,

          invoiceId: data.invoice_id,

          qrText: data.qr_text || "",

          qrImage: data.qr_image || "",

          url: data.qPay_shortUrl || "",

          urls: data.urls || [],

          subtotal,

          deliveryFee,

          total,

          depositAmount,

          remainingAmount,

          status: "PENDING",

        },

        {

          headers: {

            "Cache-Control": "no-store",

          },

        },

      );

    } catch (error) {

      // Invoice үүссэн эсэх тодорхойгүй үед

      // захиалгыг автоматаар цуцлахгүй.

      console.error("PREORDER QPAY CREATE:", String(order._id), error);

      return NextResponse.json(

        {

          error:

            "QPay-ийн хариу тодорхойгүй байна. Дахин захиалахаас өмнө админтай холбогдоно уу.",

          orderId: String(order._id),

        },

        { status: 502 },

      );

    }

  } catch (error) {

    console.error("PREORDER CREATE:", error);

    return NextResponse.json(

      {

        error: "Preorder захиалга үүсгэхэд алдаа гарлаа",

      },

      { status: 500 },

    );

  }

}
