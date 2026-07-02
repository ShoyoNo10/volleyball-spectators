// import { NextResponse } from "next/server";

// export async function GET() {
//   console.log("🔥 QPAY CALLBACK HIT");
//   return new NextResponse("SUCCESS");
// }



import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import Invoice from "@/src/models/Invoice";
import { getQpayToken } from "@/src/lib/qpay";
import { processPaidInvoice } from "@/src/lib/processPaidInvoice";

type QPayPaymentRow = {
  payment_status?: string;
};

type QPayPaymentCheckResponse = {
  rows?: QPayPaymentRow[];
};

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    console.log("🔥 QPAY CALLBACK HIT:", req.nextUrl.searchParams.toString());

    const sender = req.nextUrl.searchParams.get("sender");

    if (!sender) {
      return new NextResponse("NO_SENDER", { status: 400 });
    }

    const invoice = await Invoice.findOne({ senderInvoiceNo: sender });

    if (!invoice) {
      return new NextResponse("INVOICE_NOT_FOUND", { status: 404 });
    }

    if (invoice.proGranted) {
      return new NextResponse("SUCCESS");
    }

    const token = await getQpayToken();

    const checkRes = await fetch("https://merchant.qpay.mn/v2/payment/check", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        object_type: "INVOICE",
        object_id: invoice.invoiceId,
      }),
    });

    if (!checkRes.ok) {
      console.log("❌ CALLBACK QPAY CHECK FAILED");
      return new NextResponse("QPAY_CHECK_FAILED", { status: 500 });
    }

    const data = (await checkRes.json()) as QPayPaymentCheckResponse;
    const rows = data.rows ?? [];

    const isPaid = rows.some((row) => row.payment_status === "PAID");

    if (isPaid) {
      await processPaidInvoice(invoice.invoiceId);
    }

    return new NextResponse("SUCCESS");
  } catch (err) {
    console.log("❌ CALLBACK ERROR:", err);
    return new NextResponse("ERROR", { status: 500 });
  }
  // hsdh
}