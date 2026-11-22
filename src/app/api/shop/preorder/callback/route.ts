// import { NextRequest, NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import Order from "@/src/models/shop/Order";
// import { verifyPreorderPayment } from "@/src/lib/shop/preorder-payment";

// export const runtime = "nodejs";

// export async function GET(req: NextRequest) {
//   try {
//     const sender = req.nextUrl.searchParams.get("sender");
//     if (!sender) return new NextResponse("NO_SENDER", { status: 400 });

//     await connectDB();
//     const order = await Order.findOne({
//       orderType: "preorder",
//       $or: [
//         { senderInvoiceNo: sender },
//         { balanceSenderInvoiceNo: sender },
//       ],
//     });

//     if (!order) return new NextResponse("ORDER_NOT_FOUND", { status: 404 });

//     const invoiceId = order.senderInvoiceNo === sender
//       ? order.invoiceId
//       : order.balanceInvoiceId;
//     if (!invoiceId) return new NextResponse("INVOICE_NOT_READY", { status: 503 });

//     // QPay callback is a notification, not proof of payment.
// const result = await verifyPreorderPayment(invoiceId);

// if (result.status === "REVIEW_REQUIRED") {
//   return new NextResponse("REVIEW_REQUIRED", { status: 409 });
// }

// if (result.status === "PENDING") {
//   return new NextResponse("PAYMENT_PENDING", { status: 202 });
// }

// return new NextResponse("SUCCESS");
//   } catch (error) {
//     console.error("PREORDER QPAY CALLBACK:", error);
//     return new NextResponse("ERROR", { status: 500 });
//   }
// }






import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import Order from "@/src/models/shop/Order";
import { verifyPreorderPayment } from "@/src/lib/shop/preorder-payment";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const sender = req.nextUrl.searchParams.get("sender");

    if (
      !sender ||
      !sender.startsWith("PREORDER-DEPOSIT-")
    ) {
      return new NextResponse("INVALID_SENDER", {
        status: 400,
      });
    }

    await connectDB();

    const order = await Order.findOne({
      orderType: "preorder",
      senderInvoiceNo: sender,
    }).select("invoiceId");

    if (!order) {
      return new NextResponse("ORDER_NOT_FOUND", {
        status: 404,
      });
    }

    if (!order.invoiceId) {
      return new NextResponse("INVOICE_NOT_READY", {
        status: 503,
      });
    }

    // Callback бол мэдэгдэл.
    // Төлбөрийг QPay API-аар баталгаажуулна.
    const result = await verifyPreorderPayment(
      order.invoiceId
    );

    if (result.status === "REVIEW_REQUIRED") {
      return new NextResponse("REVIEW_REQUIRED", {
        status: 409,
      });
    }

    if (result.status === "PENDING") {
      return new NextResponse("PAYMENT_PENDING", {
        status: 202,
      });
    }

    if (result.status === "DEPOSIT_PAID") {
      return new NextResponse("SUCCESS", {
        status: 200,
      });
    }

    return new NextResponse("UNEXPECTED_STATUS", {
      status: 409,
    });
  } catch (error) {
    console.error("PREORDER QPAY CALLBACK:", error);

    return new NextResponse("ERROR", {
      status: 500,
    });
  }
}
