// import { NextRequest, NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import Invoice from "@/src/models/Invoice";
// import { getQpayToken } from "@/src/lib/qpay";
// import { processPaidInvoice } from "@/src/lib/processPaidInvoice";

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

//     // if (invoice.paid) {
//     //   return NextResponse.json({
//     //     status: "PAID",
//     //     paid: true,
//     //   });
//     // }

//     if (invoice.proGranted) {
//   return NextResponse.json({
//     status: "PAID",
//     paid: true,
//     alreadyProcessed: true,
//   });
// }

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
//   await processPaidInvoice(invoice.invoiceId);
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





import {
  NextRequest,
  NextResponse,
} from "next/server";

import { connectDB } from "@/src/lib/mongodb";
import Invoice from "@/src/models/Invoice";
import { getQpayToken } from "@/src/lib/qpay";
import { processPaidInvoice } from "@/src/lib/processPaidInvoice";
import { verifyToken } from "@/src/lib/auth";
import { getCorsHeaders } from "@/src/lib/cors";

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

function getPaymentStatus(
  data: QPayPaymentCheckResponse,
): QPayPaymentStatus {
  const rows = data.rows ?? [];

  const paidRow = rows.find(
    (r) => r.payment_status === "PAID",
  );

  if (paidRow) {
    return "PAID";
  }

  return (
    rows[0]?.payment_status ||
    "UNPAID"
  );
}

function getTokenFromRequest(
  req: NextRequest,
) {
  const auth =
    req.headers.get(
      "authorization",
    );

  if (
    auth?.startsWith(
      "Bearer ",
    )
  ) {
    return auth.slice(7);
  }

  return (
    req.cookies.get("token")
      ?.value || null
  );
}

function jsonWithCors(
  req: NextRequest,
  data: unknown,
  status = 200,
) {
  return NextResponse.json(data, {
    status,
    headers: getCorsHeaders(
      req.headers.get("origin"),
    ),
  });
}

export async function OPTIONS(
  req: NextRequest,
) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(
      req.headers.get("origin"),
    ),
  });
}

export async function GET(
  req: NextRequest,
) {
  try {
    await connectDB();

    const invoiceId =
      req.nextUrl.searchParams.get(
        "invoiceId",
      );

    if (!invoiceId) {
      return jsonWithCors(
        req,
        {
          error:
            "invoiceId required",
        },
        400,
      );
    }

    const token =
      getTokenFromRequest(req);

    if (!token) {
      return jsonWithCors(
        req,
        {
          error:
            "not logged in",
        },
        401,
      );
    }

    const payload =
      verifyToken(token);

    if (!payload) {
      return jsonWithCors(
        req,
        {
          error:
            "invalid token",
        },
        401,
      );
    }

    const invoice =
      await Invoice.findOne({
        invoiceId,
        userId: payload.userId,
      });

    if (!invoice) {
      return jsonWithCors(
        req,
        {
          error:
            "invoice not found",
        },
        404,
      );
    }

    if (
      invoice.proGranted
    ) {
      return jsonWithCors(
        req,
        {
          status: "PAID",
          paid: true,
          alreadyProcessed:
            true,
        },
      );
    }

    const tokenQpay =
      await getQpayToken();

    const checkRes =
      await fetch(
        "https://merchant.qpay.mn/v2/payment/check",
        {
          method: "POST",
          headers: {
            Authorization:
              `Bearer ${tokenQpay}`,
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            object_type:
              "INVOICE",
            object_id:
              invoice.invoiceId,
          }),
        },
      );

    if (!checkRes.ok) {
      return jsonWithCors(
        req,
        {
          error:
            "qpay check failed",
        },
        500,
      );
    }

    const data =
      (await checkRes.json()) as QPayPaymentCheckResponse;

    const paymentStatus =
      getPaymentStatus(data);

    if (
      paymentStatus === "PAID"
    ) {
      await processPaidInvoice(
        invoice.invoiceId,
      );
    }

    return jsonWithCors(
      req,
      {
        status:
          paymentStatus,
        paid:
          paymentStatus ===
          "PAID",
      },
    );
  } catch (err) {
    console.log(
      "❌ CHECK PAYMENT ERROR:",
      err,
    );

    return jsonWithCors(
      req,
      {
        error:
          "server error",
      },
      500,
    );
  }
}