// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import Invoice from "@/src/models/Invoice";
// import User from "@/src/models/User";
// import { getQpayToken } from "@/src/lib/qpay";

// export async function GET(req: Request) {
//   try {
//     console.log("🔥 CALLBACK HIT");

//     await connectDB();

//     const { searchParams } = new URL(req.url);
//     const payment_id = searchParams.get("qpay_payment_id");

//     if (!payment_id) return new NextResponse("SUCCESS");

//     const token = await getQpayToken();

//     // 🔥 сүүлд үүссэн invoice
//     const invoice = await Invoice.findOne().sort({ _id: -1 });
//     if (!invoice) return new NextResponse("SUCCESS");

//     const checkRes = await fetch(
//       "https://merchant.qpay.mn/v2/payment/check",
//       {
//         method: "POST",
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           object_type: "INVOICE",
//           object_id: invoice.invoiceId,
//         }),
//       }
//     );

//     const data = await checkRes.json();
//     console.log("PAYMENT DATA:", data);

//     if (!data.rows?.length) return new NextResponse("SUCCESS");

//     const row = data.rows[0];

//     if (row.payment_status !== "PAID") {
//       return new NextResponse("SUCCESS");
//     }

//     // 🔥 USER unlock
//     const user = await User.findById(invoice.userId);
//     if (!user) return new NextResponse("SUCCESS");

//     const now = new Date();
//     const base = user.proExpires && user.proExpires > now
//       ? user.proExpires
//       : now;

//     base.setMonth(base.getMonth() + invoice.months);

//     user.proExpires = base;
//     await user.save();

//     console.log("✅ PRO UNLOCKED FOR USER:", user.username);

//     return new NextResponse("SUCCESS");
//   } catch (err) {
//     console.log("❌ CALLBACK ERROR:", err);
//     return new NextResponse("SUCCESS");
//   }
// }


import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import Invoice from "@/src/models/Invoice";
import User from "@/src/models/User";
import { getQpayToken } from "@/src/lib/qpay";

/** QPay payment/check response - minimal typing (өөр field байж болно) */
type QPayPaymentStatus = "PAID" | "UNPAID" | "FAILED" | "CANCELLED" | "REFUNDED" | string;

interface QPayPaymentRow {
  payment_status: QPayPaymentStatus;
  // бусад field-үүд байж болно, бидэнд хэрэггүй тул бичих шаардлагагүй
}

interface QPayPaymentCheckResponse {
  rows?: QPayPaymentRow[];
}

function isPaid(data: QPayPaymentCheckResponse): boolean {
  const rows = data.rows ?? [];
  return rows.some((r) => r.payment_status === "PAID");
}

export async function GET() {
  try {
    console.log("🔥 CALLBACK HIT");

    await connectDB();
    const token = await getQpayToken();

    // ✅ PAID болоогүй сүүлийн invoice-уудыг шалгана
    const invoices = await Invoice.find({ paid: { $ne: true } })
      .sort({ _id: -1 })
      .limit(20);

    if (invoices.length === 0) return new NextResponse("SUCCESS");

    for (const invoice of invoices) {
      // 🔒 давхар сунгахгүй
      if (invoice.paid) continue;

      const checkRes = await fetch("https://merchant.qpay.mn/v2/payment/check", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          object_type: "INVOICE",
          object_id: invoice.invoiceId, // QPay invoice_id
        }),
      });

      if (!checkRes.ok) continue;

      const data = (await checkRes.json()) as QPayPaymentCheckResponse;
      if (!isPaid(data)) continue;

      // ✅ USER сунгалт
      const user = await User.findById(invoice.userId);
      if (!user) continue;

      const now = new Date();
      const current = user.proExpires ? new Date(user.proExpires) : null;
      const base = current && current > now ? current : now;

      const monthsToAdd = typeof invoice.months === "number" && invoice.months > 0 ? invoice.months : 1;

      const next = new Date(base);
      next.setMonth(next.getMonth() + monthsToAdd);

      user.proExpires = next;
      await user.save();

      invoice.paid = true;
      invoice.paidAt = new Date();
      await invoice.save();

      console.log("✅ PRO EXTENDED:", user.username, "->", user.proExpires);
    }

    return new NextResponse("SUCCESS");
  } catch (err) {
    console.log("❌ CALLBACK ERROR:", err);
    return new NextResponse("SUCCESS");
  }
}