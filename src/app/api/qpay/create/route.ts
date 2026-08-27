// import { NextResponse } from "next/server";
// import { getQpayToken } from "@/src/lib/qpay";
// import { connectDB } from "@/src/lib/mongodb";
// import Invoice from "@/src/models/Invoice";
// import { cookies } from "next/headers";
// import { verifyToken } from "@/src/lib/auth";

// type QPayUrlItem = {
//   name?: string;
//   description?: string;
//   logo?: string;
//   link?: string;
// };

// type QPayInvoiceResponse = {
//   invoice_id?: string;
//   qr_text?: string;
//   qr_image?: string;
//   qPay_shortUrl?: string;
//   urls?: QPayUrlItem[];
// };

// export async function POST(req: Request) {
//   try {
//     const { months } = await req.json();

//     await connectDB();

//     const token = (await cookies()).get("token")?.value;
//     if (!token) {
//       return NextResponse.json({ error: "not logged in" }, { status: 401 });
//     }

//     const payload = verifyToken(token);
//     if (!payload) {
//       return NextResponse.json({ error: "invalid token" }, { status: 401 });
//     }

//     const userId = payload.userId;

//     const qpayToken = await getQpayToken();

//     const senderInvoiceNo = `${userId}_${Date.now()}`;

//     const amount =
//       months === 1 ? 10000 : months === 6 ? 20000 : 30000;

//     const callbackUrl = `${process.env.BASE_URL}/api/qpay/callback?sender=${encodeURIComponent(
//       senderInvoiceNo
//     )}`;

//     const res = await fetch("https://merchant.qpay.mn/v2/invoice", {
//       method: "POST",
//       headers: {
//         Authorization: `Bearer ${qpayToken}`,
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         invoice_code: process.env.QPAY_INVOICE_CODE,
//         sender_invoice_no: senderInvoiceNo,
//         invoice_receiver_code: "terminal",
//         invoice_description: `VolleyLive PRO - ${months} сар`,
//         amount,
//         callback_url: callbackUrl,
//       }),
//     });

//     const data = (await res.json()) as QPayInvoiceResponse;
//     console.log("🔥 QPAY RESPONSE:", data);

//     if (!data?.invoice_id) {
//       return NextResponse.json(
//         { error: "qpay invoice failed", data },
//         { status: 500 }
//       );
//     }

//     await Invoice.create({
//       invoiceId: data.invoice_id,
//       userId,
//       months,
//       senderInvoiceNo,
//       paid: false,
//     });

//     return NextResponse.json({
//       invoiceId: data.invoice_id,
//       qrText: data.qr_text || "",
//       qrImage: data.qr_image || "",
//       url: data.qPay_shortUrl || "",
//       urls: Array.isArray(data.urls) ? data.urls : [],
//       amount,
//       months,
//       status: "PENDING",
//     });
//   } catch (err) {
//     console.log("❌ CREATE INVOICE ERROR:", err);
//     return NextResponse.json({ error: "server error" }, { status: 500 });
//   }
// }



import { NextRequest, NextResponse } from "next/server";
import { getQpayToken } from "@/src/lib/qpay";
import { connectDB } from "@/src/lib/mongodb";
import Invoice from "@/src/models/Invoice";
import { verifyToken } from "@/src/lib/auth";
import { getCorsHeaders } from "@/src/lib/cors";

type QPayUrlItem = {
  name?: string;
  description?: string;
  logo?: string;
  link?: string;
};

type QPayInvoiceResponse = {
  invoice_id?: string;
  qr_text?: string;
  qr_image?: string;
  qPay_shortUrl?: string;
  urls?: QPayUrlItem[];
};

function getTokenFromRequest(req: NextRequest) {
  const auth = req.headers.get("authorization");

  if (auth?.startsWith("Bearer ")) {
    return auth.slice(7);
  }

  return req.cookies.get("token")?.value || null;
}

function jsonWithCors(
  req: NextRequest,
  data: unknown,
  status = 200,
) {
  return NextResponse.json(data, {
    status,
    headers: getCorsHeaders(req.headers.get("origin")),
  });
}

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req.headers.get("origin")),
  });
}

export async function POST(req: NextRequest) {
  try {
    const { months } = await req.json();

    await connectDB();

    const token = getTokenFromRequest(req);

    if (!token) {
      return jsonWithCors(
        req,
        { error: "not logged in" },
        401,
      );
    }

    const payload = verifyToken(token);

    if (!payload) {
      return jsonWithCors(
        req,
        { error: "invalid token" },
        401,
      );
    }

    const userId = payload.userId;

    const qpayToken = await getQpayToken();

    const senderInvoiceNo = `${userId}_${Date.now()}`;

    const amount =
      months === 1
        ? 10000
        : months === 6
          ? 20000
          : 30000;

    const callbackUrl =
      `${process.env.BASE_URL}/api/qpay/callback?sender=${encodeURIComponent(
        senderInvoiceNo,
      )}`;

    const res = await fetch(
      "https://merchant.qpay.mn/v2/invoice",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${qpayToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          invoice_code: process.env.QPAY_INVOICE_CODE,
          sender_invoice_no: senderInvoiceNo,
          invoice_receiver_code: "terminal",
          invoice_description: `VolleyLive PRO - ${months} сар`,
          amount,
          callback_url: callbackUrl,
        }),
      },
    );

    const data =
      (await res.json()) as QPayInvoiceResponse;

    console.log("🔥 QPAY RESPONSE:", data);

    if (!data?.invoice_id) {
      return jsonWithCors(
        req,
        {
          error: "qpay invoice failed",
          data,
        },
        500,
      );
    }

    await Invoice.create({
      invoiceId: data.invoice_id,
      userId,
      months,
      senderInvoiceNo,
      paid: false,
    });

    return jsonWithCors(req, {
      invoiceId: data.invoice_id,
      qrText: data.qr_text || "",
      qrImage: data.qr_image || "",
      url: data.qPay_shortUrl || "",
      urls: Array.isArray(data.urls)
        ? data.urls
        : [],
      amount,
      months,
      status: "PENDING",
    });
  } catch (err) {
    console.log(
      "❌ CREATE INVOICE ERROR:",
      err,
    );

    return jsonWithCors(
      req,
      { error: "server error" },
      500,
    );
  }
}