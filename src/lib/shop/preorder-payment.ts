// import "server-only";

// import { connectDB } from "@/src/lib/mongodb";
// import { getQpayToken } from "@/src/lib/qpay";
// import Order from "@/src/models/shop/Order";

// const LOCK_TIMEOUT_MS = 2 * 60 * 1000;

// type QPayRow = {
//   payment_status?: string;
//   payment_amount?: number | string;
// };
// type QPayCheck = { rows?: QPayRow[] };
// type PaymentPart = "deposit" | "balance";

// function paidTotal(rows: QPayRow[]): number | null {
//   let sum = 0;
//   for (const row of rows) {
//     if (row.payment_status !== "PAID") continue;
//     if (
//       row.payment_amount === undefined ||
//       row.payment_amount === null ||
//       row.payment_amount === ""
//     )
//       return null;
//     const amount = Number(row.payment_amount);
//     if (!Number.isSafeInteger(amount) || amount <= 0) return null;
//     sum += amount;
//     if (!Number.isSafeInteger(sum)) return null;
//   }
//   return sum;
// }

// export async function verifyPreorderPayment(invoiceId: string) {
//   if (typeof invoiceId !== "string" || !invoiceId.trim()) {
//     throw new Error("INVALID_INVOICE_ID");
//   }
//   await connectDB();

//   const order = await Order.findOne({
//     orderType: "preorder",
//     $or: [{ invoiceId }, { balanceInvoiceId: invoiceId }],
//   });
//   if (!order) throw new Error("PREORDER_NOT_FOUND");

//   const part: PaymentPart =
//     order.invoiceId === invoiceId ? "deposit" : "balance";
//   const alreadyPaid =
//     part === "deposit"
//       ? order.depositStatus === "PAID"
//       : order.balanceStatus === "PAID";
//   if (order.paymentStatus === "REVIEW_REQUIRED") {
//     return {
//       paid: false,
//       status: "REVIEW_REQUIRED",
//       part,
//     };
//   }

//   if (alreadyPaid) {
//     return {
//       paid: true,
//       status: part === "deposit" ? "DEPOSIT_PAID" : "FULLY_PAID",
//       part,
//     };
//   }

//   const token = await getQpayToken();
//   const response = await fetch("https://merchant.qpay.mn/v2/payment/check", {
//     method: "POST",
//     headers: {
//       Authorization: `Bearer ${token}`,
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({ object_type: "INVOICE", object_id: invoiceId }),
//     cache: "no-store",
//   });
//   if (!response.ok) throw new Error("QPAY_CHECK_FAILED");
//   const result = (await response.json()) as QPayCheck;
//   if (!Array.isArray(result.rows)) throw new Error("INVALID_QPAY_RESPONSE");
//   const paidRows = result.rows.filter((row) => row.payment_status === "PAID");
//   if (!paidRows.length) return { paid: false, status: "PENDING", part };

//   const expectedAmount =
//     part === "deposit" ? order.depositAmount : order.remainingAmount;
//   const actualAmount = paidTotal(paidRows);
//   const invalidAmount =
//     !Number.isSafeInteger(expectedAmount) ||
//     expectedAmount <= 0 ||
//     actualAmount !== expectedAmount;
//   if (invalidAmount) {
//     await Order.updateOne(
//       { _id: order._id, orderType: "preorder", paymentStatus: { $ne: "PAID" } },
//       {
//         $set: {
//           paymentStatus: "REVIEW_REQUIRED",
//           paymentError:
//             actualAmount === null
//               ? "QPAY_AMOUNT_UNVERIFIED"
//               : "QPAY_AMOUNT_MISMATCH",
//         },
//       },
//     );
//     return { paid: true, status: "REVIEW_REQUIRED", part };
//   }

//   // Cancelled or manually flagged orders require human reconciliation.
//   if (
//     order.paymentStatus === "CANCELLED" ||
//     order.preorderStatus === "CANCELLED" ||
//     order.paymentStatus === "REVIEW_REQUIRED"
//   ) {
//     await Order.updateOne(
//       { _id: order._id, orderType: "preorder", paymentStatus: { $ne: "PAID" } },
//       {
//         $set: {
//           paymentStatus: "REVIEW_REQUIRED",
//           paymentError: "PAYMENT_ON_BLOCKED_PREORDER",
//         },
//       },
//     );
//     return { paid: true, status: "REVIEW_REQUIRED", part };
//   }

//   // The balance can be paid only after deposit confirmation and arrival.
//   if (
//     part === "balance" &&
//     (order.depositStatus !== "PAID" ||
//       order.preorderStatus !== "ARRIVED" ||
//       order.balanceStatus !== "PENDING")
//   ) {
//     await Order.updateOne(
//       { _id: order._id, orderType: "preorder", paymentStatus: { $ne: "PAID" } },
//       {
//         $set: {
//           paymentStatus: "REVIEW_REQUIRED",
//           paymentError: "BALANCE_PAYMENT_OUT_OF_SEQUENCE",
//         },
//       },
//     );
//     return { paid: true, status: "REVIEW_REQUIRED", part };
//   }

//   const now = new Date();
//   const staleBefore = new Date(now.getTime() - LOCK_TIMEOUT_MS);
//   const lock = await Order.findOneAndUpdate(
//     {
//       _id: order._id,
//       orderType: "preorder",
//       paymentStatus: "PENDING",
//       ...(part === "deposit"
//         ? { invoiceId, depositStatus: "PENDING" }
//         : {
//             balanceInvoiceId: invoiceId,
//             depositStatus: "PAID",
//             balanceStatus: "PENDING",
//             preorderStatus: "ARRIVED",
//           }),
//       $or: [
//         { processingPayment: false },
//         { processingPayment: { $exists: false } },
//         { processingPayment: true, processingStartedAt: { $lt: staleBefore } },
//         { processingPayment: true, processingStartedAt: null },
//         { processingPayment: true, processingStartedAt: { $exists: false } },
//       ],
//     },
//     { $set: { processingPayment: true, processingStartedAt: now } },
//     { new: true },
//   );
//   if (!lock) {
//     const latest = await Order.findById(order._id);
//     const done =
//       part === "deposit"
//         ? latest?.depositStatus === "PAID"
//         : latest?.balanceStatus === "PAID";
//     return {
//       paid: Boolean(done),
//       status:
//         latest?.paymentStatus === "REVIEW_REQUIRED"
//           ? "REVIEW_REQUIRED"
//           : done
//             ? part === "deposit"
//               ? "DEPOSIT_PAID"
//               : "FULLY_PAID"
//             : "PENDING",
//       part,
//     };
//   }

//   const match = {
//     _id: order._id,
//     orderType: "preorder",
//     paymentStatus: "PENDING",
//     processingPayment: true,
//     processingStartedAt: now,
//     ...(part === "deposit"
//       ? { invoiceId, depositStatus: "PENDING" }
//       : {
//           balanceInvoiceId: invoiceId,
//           depositStatus: "PAID",
//           balanceStatus: "PENDING",
//           preorderStatus: "ARRIVED",
//         }),
//   };
//   const changes =
//     part === "deposit"
//       ? {
//           depositStatus: "PAID",
//           depositPaidAt: now,
//           processingPayment: false,
//           processingStartedAt: null,
//           paymentError: "",
//         }
//       : {
//           balanceStatus: "PAID",
//           balancePaidAt: now,
//           paymentStatus: "PAID",
//           paidAt: now,
//           processingPayment: false,
//           processingStartedAt: null,
//           paymentError: "",
//         };

//   try {
//     const updated = await Order.updateOne(match, { $set: changes });
//     if (updated.modifiedCount !== 1)
//       throw new Error("PREORDER_PAYMENT_UPDATE_FAILED");
//     return {
//       paid: true,
//       status: part === "deposit" ? "DEPOSIT_PAID" : "FULLY_PAID",
//       part,
//     };
//   } catch (error) {
//     await Order.updateOne(
//       { _id: order._id, processingPayment: true, processingStartedAt: now },
//       {
//         $set: {
//           processingPayment: false,
//           processingStartedAt: null,
//           paymentError: "PREORDER_PAYMENT_UPDATE_FAILED",
//         },
//       },
//     );
//     throw error;
//   }
// }







import "server-only";

import { connectDB } from "@/src/lib/mongodb";
import { getQpayToken } from "@/src/lib/qpay";
import Order from "@/src/models/shop/Order";

const LOCK_TIMEOUT_MS = 2 * 60 * 1000;

type QPayRow = {
  payment_status?: string;
  payment_amount?: number | string;
};

type QPayCheck = {
  rows?: QPayRow[];
};

type PaymentPart = "deposit" | "balance";

function paidTotal(rows: QPayRow[]): number | null {
  let sum = 0;

  for (const row of rows) {
    if (row.payment_status !== "PAID") continue;

    if (
      row.payment_amount === undefined ||
      row.payment_amount === null ||
      row.payment_amount === ""
    ) {
      return null;
    }

    const amount = Number(row.payment_amount);

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return null;
    }

    sum += amount;

    if (!Number.isSafeInteger(sum)) {
      return null;
    }
  }

  return sum;
}

export async function verifyPreorderPayment(invoiceId: string) {
  if (
    typeof invoiceId !== "string" ||
    !invoiceId.trim()
  ) {
    throw new Error("INVALID_INVOICE_ID");
  }

  await connectDB();

  const order = await Order.findOne({
    orderType: "preorder",
    $or: [
      { invoiceId },
      { balanceInvoiceId: invoiceId },
    ],
  });

  if (!order) {
    throw new Error("PREORDER_NOT_FOUND");
  }

  const part: PaymentPart =
    order.invoiceId === invoiceId
      ? "deposit"
      : "balance";

  const alreadyPaid =
    part === "deposit"
      ? order.depositStatus === "PAID"
      : order.balanceStatus === "PAID";

  if (order.paymentStatus === "REVIEW_REQUIRED") {
    return {
      paid: false,
      status: "REVIEW_REQUIRED",
      part,
    };
  }

  if (alreadyPaid) {
    return {
      paid: true,
      status:
        part === "deposit"
          ? "DEPOSIT_PAID"
          : "FULLY_PAID",
      part,
    };
  }

  const token = await getQpayToken();

  const response = await fetch(
    "https://merchant.qpay.mn/v2/payment/check",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        object_type: "INVOICE",
        object_id: invoiceId,
      }),
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("QPAY_CHECK_FAILED");
  }

  const result = (await response.json()) as QPayCheck;

  if (!Array.isArray(result.rows)) {
    throw new Error("INVALID_QPAY_RESPONSE");
  }

  const paidRows = result.rows.filter(
    (row) => row.payment_status === "PAID"
  );

  if (!paidRows.length) {
    return {
      paid: false,
      status: "PENDING",
      part,
    };
  }

  const expectedAmount =
    part === "deposit"
      ? order.depositAmount
      : order.remainingAmount;

  const actualAmount = paidTotal(paidRows);

  const invalidAmount =
    !Number.isSafeInteger(expectedAmount) ||
    expectedAmount <= 0 ||
    actualAmount !== expectedAmount;

  if (invalidAmount) {
    await Order.updateOne(
      {
        _id: order._id,
        orderType: "preorder",
        paymentStatus: {
          $ne: "PAID",
        },
      },
      {
        $set: {
          paymentStatus: "REVIEW_REQUIRED",
          paymentError:
            actualAmount === null
              ? "QPAY_AMOUNT_UNVERIFIED"
              : "QPAY_AMOUNT_MISMATCH",
        },
      }
    );

    return {
      paid: false,
      status: "REVIEW_REQUIRED",
      part,
    };
  }

  // Цуцлагдсан захиалгын төлбөрийг
  // автоматаар баталгаажуулахгүй.
  if (
    order.paymentStatus === "CANCELLED" ||
    order.preorderStatus === "CANCELLED" ||
    order.paymentStatus === "REVIEW_REQUIRED"
  ) {
    await Order.updateOne(
      {
        _id: order._id,
        orderType: "preorder",
        paymentStatus: {
          $ne: "PAID",
        },
      },
      {
        $set: {
          paymentStatus: "REVIEW_REQUIRED",
          paymentError: "PAYMENT_ON_BLOCKED_PREORDER",
        },
      }
    );

    return {
      paid: false,
      status: "REVIEW_REQUIRED",
      part,
    };
  }

  // Үлдэгдэл төлбөрийг зөвхөн
  // урьдчилгаа төлөгдөж, бараа ирсний
  // дараа баталгаажуулна.
  if (
    part === "balance" &&
    (
      order.depositStatus !== "PAID" ||
      order.preorderStatus !== "ARRIVED" ||
      order.balanceStatus !== "PENDING"
    )
  ) {
    await Order.updateOne(
      {
        _id: order._id,
        orderType: "preorder",
        paymentStatus: {
          $ne: "PAID",
        },
      },
      {
        $set: {
          paymentStatus: "REVIEW_REQUIRED",
          paymentError:
            "BALANCE_PAYMENT_OUT_OF_SEQUENCE",
        },
      }
    );

    return {
      paid: false,
      status: "REVIEW_REQUIRED",
      part,
    };
  }

  const now = new Date();

  const staleBefore = new Date(
    now.getTime() - LOCK_TIMEOUT_MS
  );

  // Давхар баталгаажуулалтаас хамгаалах lock.
  const lock = await Order.findOneAndUpdate(
    {
      _id: order._id,
      orderType: "preorder",
      paymentStatus: "PENDING",

      ...(part === "deposit"
        ? {
            invoiceId,
            depositStatus: "PENDING",
          }
        : {
            balanceInvoiceId: invoiceId,
            depositStatus: "PAID",
            balanceStatus: "PENDING",
            preorderStatus: "ARRIVED",
          }),

      $or: [
        { processingPayment: false },
        { processingPayment: { $exists: false } },
        {
          processingPayment: true,
          processingStartedAt: {
            $lt: staleBefore,
          },
        },
        {
          processingPayment: true,
          processingStartedAt: null,
        },
        {
          processingPayment: true,
          processingStartedAt: {
            $exists: false,
          },
        },
      ],
    },
    {
      $set: {
        processingPayment: true,
        processingStartedAt: now,
      },
    },
    { new: true }
  );

  if (!lock) {
    const latest = await Order.findById(order._id);

    const done =
      part === "deposit"
        ? latest?.depositStatus === "PAID"
        : latest?.balanceStatus === "PAID";

    const reviewRequired =
      latest?.paymentStatus === "REVIEW_REQUIRED";

    return {
      paid: !reviewRequired && Boolean(done),
      status: reviewRequired
        ? "REVIEW_REQUIRED"
        : done
          ? part === "deposit"
            ? "DEPOSIT_PAID"
            : "FULLY_PAID"
          : "PENDING",
      part,
    };
  }

  const match = {
    _id: order._id,
    orderType: "preorder",
    paymentStatus: "PENDING",
    processingPayment: true,
    processingStartedAt: now,

    ...(part === "deposit"
      ? {
          invoiceId,
          depositStatus: "PENDING",
        }
      : {
          balanceInvoiceId: invoiceId,
          depositStatus: "PAID",
          balanceStatus: "PENDING",
          preorderStatus: "ARRIVED",
        }),
  };

  const changes =
    part === "deposit"
      ? {
          depositStatus: "PAID",
          depositPaidAt: now,
          processingPayment: false,
          processingStartedAt: null,
          paymentError: "",
        }
      : {
          balanceStatus: "PAID",
          balancePaidAt: now,
          paymentStatus: "PAID",
          paidAt: now,
          processingPayment: false,
          processingStartedAt: null,
          paymentError: "",
        };

  try {
    const updated = await Order.updateOne(
      match,
      {
        $set: changes,
      }
    );

    if (updated.modifiedCount !== 1) {
      throw new Error(
        "PREORDER_PAYMENT_UPDATE_FAILED"
      );
    }

    return {
      paid: true,
      status:
        part === "deposit"
          ? "DEPOSIT_PAID"
          : "FULLY_PAID",
      part,
    };
  } catch (error) {
    await Order.updateOne(
      {
        _id: order._id,
        processingPayment: true,
        processingStartedAt: now,
      },
      {
        $set: {
          processingPayment: false,
          processingStartedAt: null,
          paymentError:
            "PREORDER_PAYMENT_UPDATE_FAILED",
        },
      }
    );

    throw error;
  }
}
