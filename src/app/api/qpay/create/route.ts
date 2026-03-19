
import { NextResponse } from "next/server";
import { getQpayToken } from "@/src/lib/qpay";
import { connectDB } from "@/src/lib/mongodb";
import Invoice from "@/src/models/Invoice";
import { cookies } from "next/headers";
import { verifyToken } from "@/src/lib/auth";

export async function POST(req: Request) {
  try {
    const { months } = await req.json();

    await connectDB();

    // 🔐 USER from cookie
    const token = (await cookies()).get("token")?.value;
    if (!token) return NextResponse.json({ error: "not logged in" });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ error: "invalid token" });

    const userId = payload.userId;

    const qpayToken = await getQpayToken();

    // ✅ бид callback дээр invoice-г танихын тулд sender_invoice_no-г ашиглана
    const senderInvoiceNo = `${userId}_${Date.now()}`;

    const amount =
      months === 1 ? 10000 : months === 6 ? 20000 : 30000;

    // ✅ callback дээр sender-оор invoice олно
    const callbackUrl = `${process.env.BASE_URL}/api/qpay/callback?sender=${encodeURIComponent(
      senderInvoiceNo
    )}`;

    const res = await fetch("https://merchant.qpay.mn/v2/invoice", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${qpayToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        invoice_code: process.env.QPAY_INVOICE_CODE,
        sender_invoice_no: senderInvoiceNo,
        invoice_receiver_code: "terminal",
        invoice_description: "VolleyLive PRO",
        amount,
        callback_url: callbackUrl,
      }),
    });

    const data = await res.json();
    console.log("🔥 QPAY RESPONSE:", data);

    if (!data?.invoice_id) {
      return NextResponse.json({ error: "qpay invoice failed", data });
    }

    // ✅ invoice DB save (sender_invoice_no-г хадгална)
    await Invoice.create({
      invoiceId: data.invoice_id,
      userId,
      months,
      senderInvoiceNo,
      paid: false,
    });

    return NextResponse.json({
      url: data.qPay_shortUrl || null,
      invoiceId: data.invoice_id,
    });
  } catch (err) {
    console.log("❌ CREATE INVOICE ERROR:", err);
    return NextResponse.json({ error: "server error" });
  }
}




// import { NextResponse } from "next/server";
// import { getQpayToken } from "@/src/lib/qpay";
// import { connectDB } from "@/src/lib/mongodb";
// import Invoice from "@/src/models/Invoice";
// import { cookies } from "next/headers";
// import { verifyToken } from "@/src/lib/auth";

// export async function POST(req: Request) {
//   const startedAt = Date.now();

//   try {
//     console.log("1) POST start");

//     const { months } = await req.json();
//     console.log("2) body parsed:", months);

//     const dbStart = Date.now();
//     await connectDB();
//     console.log("3) connectDB done:", Date.now() - dbStart, "ms");

//     const cookieStart = Date.now();
//     const token = (await cookies()).get("token")?.value;
//     console.log("4) cookies read:", Date.now() - cookieStart, "ms");

//     if (!token) {
//       return NextResponse.json({ error: "not logged in" }, { status: 401 });
//     }

//     const verifyStart = Date.now();
//     const payload = verifyToken(token);
//     console.log("5) verifyToken done:", Date.now() - verifyStart, "ms");

//     if (!payload) {
//       return NextResponse.json({ error: "invalid token" }, { status: 401 });
//     }

//     const userId = payload.userId;
//     const senderInvoiceNo = `${userId}_${Date.now()}`;
//     const amount = months === 1 ? 10000 : months === 6 ? 20000 : 30000;

//     const tokenStart = Date.now();
//     const qpayToken = await getQpayToken();
//     console.log("6) getQpayToken done:", Date.now() - tokenStart, "ms");

//     const callbackUrl = `${process.env.BASE_URL}/api/qpay/callback?sender=${encodeURIComponent(
//       senderInvoiceNo
//     )}`;

//     const invoiceStart = Date.now();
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
//         invoice_description: "VolleyLive PRO",
//         amount,
//         callback_url: callbackUrl,
//       }),
//     });
//     console.log("7) qpay invoice fetch done:", Date.now() - invoiceStart, "ms");

//     const jsonStart = Date.now();
//     const data = await res.json();
//     console.log("8) qpay json parsed:", Date.now() - jsonStart, "ms");
//     console.log("9) QPAY RESPONSE:", data);

//     if (!res.ok || !data?.invoice_id) {
//       return NextResponse.json(
//         { error: "qpay invoice failed", data },
//         { status: 500 }
//       );
//     }

//     const saveStart = Date.now();
//     await Invoice.create({
//       invoiceId: data.invoice_id,
//       userId,
//       months,
//       senderInvoiceNo,
//       paid: false,
//     });
//     console.log("10) Invoice.create done:", Date.now() - saveStart, "ms");

//     console.log("11) TOTAL:", Date.now() - startedAt, "ms");

//     return NextResponse.json({
//       url: data.qPay_shortUrl || null,
//       invoiceId: data.invoice_id,
//     });
//   } catch (err) {
//     console.log("❌ CREATE INVOICE ERROR:", err);
//     console.log("❌ TOTAL BEFORE ERROR:", Date.now() - startedAt, "ms");
//     return NextResponse.json({ error: "server error" }, { status: 500 });
//   }
// }