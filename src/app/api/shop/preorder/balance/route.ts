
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
//       return NextResponse.json(
//         { error: "Invalid origin" },
//         { status: 403 }
//       );
//     }

//     const body = await req.json();
//     const paymentToken = body?.token;

//     if (
//       typeof paymentToken !== "string" ||
//       !/^[a-f0-9]{64}$/.test(paymentToken)
//     ) {
//       return NextResponse.json(
//         { error: "Төлбөрийн холбоос буруу" },
//         { status: 400 }
//       );
//     }

//     await connectDB();

//     const tokenHash = createHash("sha256")
//       .update(paymentToken)
//       .digest("hex");

//     const order = await Order.findOne({
//       orderType: "preorder",
//       balancePaymentTokenHash: tokenHash,
//     });

//     if (!order) {
//       return NextResponse.json(
//         { error: "Захиалга олдсонгүй" },
//         { status: 404 }
//       );
//     }

//     if (order.balanceStatus === "PAID") {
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
//         { status: 409 }
//       );
//     }

//     // Өмнө үүсгэсэн invoice-ийг дахин ашиглана.
//     if (order.balanceInvoiceId) {
//       return NextResponse.json({
//         orderId: String(order._id),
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
//         { error: "Үлдэгдэл төлбөрийн дүн буруу" },
//         { status: 409 }
//       );
//     }

//     const baseUrl = process.env.BASE_URL;
//     const invoiceCode = process.env.QPAY_INVOICE_CODE;

//     if (!baseUrl || !invoiceCode) {
//       throw new Error("QPAY_CONFIG_MISSING");
//     }

//     const senderInvoiceNo =
//       `PREORDER-BALANCE-${randomUUID()}`;

//     // Давхар хүсэлтээр хоёр invoice үүсэхээс сэргийлнэ.
//     const claimed = await Order.findOneAndUpdate(
//       {
//         _id: order._id,
//         orderType: "preorder",
//         depositStatus: "PAID",
//         balanceStatus: "NOT_DUE",
//         preorderStatus: "ARRIVED",
//         paymentStatus: "PENDING",
//         balanceInvoiceId: "",
//         balanceSenderInvoiceNo: "",
//       },
//       {
//         $set: {
//           balanceStatus: "PENDING",
//           balanceSenderInvoiceNo: senderInvoiceNo,
//         },
//       },
//       { new: true }
//     );

//     if (!claimed) {
//       return NextResponse.json(
//         {
//           error:
//             "Invoice үүсгэж байна эсвэл аль хэдийн үүссэн. Түр хүлээгээд дахин шалгана уу.",
//         },
//         { status: 409 }
//       );
//     }

//     const callbackUrl =
//       `${baseUrl.replace(/\/$/, "")}` +
//       "/api/shop/preorder/callback" +
//       `?sender=${encodeURIComponent(senderInvoiceNo)}`;

//     const qpayToken = await getQpayToken();

//     const response = await fetch(
//       "https://merchant.qpay.mn/v2/invoice",
//       {
//         method: "POST",
//         headers: {
//           Authorization: `Bearer ${qpayToken}`,
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           invoice_code: invoiceCode,
//           sender_invoice_no: senderInvoiceNo,
//           invoice_receiver_code: "terminal",
//           invoice_description:
//             `VolleyLive Preorder balance #${order._id}`,
//           amount,
//           callback_url: callbackUrl,
//         }),
//         cache: "no-store",
//       }
//     );

//     if (!response.ok) {
//       console.error(
//         "PREORDER BALANCE QPAY:",
//         response.status
//       );

//       // Invoice үүсээгүй нь баталгаатай үед л
//       // дахин оролдох боломж нээнэ.
//       await Order.updateOne(
//         {
//           _id: order._id,
//           balanceSenderInvoiceNo: senderInvoiceNo,
//           balanceInvoiceId: "",
//         },
//         {
//           $set: {
//             balanceStatus: "NOT_DUE",
//             balanceSenderInvoiceNo: "",
//           },
//         }
//       );

//       return NextResponse.json(
//         { error: "QPay invoice үүсгэж чадсангүй" },
//         { status: 502 }
//       );
//     }

//     const data =
//       (await response.json()) as QPayResponse;

//     if (!data.invoice_id) {
//       // Үр дүн тодорхойгүй тул автоматаар
//       // шинэ invoice үүсгэхгүй.
//       throw new Error("QPAY_INVOICE_ID_MISSING");
//     }

//     await Order.updateOne(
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
//       }
//     );

//     return NextResponse.json({
//       orderId: String(order._id),
//       invoiceId: data.invoice_id,
//       qrText: data.qr_text || "",
//       qrImage: data.qr_image || "",
//       url: data.qPay_shortUrl || "",
//       urls: data.urls || [],
//       amount,
//       status: "PENDING",
//     });
//   } catch (error) {
//     console.error(
//       "PREORDER BALANCE CREATE:",
//       error
//     );

//     return NextResponse.json(
//       {
//         error:
//           "Төлбөр үүсгэхэд алдаа гарлаа. Давтан оролдохоос өмнө захиалгаа шалгана уу.",
//       },
//       { status: 500 }
//     );
//   }
// }
