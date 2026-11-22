// import { NextRequest, NextResponse } from "next/server";

// import mongoose from "mongoose";

// import { randomUUID } from "node:crypto";

// import { connectDB } from "@/src/lib/mongodb";

// import { getQpayToken } from "@/src/lib/qpay";

// import Product from "@/src/models/shop/Product";

// import Order from "@/src/models/shop/Order";

// export const runtime = "nodejs";

// const MIN_DELIVERY_SUBTOTAL = 50000;

// const DELIVERY_FEE = 10000;

// type CartInput = {
//   productId: string;

//   variantId?: string;

//   playerName?: string;

//   quantity: number;
// };

// type DeliveryMethod = "pickup" | "delivery";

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

// export async function POST(req: NextRequest) {
//   let createdOrderId: mongoose.Types.ObjectId | null = null;

//   try {
//     const origin = req.headers.get("origin");

//     if (origin !== req.nextUrl.origin) {
//       return NextResponse.json(
//         { error: "Invalid origin" },

//         { status: 403 },
//       );
//     }

//     const body = await req.json();

//     const customer = body?.customer;

//     const items: CartInput[] = body?.items;

//     const deliveryMethod: DeliveryMethod = body?.deliveryMethod;

//     if (
//       !customer ||
//       typeof customer.name !== "string" ||
//       customer.name.trim().length < 2 ||
//       customer.name.length > 100 ||
//       typeof customer.phone !== "string" ||
//       !/^[0-9+()\s-]{8,20}$/.test(customer.phone) ||
//       (customer.note !== undefined &&
//         (typeof customer.note !== "string" || customer.note.length > 1000)) ||
//       !["pickup", "delivery"].includes(deliveryMethod) ||
//       !Array.isArray(items) ||
//       items.length === 0 ||
//       items.length > 30
//     ) {
//       return NextResponse.json(
//         { error: "Захиалгын мэдээлэл буруу" },

//         { status: 400 },
//       );
//     }

//     if (
//       deliveryMethod === "delivery" &&
//       (typeof customer.address !== "string" ||
//         customer.address.trim().length < 5 ||
//         customer.address.length > 500)
//     ) {
//       return NextResponse.json(
//         { error: "Хүргэлтийн хаягаа оруулна уу" },

//         { status: 400 },
//       );
//     }

//     // Нэр тус бүр тусдаа мөр.

//     // Гэхдээ нэг variant-ийн үлдэгдлийг хамтад нь шалгана.

//     const seen = new Set<string>();

//     const requestedByProduct = new Map<string, number>();

//     const requestedByVariant = new Map<string, number>();

//     for (const item of items) {
//       if (
//         !item ||
//         typeof item.productId !== "string" ||
//         !mongoose.isValidObjectId(item.productId) ||
//         (item.variantId !== undefined &&
//           (typeof item.variantId !== "string" ||
//             !mongoose.isValidObjectId(item.variantId))) ||
//         (item.playerName !== undefined &&
//           (typeof item.playerName !== "string" ||
//             item.playerName.length > 100)) ||
//         !Number.isSafeInteger(item.quantity) ||
//         item.quantity < 1 ||
//         item.quantity > 100
//       ) {
//         return NextResponse.json(
//           { error: "Сагсны мэдээлэл буруу" },

//           { status: 400 },
//         );
//       }

//       const playerName = item.playerName?.trim() || "";

//       const key = JSON.stringify([
//         item.productId,

//         item.variantId || "",

//         playerName,
//       ]);

//       if (seen.has(key)) {
//         return NextResponse.json(
//           { error: "Сагсанд давхардсан бараа байна" },

//           { status: 400 },
//         );
//       }

//       seen.add(key);

//       requestedByProduct.set(
//         item.productId,

//         (requestedByProduct.get(item.productId) || 0) + item.quantity,
//       );

//       if (item.variantId) {
//         const variantKey = JSON.stringify([item.productId, item.variantId]);

//         requestedByVariant.set(
//           variantKey,

//           (requestedByVariant.get(variantKey) || 0) + item.quantity,
//         );
//       }
//     }

//     await connectDB();

//     const products = await Product.find({
//       _id: { $in: [...requestedByProduct.keys()] },

//       active: true,
//     }).lean();

//     const productMap = new Map(
//       products.map((product) => [String(product._id), product]),
//     );

//     const orderItems = [];

//     for (const item of items) {
//       const product = productMap.get(item.productId);

//       if (!product) {
//         return NextResponse.json(
//           { error: "Бараа олдсонгүй" },

//           { status: 409 },
//         );
//       }

//       if (product.availability === "preorder") {
//         return NextResponse.json(
//           {
//             error: `${product.name} нь захиалгаар авах бараа байна`,
//           },

//           { status: 409 },
//         );
//       }

//       // ====================================

//       // PLAYER NAME VALIDATION

//       // ====================================

//       const playerName = item.playerName?.trim() || "";

//       const hasPlayerNames = product.hasPlayerNames === true;

//       if (hasPlayerNames) {
//         const allowedNames: string[] = product.playerNames || [];

//         if (playerName && !allowedNames.includes(playerName)) {
//           return NextResponse.json(
//             {
//               error: `${product.name}: тоглогчийн нэрээ зөв сонгоно уу`,
//             },

//             { status: 400 },
//           );
//         }
//       } else if (playerName) {
//         return NextResponse.json(
//           {
//             error: `${product.name} бараанд тоглогчийн нэр сонгох боломжгүй`,
//           },

//           { status: 400 },
//         );
//       }

//       // ====================================

//       // VARIANT / PRICE

//       // ====================================

//       const hasVariants =
//         product.hasColors === true ||
//         product.hasSizes === true ||
//         product.hasPlayerNames === true;

//       const discountedPrice =
//         typeof product.salePrice === "number" &&
//         Number.isSafeInteger(product.salePrice) &&
//         product.salePrice >= 0 &&
//         product.salePrice < product.price
//           ? product.salePrice
//           : product.price;

//       let price = discountedPrice;

//       let stock = product.stock;

//       let variantId: mongoose.Types.ObjectId | null = null;

//       let color = "";

//       let size = "";

//       if (hasVariants) {
//         if (!item.variantId) {
//           return NextResponse.json(
//             { error: "Өнгө, размер, тоглогчийн нэрийн сонголт дутуу байна" },

//             { status: 400 },
//           );
//         }

//         const variant = product.variants?.find(
//           (value: {
//             _id: mongoose.Types.ObjectId;

//             color: string;

//             size: string;

//             stock: number;

//             price: number | null;

//             playerName?: string;
//           }) => String(value._id) === item.variantId,
//         );

//         if (!variant) {
//           return NextResponse.json(
//             { error: "Сонгосон хувилбар олдсонгүй" },

//             { status: 409 },
//           );
//         }

//         if ((variant.playerName || "") !== playerName) {
//           return NextResponse.json(
//             { error: "Сонгосон тоглогчийн нэр хувилбартай таарахгүй байна" },

//             { status: 409 },
//           );
//         }

//         variantId = new mongoose.Types.ObjectId(item.variantId);

//         color = variant.color || "";

//         size = variant.size || "";

//         stock = variant.stock;

//         price =
//           variant.price !== null && variant.price !== undefined
//             ? variant.price
//             : discountedPrice;
//       } else if (item.variantId) {
//         return NextResponse.json(
//           { error: "Бараанд хувилбар байхгүй" },

//           { status: 400 },
//         );
//       }

//       const variantKey = JSON.stringify([item.productId, item.variantId || ""]);

//       const requestedVariantQuantity = hasVariants
//         ? requestedByVariant.get(variantKey) || 0
//         : item.quantity;

//       if (
//         !Number.isSafeInteger(price) ||
//         price < 0 ||
//         !Number.isSafeInteger(stock) ||
//         stock < requestedVariantQuantity ||
//         !Number.isSafeInteger(product.stock) ||
//         product.stock < (requestedByProduct.get(item.productId) || 0)
//       ) {
//         return NextResponse.json(
//           {
//             error: "Барааны үнэ эсвэл үлдэгдэл буруу байна",
//           },

//           { status: 409 },
//         );
//       }

//       orderItems.push({
//         productId: product._id,

//         variantId,

//         color,

//         size,

//         playerName,

//         name: product.name,

//         image: product.images?.[0] || "",

//         price,

//         quantity: item.quantity,
//       });
//     }

//     // ====================================

//     // TOTALS

//     // ====================================

//     const subtotal = orderItems.reduce(
//       (sum, item) => sum + item.price * item.quantity,

//       0,
//     );

//     if (!Number.isSafeInteger(subtotal) || subtotal <= 0) {
//       return NextResponse.json(
//         { error: "Нийт дүн буруу" },

//         { status: 400 },
//       );
//     }

//     if (deliveryMethod === "delivery" && subtotal < MIN_DELIVERY_SUBTOTAL) {
//       return NextResponse.json(
//         {
//           error:
//             "Хүргэлтээр авахын тулд барааны дүн 50,000₮-өөс багагүй байх ёстой",
//         },

//         { status: 400 },
//       );
//     }

//     const deliveryFee = deliveryMethod === "delivery" ? DELIVERY_FEE : 0;

//     const total = subtotal + deliveryFee;

//     if (!Number.isSafeInteger(total)) {
//       return NextResponse.json(
//         { error: "Нийт төлбөрийн дүн буруу" },

//         { status: 400 },
//       );
//     }

//     // ====================================

//     // QPAY

//     // ====================================

//     const baseUrl = process.env.BASE_URL;

//     const invoiceCode = process.env.QPAY_INVOICE_CODE;

//     if (!baseUrl || !invoiceCode) {
//       throw new Error("QPay configuration missing");
//     }

//     const senderInvoiceNo = `SHOP-${randomUUID()}`;

//     const order = await Order.create({
//       items: orderItems,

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

//       senderInvoiceNo,

//       paymentStatus: "PENDING",
//     });

//     createdOrderId = order._id;

//     const callbackUrl =
//       `${baseUrl.replace(/\/$/, "")}/api/shop/payment/callback` +
//       `?sender=${encodeURIComponent(senderInvoiceNo)}`;

//     const token = await getQpayToken();

//     const qpayRes = await fetch(
//       "https://merchant.qpay.mn/v2/invoice",

//       {
//         method: "POST",

//         headers: {
//           Authorization: `Bearer ${token}`,

//           "Content-Type": "application/json",
//         },

//         body: JSON.stringify({
//           invoice_code: invoiceCode,

//           sender_invoice_no: senderInvoiceNo,

//           invoice_receiver_code: "terminal",

//           invoice_description: `VolleyLive Shop #${order._id}`,

//           amount: total,

//           callback_url: callbackUrl,
//         }),
//       },
//     );

//     const data = (await qpayRes.json()) as QPayResponse;

//     if (!qpayRes.ok || !data.invoice_id) {
//       await Order.updateOne(
//         { _id: order._id },

//         {
//           $set: {
//             paymentStatus: "CANCELLED",
//           },
//         },
//       );

//       return NextResponse.json(
//         { error: "QPay invoice үүсгэж чадсангүй" },

//         { status: 502 },
//       );
//     }

//     await Order.updateOne(
//       { _id: order._id },

//       {
//         $set: {
//           invoiceId: data.invoice_id,

//           qrText: data.qr_text || "",

//           qrImage: data.qr_image || "",

//           qpayUrl: data.qPay_shortUrl || "",

//           qpayUrls: data.urls || [],
//         },
//       },
//     );

//     return NextResponse.json({
//       orderId: String(order._id),

//       invoiceId: data.invoice_id,

//       qrText: data.qr_text || "",

//       qrImage: data.qr_image || "",

//       url: data.qPay_shortUrl || "",

//       urls: data.urls || [],

//       subtotal,

//       deliveryFee,

//       deliveryMethod,

//       amount: total,

//       status: "PENDING",
//     });
//   } catch (error) {
//     console.error("SHOP CREATE PAYMENT:", error);

//     if (createdOrderId) {
//       console.error(
//         "CHECK ORDER BEFORE RETRY:",

//         String(createdOrderId),
//       );
//     }

//     return NextResponse.json(
//       {
//         error:
//           "Захиалга үүсгэхэд алдаа гарлаа. Давтан төлөхөөс өмнө захиалгаа шалгана уу.",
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

const MIN_DELIVERY_SUBTOTAL = 50000;

const DELIVERY_FEE = 10000;

type CartInput = {
  productId: string;

  variantId?: string;

  playerName?: string;

  quantity: number;
};

type DeliveryMethod = "pickup" | "delivery";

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

export async function POST(req: NextRequest) {
  let createdOrderId: mongoose.Types.ObjectId | null = null;

  try {
    const origin = req.headers.get("origin");

    if (origin !== req.nextUrl.origin) {
      return NextResponse.json(
        { error: "Invalid origin" },

        { status: 403 },
      );
    }

    const body = await req.json();

    const customer = body?.customer;

    const items: CartInput[] = body?.items;

    const deliveryMethod: DeliveryMethod = body?.deliveryMethod;

    if (
      !customer ||
      typeof customer.name !== "string" ||
      customer.name.trim().length < 2 ||
      customer.name.length > 100 ||
      typeof customer.phone !== "string" ||
      !/^[0-9+()\s-]{8,20}$/.test(customer.phone) ||
      (customer.note !== undefined &&
        (typeof customer.note !== "string" || customer.note.length > 1000)) ||
      !["pickup", "delivery"].includes(deliveryMethod) ||
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 30
    ) {
      return NextResponse.json(
        { error: "Захиалгын мэдээлэл буруу" },

        { status: 400 },
      );
    }

    if (
      deliveryMethod === "delivery" &&
      (typeof customer.address !== "string" ||
        customer.address.trim().length < 5 ||
        customer.address.length > 500)
    ) {
      return NextResponse.json(
        { error: "Хүргэлтийн хаягаа оруулна уу" },

        { status: 400 },
      );
    }

    // Нэр тус бүр тусдаа мөр.

    // Гэхдээ нэг variant-ийн үлдэгдлийг хамтад нь шалгана.

    const seen = new Set<string>();

    const requestedByProduct = new Map<string, number>();

    const requestedByVariant = new Map<string, number>();

    for (const item of items) {
      if (
        !item ||
        typeof item.productId !== "string" ||
        !mongoose.isValidObjectId(item.productId) ||
        (item.variantId !== undefined &&
          (typeof item.variantId !== "string" ||
            !mongoose.isValidObjectId(item.variantId))) ||
        (item.playerName !== undefined &&
          (typeof item.playerName !== "string" ||
            item.playerName.length > 100)) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 100
      ) {
        return NextResponse.json(
          { error: "Сагсны мэдээлэл буруу" },

          { status: 400 },
        );
      }

      const playerName = item.playerName?.trim() || "";

      const key = JSON.stringify([
        item.productId,

        item.variantId || "",

        playerName,
      ]);

      if (seen.has(key)) {
        return NextResponse.json(
          { error: "Сагсанд давхардсан бараа байна" },

          { status: 400 },
        );
      }

      seen.add(key);

      requestedByProduct.set(
        item.productId,

        (requestedByProduct.get(item.productId) || 0) + item.quantity,
      );

      if (item.variantId) {
        const variantKey = JSON.stringify([item.productId, item.variantId]);

        requestedByVariant.set(
          variantKey,

          (requestedByVariant.get(variantKey) || 0) + item.quantity,
        );
      }
    }

    await connectDB();

    const products = await Product.find({
      _id: { $in: [...requestedByProduct.keys()] },

      active: true,
    }).lean();

    const productMap = new Map(
      products.map((product) => [String(product._id), product]),
    );

    const orderItems = [];

    for (const item of items) {
      const product = productMap.get(item.productId);

      if (!product) {
        return NextResponse.json(
          { error: "Бараа олдсонгүй" },

          { status: 409 },
        );
      }

      if (product.availability === "preorder") {
        return NextResponse.json(
          {
            error: `${product.name} нь захиалгаар авах бараа байна`,
          },

          { status: 409 },
        );
      }

      // ====================================

      // PLAYER NAME VALIDATION

      // ====================================

      const playerName = item.playerName?.trim() || "";

      const hasPlayerNames = product.hasPlayerNames === true;

      if (hasPlayerNames) {
        const allowedNames: string[] = product.playerNames || [];

        if (playerName && !allowedNames.includes(playerName)) {
          return NextResponse.json(
            {
              error: `${product.name}: тоглогчийн нэрээ зөв сонгоно уу`,
            },

            { status: 400 },
          );
        }
      } else if (playerName) {
        return NextResponse.json(
          {
            error: `${product.name} бараанд тоглогчийн нэр сонгох боломжгүй`,
          },

          { status: 400 },
        );
      }

      // ====================================

      // VARIANT / PRICE

      // ====================================

      const hasVariants =
        product.hasColors === true ||
        product.hasSizes === true ||
        product.hasPlayerNames === true;

      const discountedPrice =
        typeof product.salePrice === "number" &&
        Number.isSafeInteger(product.salePrice) &&
        product.salePrice >= 0 &&
        product.salePrice < product.price
          ? product.salePrice
          : product.price;

      let price = discountedPrice;

      let stock = product.stock;

      let variantId: mongoose.Types.ObjectId | null = null;

      let color = "";

      let size = "";

      if (hasVariants) {
        if (!item.variantId) {
          return NextResponse.json(
            { error: "Өнгө, размер, тоглогчийн нэрийн сонголт дутуу байна" },

            { status: 400 },
          );
        }

        const variant = product.variants?.find(
          (value: {
            _id: mongoose.Types.ObjectId;

            color: string;

            size: string;

            stock: number;

            price: number | null;

            playerName?: string;
          }) => String(value._id) === item.variantId,
        );

        if (!variant) {
          return NextResponse.json(
            { error: "Сонгосон хувилбар олдсонгүй" },

            { status: 409 },
          );
        }

        if ((variant.playerName || "") !== playerName) {
          return NextResponse.json(
            { error: "Сонгосон тоглогчийн нэр хувилбартай таарахгүй байна" },

            { status: 409 },
          );
        }

        variantId = new mongoose.Types.ObjectId(item.variantId);

        color = variant.color || "";

        size = variant.size || "";

        stock = variant.stock;

        price =
          variant.price !== null && variant.price !== undefined
            ? variant.price
            : discountedPrice;
      } else if (item.variantId) {
        return NextResponse.json(
          { error: "Бараанд хувилбар байхгүй" },

          { status: 400 },
        );
      }

      const variantKey = JSON.stringify([item.productId, item.variantId || ""]);

      const requestedVariantQuantity = hasVariants
        ? requestedByVariant.get(variantKey) || 0
        : item.quantity;

      if (
        !Number.isSafeInteger(price) ||
        price < 0 ||
        !Number.isSafeInteger(stock) ||
        stock < requestedVariantQuantity ||
        !Number.isSafeInteger(product.stock) ||
        product.stock < (requestedByProduct.get(item.productId) || 0)
      ) {
        return NextResponse.json(
          {
            error: "Барааны үнэ эсвэл үлдэгдэл буруу байна",
          },

          { status: 409 },
        );
      }

      orderItems.push({
        productId: product._id,

        variantId,

        color,

        size,

        playerName,

        name: product.name,

        image: product.images?.[0] || "",

        price,

        quantity: item.quantity,
      });
    }

    // ====================================

    // TOTALS

    // ====================================

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,

      0,
    );

    if (!Number.isSafeInteger(subtotal) || subtotal <= 0) {
      return NextResponse.json(
        { error: "Нийт дүн буруу" },

        { status: 400 },
      );
    }

    if (deliveryMethod === "delivery" && subtotal < MIN_DELIVERY_SUBTOTAL) {
      return NextResponse.json(
        {
          error:
            "Хүргэлтээр авахын тулд барааны дүн 50,000₮-өөс багагүй байх ёстой",
        },

        { status: 400 },
      );
    }

    const deliveryFee = deliveryMethod === "delivery" ? DELIVERY_FEE : 0;

    const total = subtotal + deliveryFee;

    if (!Number.isSafeInteger(total)) {
      return NextResponse.json(
        { error: "Нийт төлбөрийн дүн буруу" },

        { status: 400 },
      );
    }

    // ====================================

    // QPAY

    // ====================================

    const baseUrl = process.env.BASE_URL;

    const invoiceCode = process.env.QPAY_INVOICE_CODE;

    if (!baseUrl || !invoiceCode) {
      throw new Error("QPay configuration missing");
    }

    const senderInvoiceNo = `SHOP-${randomUUID()}`;

    const userId = await shopCustomerId(req);
    const guest = newGuestAccess();

    const order = await Order.create({
      userId,
      guestAccessTokenHash: guest.hash,

      items: orderItems,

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

      senderInvoiceNo,

      paymentStatus: "PENDING",
    });

    createdOrderId = order._id;

    const callbackUrl =
      `${baseUrl.replace(/\/+$/, "")}/api/shop/payment/callback` +
      `?sender=${encodeURIComponent(senderInvoiceNo)}`;

    const token = await getQpayToken();

    const qpayRes = await fetch(
      "https\://merchant.qpay.mn/v2/invoice",

      {
        method: "POST",

        headers: {
          Authorization: `Bearer ${token}`,

          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          invoice_code: invoiceCode,

          sender_invoice_no: senderInvoiceNo,

          invoice_receiver_code: "terminal",

          invoice_description: `VolleyLive Shop #${order._id}`,

          amount: total,

          callback_url: callbackUrl,
        }),
      },
    );

    const data = (await qpayRes.json()) as QPayResponse;

    if (!qpayRes.ok || !data.invoice_id) {
      await Order.updateOne(
        { _id: order._id },

        {
          $set: {
            paymentStatus: "CANCELLED",
          },
        },
      );

      return NextResponse.json(
        { error: "QPay invoice үүсгэж чадсангүй" },

        { status: 502 },
      );
    }

    await Order.updateOne(
      { _id: order._id },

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

    return NextResponse.json({
      orderId: String(order._id),
      guestToken: guest.token,

      invoiceId: data.invoice_id,

      qrText: data.qr_text || "",

      qrImage: data.qr_image || "",

      url: data.qPay_shortUrl || "",

      urls: data.urls || [],

      subtotal,

      deliveryFee,

      deliveryMethod,

      amount: total,

      status: "PENDING",
    });
  } catch (error) {
    console.error("SHOP CREATE PAYMENT:", error);

    if (createdOrderId) {
      console.error(
        "CHECK ORDER BEFORE RETRY:",

        String(createdOrderId),
      );
    }

    return NextResponse.json(
      {
        error:
          "Захиалга үүсгэхэд алдаа гарлаа. Давтан төлөхөөс өмнө захиалгаа шалгана уу.",
      },

      { status: 500 },
    );
  }
}
