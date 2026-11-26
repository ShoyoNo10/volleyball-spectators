// import { NextRequest, NextResponse } from "next/server";
// import { createHash, randomUUID } from "node:crypto";
// import { connectDB } from "@/src/lib/mongodb";
// import { getQpayToken } from "@/src/lib/qpay";
// import Order from "@/src/models/shop/Order";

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

// export async function POST(req: NextRequest) {
//   try {
//     if (req.headers.get("origin") !== req.nextUrl.origin) {
//       return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
//     }

//     const body = await req.json();
//     const paymentToken = body?.token;

//     if (
//       typeof paymentToken !== "string" ||
//       !/^[a-f0-9]{64}$/.test(paymentToken)
//     ) {
//       return NextResponse.json(
//         { error: "Төлбөрийн холбоос буруу" },
//         { status: 400 },
//       );
//     }

//     await connectDB();

//     const tokenHash = createHash("sha256").update(paymentToken).digest("hex");

//     const order = await Order.findOne({
//       orderType: "preorder",
//       balancePaymentTokenHash: tokenHash,
//     });

//     if (!order) {
//       return NextResponse.json(
//         { error: "Захиалга олдсонгүй" },
//         { status: 404 },
//       );
//     }

//     if (order.balanceStatus === "PAID" && order.paymentStatus === "PAID") {
//       return NextResponse.json({
//         paid: true,
//         status: "FULLY_PAID",
//       });
//     }

//     if (
//       order.depositStatus !== "PAID" ||
//       order.preorderStatus !== "ARRIVED" ||
//       order.paymentStatus !== "PENDING"
//     ) {
//       return NextResponse.json(
//         { error: "Үлдэгдэл төлбөр төлөх боломжгүй" },
//         { status: 409 },
//       );
//     }

//     if (order.balanceInvoiceId) {
//       return NextResponse.json({
//         invoiceId: order.balanceInvoiceId,
//         qrText: order.balanceQrText,
//         qrImage: order.balanceQrImage,
//         url: order.balanceQpayUrl,
//         urls: order.balanceQpayUrls,
//         amount: order.remainingAmount,
//         status: "PENDING",
//       });
//     }

//     const amount = order.remainingAmount;

//     if (!Number.isSafeInteger(amount) || amount <= 0) {
//       return NextResponse.json(
//         { error: "Төлбөрийн дүн буруу" },
//         { status: 409 },
//       );
//     }

//     const invoiceCode = process.env.QPAY_INVOICE_CODE;

//     // BASE_URL-г серверийн тохиргооноос авна.
//     const baseUrl = process.env.BASE_URL;

//     if (!invoiceCode || !baseUrl) {
//       throw new Error("QPAY_CONFIG_MISSING");
//     }

//     const senderInvoiceNo = `PREORDER-BALANCE-${randomUUID()}`;

//     // Зөвхөн нэг хүсэлт invoice үүсгэх эрх авна.
//     const claimed = await Order.findOneAndUpdate(
//       {
//         _id: order._id,
//         orderType: "preorder",
//         depositStatus: "PAID",
//         balanceStatus: "NOT_DUE",
//         preorderStatus: "ARRIVED",
//         paymentStatus: "PENDING",
//         balanceInvoiceId: { $in: [null, ""] },
//         balanceSenderInvoiceNo: { $in: [null, ""] },
//       },
//       {
//         $set: {
//           balanceStatus: "PENDING",
//           balanceSenderInvoiceNo: senderInvoiceNo,
//         },
//       },
//       { new: true },
//     );

// if (!claimed) {
//   const latest = await Order.findById(order._id);

//   if (latest?.balanceInvoiceId) {
//     return NextResponse.json({
//       invoiceId: latest.balanceInvoiceId,
//       qrText: latest.balanceQrText || "",
//       qrImage: latest.balanceQrImage || "",
//       url: latest.balanceQpayUrl || "",
//       urls: latest.balanceQpayUrls || [],
//       amount: latest.remainingAmount,
//       status: "PENDING",
//     });
//   }

//   return NextResponse.json(
//     {
//       error:
//         "Төлбөрийн нэхэмжлэх үүсгэж байна эсвэл QPay-ийн хариу тодорхойгүй байна. Давхар төлбөр хийхээс өмнө админтай холбогдоно уу.",
//     },
//     { status: 409 },
//   );
// }
//     const callbackUrl =
//       `${baseUrl.replace(/\/$/, "")}` +
//       "/api/shop/preorder/balance/callback" +
//       `?sender=${encodeURIComponent(senderInvoiceNo)}`;

//     const qpayToken = await getQpayToken();

//     const response = await fetch("https://merchant.qpay.mn/v2/invoice", {
//       method: "POST",
//       headers: {
//         Authorization: `Bearer ${qpayToken}`,
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         invoice_code: invoiceCode,
//         sender_invoice_no: senderInvoiceNo,
//         invoice_receiver_code: "terminal",
//         invoice_description: `VolleyLive Preorder balance #${order._id}`,
//         amount,
//         callback_url: callbackUrl,
//       }),
//       cache: "no-store",
//     });

//     if (!response.ok) {
//       console.error("PREORDER BALANCE QPAY:", response.status);

//       // QPay-ийн хариу тодорхойгүй байж болох тул
//       // шинэ invoice автоматаар үүсгэхгүй.
//       return NextResponse.json(
//         {
//           error: "QPay invoice үүсгэхэд алдаа гарлаа. Админаар шалгуулна уу.",
//         },
//         { status: 502 },
//       );
//     }

//     const data = (await response.json()) as QPayResponse;

//     if (!data.invoice_id) {
//       throw new Error("QPAY_INVOICE_ID_MISSING");
//     }

//     const updated = await Order.updateOne(
//       {
//         _id: order._id,
//         balanceSenderInvoiceNo: senderInvoiceNo,
//         balanceStatus: "PENDING",
//       },
//       {
//         $set: {
//           balanceInvoiceId: data.invoice_id,
//           balanceQrText: data.qr_text || "",
//           balanceQrImage: data.qr_image || "",
//           balanceQpayUrl: data.qPay_shortUrl || "",
//           balanceQpayUrls: data.urls || [],
//         },
//       },
//     );

//     if (updated.modifiedCount !== 1) {
//       throw new Error("BALANCE_INVOICE_SAVE_FAILED");
//     }

//     return NextResponse.json({
//       invoiceId: data.invoice_id,
//       qrText: data.qr_text || "",
//       qrImage: data.qr_image || "",
//       url: data.qPay_shortUrl || "",
//       urls: data.urls || [],
//       amount,
//       status: "PENDING",
//     });
//   } catch (error) {
//     console.error("BALANCE CREATE:", error);

//     return NextResponse.json(
//       {
//         error: "Төлбөр үүсгэхэд алдаа гарлаа. Админаар шалгуулна уу.",
//       },
//       { status: 500 },
//     );
//   }
// }

import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { connectDB } from "@/src/lib/mongodb";
import { getQpayToken } from "@/src/lib/qpay";
import { balanceAuth } from "@/src/lib/shop/balanceAuth";
import Order from "@/src/models/shop/Order";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type QPayInvoice = {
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
  try {
    if (req.headers.get("origin") !== req.nextUrl.origin) {
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    }
    const body = await req.json();
    await connectDB();
    const access = await balanceAuth(req, body ?? {});
    if (!access)
      return NextResponse.json(
        { error: "Төлбөр төлөх эрхгүй" },
        { status: 403 },
      );
    const order = await Order.findOne({ orderType: "preorder", ...access });
    if (!order)
      return NextResponse.json(
        { error: "Захиалга олдсонгүй" },
        { status: 404 },
      );
    if (order.balanceStatus === "PAID" && order.paymentStatus === "PAID")
      return NextResponse.json({ paid: true, status: "FULLY_PAID" });
    if (
      order.depositStatus !== "PAID" ||
      order.preorderStatus !== "ARRIVED" ||
      order.paymentStatus !== "PENDING"
    ) {
      return NextResponse.json(
        { error: "Үлдэгдэл төлбөр төлөх боломжгүй" },
        { status: 409 },
      );
    }
    if (order.balanceInvoiceId) {
      return NextResponse.json({
        invoiceId: order.balanceInvoiceId,
        qrText: order.balanceQrText || "",
        qrImage: order.balanceQrImage || "",
        url: order.balanceQpayUrl || "",
        urls: order.balanceQpayUrls || [],
        amount: order.remainingAmount,
        status: "PENDING",
      });
    }
    const amount = Number(order.remainingAmount);
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Төлбөрийн дүн буруу" },
        { status: 409 },
      );
    }
    const invoiceCode = process.env.QPAY_INVOICE_CODE;
    const baseUrl = process.env.BASE_URL;
    if (!invoiceCode || !baseUrl) throw new Error("QPAY_CONFIG_MISSING");
    const senderInvoiceNo = `PREORDER-BALANCE-${randomUUID()}`;

    // Claim the right to create an invoice exactly once.
    const claimed = await Order.findOneAndUpdate(
      {
        _id: order._id,
        orderType: "preorder",
        depositStatus: "PAID",
        preorderStatus: "ARRIVED",
        paymentStatus: "PENDING",
        balanceStatus: "NOT_DUE",
        $and: [
          {
            $or: [
              { balanceInvoiceId: "" },
              { balanceInvoiceId: null },
              { balanceInvoiceId: { $exists: false } },
            ],
          },
          {
            $or: [
              { balanceSenderInvoiceNo: "" },
              { balanceSenderInvoiceNo: null },
              { balanceSenderInvoiceNo: { $exists: false } },
            ],
          },
        ],
      },
      {
        $set: {
          balanceStatus: "PENDING",
          balanceSenderInvoiceNo: senderInvoiceNo,
        },
      },
      { new: true },
    );
    if (!claimed) {
      const latest = await Order.findOne({
        _id: order._id,
        orderType: "preorder",
        ...access,
      });
      if (latest?.balanceStatus === "PAID" && latest.paymentStatus === "PAID")
        return NextResponse.json({ paid: true, status: "FULLY_PAID" });
      if (
        latest?.balanceInvoiceId &&
        latest.paymentStatus === "PENDING" &&
        latest.preorderStatus === "ARRIVED"
      )
        return NextResponse.json({
          invoiceId: latest.balanceInvoiceId,
          qrText: latest.balanceQrText,
          qrImage: latest.balanceQrImage,
          url: latest.balanceQpayUrl,
          urls: latest.balanceQpayUrls,
          amount: latest.remainingAmount,
          status: "PENDING",
        });
      return NextResponse.json(
        {
          error:
            "Invoice үүсгэж байна эсвэл QPay хариу тодорхойгүй байна. Админтай холбогдоно уу.",
        },
        { status: 409 },
      );
    }

    const callbackUrl = `${baseUrl.replace(/\/$/, "")}/api/shop/preorder/balance/callback?sender=${encodeURIComponent(senderInvoiceNo)}`;
    const qpayToken = await getQpayToken();
    const response = await fetch("https://merchant.qpay.mn/v2/invoice", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${qpayToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        invoice_code: invoiceCode,
        sender_invoice_no: senderInvoiceNo,
        invoice_receiver_code: "terminal",
        invoice_description: `VolleyLive preorder balance ${String(order._id)}`,
        amount,
        callback_url: callbackUrl,
      }),
      cache: "no-store",
    });
    if (!response.ok) {
      // Do not reset the claim automatically: the QPay request may have succeeded.
      const qpayError = await response.text();

      console.error("BALANCE QPAY CREATE:", response.status, qpayError);
      return NextResponse.json(
        { error: "QPay invoice тодорхойгүй. Админ шалгах шаардлагатай." },
        { status: 502 },
      );
    }
    const data = (await response.json()) as QPayInvoice;
    if (!data.invoice_id) throw new Error("QPAY_INVOICE_ID_MISSING");
    const saved = await Order.updateOne(
      {
        _id: order._id,
        balanceSenderInvoiceNo: senderInvoiceNo,
        balanceStatus: "PENDING",
      },
      {
        $set: {
          balanceInvoiceId: data.invoice_id,
          balanceQrText: data.qr_text || "",
          balanceQrImage: data.qr_image || "",
          balanceQpayUrl: data.qPay_shortUrl || "",
          balanceQpayUrls: data.urls || [],
        },
      },
    );
    if (saved.modifiedCount !== 1)
      throw new Error("BALANCE_INVOICE_SAVE_FAILED");
    return NextResponse.json({
      invoiceId: data.invoice_id,
      qrText: data.qr_text || "",
      qrImage: data.qr_image || "",
      url: data.qPay_shortUrl || "",
      urls: data.urls || [],
      amount,
      status: "PENDING",
    });
  } catch (error) {
    console.error("BALANCE CREATE:", error);
    return NextResponse.json(
      {
        error:
          "Төлбөр үүсгэхэд алдаа гарлаа. Давхар төлөхөөс өмнө админтай холбогдоно уу.",
      },
      { status: 500 },
    );
  }
}
