// import { NextRequest, NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import Invoice from "@/src/models/Invoice";
// import User from "@/src/models/User";
// import { getQpayToken } from "@/src/lib/qpay";

// type QPayPaymentStatus =
//   | "PAID"
//   | "UNPAID"
//   | "FAILED"
//   | "CANCELLED"
//   | "REFUNDED"
//   | string;

// interface QPayPaymentRow {
//   payment_status: QPayPaymentStatus;
// }

// interface QPayPaymentCheckResponse {
//   rows?: QPayPaymentRow[];
// }

// function getPaymentStatus(data: QPayPaymentCheckResponse): QPayPaymentStatus {
//   const rows = data.rows ?? [];
//   const paidRow = rows.find((r) => r.payment_status === "PAID");
//   if (paidRow) return "PAID";
//   return rows[0]?.payment_status || "UNPAID";
// }

// export async function GET(req: NextRequest) {
//   try {
//     await connectDB();

//     const invoiceId = req.nextUrl.searchParams.get("invoiceId");

//     if (!invoiceId) {
//       return NextResponse.json(
//         { error: "invoiceId required" },
//         { status: 400 }
//       );
//     }

//     const invoice = await Invoice.findOne({ invoiceId });
//     if (!invoice) {
//       return NextResponse.json(
//         { error: "invoice not found" },
//         { status: 404 }
//       );
//     }

//     if (invoice.paid) {
//       return NextResponse.json({
//         status: "PAID",
//         paid: true,
//       });
//     }

//     const token = await getQpayToken();

//     const checkRes = await fetch("https://merchant.qpay.mn/v2/payment/check", {
//       method: "POST",
//       headers: {
//         Authorization: `Bearer ${token}`,
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         object_type: "INVOICE",
//         object_id: invoice.invoiceId,
//       }),
//     });

//     if (!checkRes.ok) {
//       return NextResponse.json(
//         { error: "qpay check failed" },
//         { status: 500 }
//       );
//     }

//     const data = (await checkRes.json()) as QPayPaymentCheckResponse;
//     const paymentStatus = getPaymentStatus(data);

// if (paymentStatus === "PAID") {
//   const lockedInvoice = await Invoice.findOneAndUpdate(
//     {
//       _id: invoice._id,
//       paid: { $ne: true },
//     },
//     {
//       $set: {
//         paid: true,
//         paidAt: new Date(),
//       },
//     },
//     { new: true }
//   );

//   // Хэрвээ null бол өмнө нь аль хэдийн сунгагдсан гэсэн үг
//   if (!lockedInvoice) {
//     return NextResponse.json({
//       status: "PAID",
//       paid: true,
//       alreadyProcessed: true,
//     });
//   }

//   const user = await User.findById(lockedInvoice.userId);

//   if (user) {
//     const now = new Date();
//     const current = user.proExpires ? new Date(user.proExpires) : null;
//     const base = current && current > now ? current : now;

//     const monthsToAdd =
//       typeof lockedInvoice.months === "number" && lockedInvoice.months > 0
//         ? lockedInvoice.months
//         : 1;

//     const next = new Date(base);
//     next.setMonth(next.getMonth() + monthsToAdd);

//     user.proExpires = next;
//     await user.save();
//   }
// }

//     return NextResponse.json({
//       status: paymentStatus,
//       paid: paymentStatus === "PAID",
//     });
//   } catch (err) {
//     console.log("❌ CHECK PAYMENT ERROR:", err);
//     return NextResponse.json({ error: "server error" }, { status: 500 });
//   }
// }




import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import Invoice from "@/src/models/Invoice";
import User from "@/src/models/User";
import { getQpayToken } from "@/src/lib/qpay";

type QPayPaymentStatus =
  | "PAID"
  | "UNPAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED"
  | string;

interface QPayPaymentRow {
  payment_status: QPayPaymentStatus;
}

interface QPayPaymentCheckResponse {
  rows?: QPayPaymentRow[];
}

function getPaymentStatus(data: QPayPaymentCheckResponse): QPayPaymentStatus {
  const rows = data.rows ?? [];
  const paidRow = rows.find((r) => r.payment_status === "PAID");
  if (paidRow) return "PAID";
  return rows[0]?.payment_status || "UNPAID";
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const invoiceId = req.nextUrl.searchParams.get("invoiceId");

    if (!invoiceId) {
      return NextResponse.json(
        { error: "invoiceId required" },
        { status: 400 }
      );
    }

    const invoice = await Invoice.findOne({ invoiceId });
    if (!invoice) {
      return NextResponse.json(
        { error: "invoice not found" },
        { status: 404 }
      );
    }

    if (invoice.paid) {
      return NextResponse.json({
        status: "PAID",
        paid: true,
      });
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
      return NextResponse.json(
        { error: "qpay check failed" },
        { status: 500 }
      );
    }

    const data = (await checkRes.json()) as QPayPaymentCheckResponse;
    const paymentStatus = getPaymentStatus(data);

if (paymentStatus === "PAID") {
  const lockedInvoice = await Invoice.findOneAndUpdate(
    {
      _id: invoice._id,
      paid: { $ne: true },
    },
    {
      $set: {
        paid: true,
        paidAt: new Date(),
      },
    },
    { new: true }
  );

  // Хэрвээ null бол өмнө нь аль хэдийн сунгагдсан гэсэн үг
  if (!lockedInvoice) {
    return NextResponse.json({
      status: "PAID",
      paid: true,
      alreadyProcessed: true,
    });
  }

  const user = await User.findById(lockedInvoice.userId);

  if (user) {
    const now = new Date();
    const current = user.proExpires ? new Date(user.proExpires) : null;
    const base = current && current > now ? current : now;

    const monthsToAdd =
      typeof lockedInvoice.months === "number" && lockedInvoice.months > 0
        ? lockedInvoice.months
        : 1;

    const next = new Date(base);
    next.setMonth(next.getMonth() + monthsToAdd);

    user.proExpires = next;
    await user.save();
  }
}

    return NextResponse.json({
      status: paymentStatus,
      paid: paymentStatus === "PAID",
    });
  } catch (err) {
    console.log("❌ CHECK PAYMENT ERROR:", err);
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}