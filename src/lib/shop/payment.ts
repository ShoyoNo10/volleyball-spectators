



// import "server-only";

// import mongoose from "mongoose";
// import { connectDB } from "@/src/lib/mongodb";
// import { getQpayToken } from "@/src/lib/qpay";
// import Order from "@/src/models/shop/Order";
// import Product from "@/src/models/shop/Product";

// type QPayCheck = {
//   rows?: {
//     payment_status?: string;
//   }[];
// };

// export async function verifyShopPayment(invoiceId: string) {
//   await connectDB();

//   const order = await Order.findOne({ invoiceId });

//   if (!order) {
//     throw new Error("ORDER_NOT_FOUND");
//   }

//   if (order.paymentStatus === "PAID") {
//     return { paid: true, status: "PAID" };
//   }

//   const token = await getQpayToken();

//   const response = await fetch(
//     "https://merchant.qpay.mn/v2/payment/check",
//     {
//       method: "POST",
//       headers: {
//         Authorization: `Bearer ${token}`,
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         object_type: "INVOICE",
//         object_id: invoiceId,
//       }),
//       cache: "no-store",
//     }
//   );

//   if (!response.ok) {
//     throw new Error("QPAY_CHECK_FAILED");
//   }

//   const result = (await response.json()) as QPayCheck;

//   const paid = (result.rows || []).some(
//     (row) => row.payment_status === "PAID"
//   );

//   if (!paid) {
//     return {
//       paid: false,
//       status: order.paymentStatus,
//     };
//   }

//   if (order.paymentStatus === "REVIEW_REQUIRED") {
//     return {
//       paid: true,
//       status: "REVIEW_REQUIRED",
//     };
//   }

//   // Нэг төлбөрийг олон процесс зэрэг боловсруулахгүй.
//   const locked = await Order.findOneAndUpdate(
//     {
//       _id: order._id,
//       paymentStatus: "PENDING",
//       processingPayment: false,
//     },
//     {
//       $set: { processingPayment: true },
//     },
//     { new: true }
//   );

//   if (!locked) {
//     const latest = await Order.findById(order._id);

//     return {
//       paid:
//         latest?.paymentStatus === "PAID" ||
//         latest?.paymentStatus === "REVIEW_REQUIRED",
//       status: latest?.paymentStatus || "PENDING",
//     };
//   }

//   const session = await mongoose.startSession();

//   try {
//     await session.withTransaction(async () => {
//       const current = await Order.findById(
//         order._id
//       ).session(session);

//       if (
//         !current ||
//         current.paymentStatus !== "PENDING" ||
//         current.stockDeducted === true
//       ) {
//         throw new Error("ORDER_NOT_PROCESSABLE");
//       }

//       for (const item of current.items) {
//         const quantity = item.quantity;

//         if (
//           !Number.isSafeInteger(quantity) ||
//           quantity < 1
//         ) {
//           throw new Error("INVALID_ORDER_ITEM");
//         }

//         if (item.variantId) {
//           // Тухайн өнгө / размерын үлдэгдэл шалгана.
//           const updated = await Product.updateOne(
//             {
//               _id: item.productId,
//               active: true,
//               stock: { $gte: quantity },
//               variants: {
//                 $elemMatch: {
//                   _id: item.variantId,
//                   stock: { $gte: quantity },
//                 },
//               },
//             },
//             {
//               $inc: {
//                 stock: -quantity,
//                 "variants.$.stock": -quantity,
//               },
//             },
//             { session }
//           );

//           if (updated.modifiedCount !== 1) {
//             throw new Error("INSUFFICIENT_STOCK");
//           }
//         } else {
//           // Өнгө, размергүй хуучин бараа.
//           const updated = await Product.updateOne(
//             {
//               _id: item.productId,
//               active: true,
//               hasColors: { $ne: true },
//               hasSizes: { $ne: true },
//               stock: { $gte: quantity },
//             },
//             {
//               $inc: {
//                 stock: -quantity,
//               },
//             },
//             { session }
//           );

//           if (updated.modifiedCount !== 1) {
//             throw new Error("INSUFFICIENT_STOCK");
//           }
//         }
//       }

//       const updatedOrder = await Order.updateOne(
//         {
//           _id: current._id,
//           paymentStatus: "PENDING",
//           stockDeducted: false,
//         },
//         {
//           $set: {
//             paymentStatus: "PAID",
//             paidAt: new Date(),
//             stockDeducted: true,
//             processingPayment: false,
//             paymentError: "",
//           },
//         },
//         { session }
//       );

//       if (updatedOrder.modifiedCount !== 1) {
//         throw new Error("ORDER_UPDATE_FAILED");
//       }
//     });

//     return {
//       paid: true,
//       status: "PAID",
//     };
//   } catch (error) {
//     const message =
//       error instanceof Error
//         ? error.message
//         : "PAYMENT_PROCESSING_FAILED";

//     await Order.updateOne(
//       {
//         _id: order._id,
//         paymentStatus: "PENDING",
//       },
//       {
//         $set: {
//           paymentStatus:
//             message === "INSUFFICIENT_STOCK"
//               ? "REVIEW_REQUIRED"
//               : "PENDING",
//           processingPayment: false,
//           paymentError: message,
//         },
//       }
//     );

//     if (message === "INSUFFICIENT_STOCK") {
//       return {
//         paid: true,
//         status: "REVIEW_REQUIRED",
//       };
//     }

//     throw error;
//   } finally {
//     await session.endSession();
//   }
// }





import "server-only";

import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import { getQpayToken } from "@/src/lib/qpay";
import Order from "@/src/models/shop/Order";
import Product from "@/src/models/shop/Product";

const LOCK_TIMEOUT_MS = 2 * 60 * 1000;

type QPayRow = {
  payment_status?: string;
  payment_amount?: number | string;
};

type QPayCheck = {
  rows?: QPayRow[];
};

function getPaidAmount(rows: QPayRow[]) {
  let total = 0;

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

    if (
      !Number.isSafeInteger(amount) ||
      amount <= 0
    ) {
      return null;
    }

    total += amount;

    if (!Number.isSafeInteger(total)) {
      return null;
    }
  }

  return total;
}

export async function verifyShopPayment(
  invoiceId: string
) {
  await connectDB();

  const order = await Order.findOne({ invoiceId });

  if (!order) {
    throw new Error("ORDER_NOT_FOUND");
  }

  if (order.paymentStatus === "PAID") {
    return { paid: true, status: "PAID" };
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

  if (paidRows.length === 0) {
    return {
      paid: false,
      status: order.paymentStatus,
    };
  }

  if (order.paymentStatus === "REVIEW_REQUIRED") {
    return {
      paid: true,
      status: "REVIEW_REQUIRED",
    };
  }

  // Цуцлагдсан захиалгад мөнгө орсон бол
  // автоматаар барааны үлдэгдэл хасахгүй.
  if (order.paymentStatus === "CANCELLED") {
    await Order.updateOne(
      {
        _id: order._id,
        paymentStatus: "CANCELLED",
      },
      {
        $set: {
          paymentStatus: "REVIEW_REQUIRED",
          paymentError: "PAYMENT_ON_CANCELLED_ORDER",
        },
      }
    );

    return {
      paid: true,
      status: "REVIEW_REQUIRED",
    };
  }

  const paidAmount = getPaidAmount(paidRows);

  // QPay-ийн дүн тодорхойгүй эсвэл зөрсөн
  // тохиолдолд автоматаар баталгаажуулахгүй.
  if (
    paidAmount === null ||
    paidAmount !== order.total
  ) {
    await Order.updateOne(
      {
        _id: order._id,
        paymentStatus: "PENDING",
      },
      {
        $set: {
          paymentStatus: "REVIEW_REQUIRED",
          paymentError:
            paidAmount === null
              ? "QPAY_AMOUNT_UNVERIFIED"
              : "QPAY_AMOUNT_MISMATCH",
          processingPayment: false,
          processingStartedAt: null,
        },
      }
    );

    return {
      paid: true,
      status: "REVIEW_REQUIRED",
    };
  }

  const now = new Date();

  const staleBefore = new Date(
    now.getTime() - LOCK_TIMEOUT_MS
  );

  // Нэг захиалгыг нэг процесс боловсруулна.
  // Хугацаа хэтэрсэн lock-ийг дахин авах боломжтой.
  const locked = await Order.findOneAndUpdate(
    {
      _id: order._id,
      paymentStatus: "PENDING",
      $or: [
        { processingPayment: false },
        {
          processingPayment: true,
          processingStartedAt: { $lt: staleBefore },
        },
        {
          processingPayment: true,
          processingStartedAt: null,
        },
        {
          processingPayment: true,
          processingStartedAt: { $exists: false },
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

  if (!locked) {
    const latest = await Order.findById(order._id);

    return {
      paid:
        latest?.paymentStatus === "PAID" ||
        latest?.paymentStatus === "REVIEW_REQUIRED",
      status: latest?.paymentStatus || "PENDING",
    };
  }

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const current = await Order.findById(
        order._id
      ).session(session);

      if (
        !current ||
        current.paymentStatus !== "PENDING" ||
        current.stockDeducted === true ||
        current.processingPayment !== true ||
        current.processingStartedAt?.getTime() !==
          now.getTime()
      ) {
        throw new Error("ORDER_NOT_PROCESSABLE");
      }

      for (const item of current.items) {
        const quantity = item.quantity;

        if (
          !Number.isSafeInteger(quantity) ||
          quantity < 1
        ) {
          throw new Error("INVALID_ORDER_ITEM");
        }

        if (item.variantId) {
          const updated = await Product.updateOne(
            {
              _id: item.productId,
              active: true,
              stock: { $gte: quantity },
              variants: {
                $elemMatch: {
                  _id: item.variantId,
                  stock: { $gte: quantity },
                },
              },
            },
            {
              $inc: {
                stock: -quantity,
                "variants.$.stock": -quantity,
              },
            },
            { session }
          );

          if (updated.modifiedCount !== 1) {
            throw new Error("INSUFFICIENT_STOCK");
          }
        } else {
          const updated = await Product.updateOne(
            {
              _id: item.productId,
              active: true,
              hasColors: { $ne: true },
              hasSizes: { $ne: true },
              stock: { $gte: quantity },
            },
            {
              $inc: { stock: -quantity },
            },
            { session }
          );

          if (updated.modifiedCount !== 1) {
            throw new Error("INSUFFICIENT_STOCK");
          }
        }
      }

      const updatedOrder = await Order.updateOne(
        {
          _id: current._id,
          paymentStatus: "PENDING",
          stockDeducted: false,
          processingPayment: true,
          processingStartedAt: now,
        },
        {
          $set: {
            paymentStatus: "PAID",
            paidAt: new Date(),
            stockDeducted: true,
            processingPayment: false,
            processingStartedAt: null,
            paymentError: "",
          },
        },
        { session }
      );

      if (updatedOrder.modifiedCount !== 1) {
        throw new Error("ORDER_UPDATE_FAILED");
      }
    });

    return {
      paid: true,
      status: "PAID",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "PAYMENT_PROCESSING_FAILED";

    await Order.updateOne(
      {
        _id: order._id,
        paymentStatus: "PENDING",
        processingPayment: true,
        processingStartedAt: now,
      },
      {
        $set: {
          paymentStatus:
            message === "INSUFFICIENT_STOCK"
              ? "REVIEW_REQUIRED"
              : "PENDING",
          processingPayment: false,
          processingStartedAt: null,
          paymentError: message,
        },
      }
    );

    if (message === "INSUFFICIENT_STOCK") {
      return {
        paid: true,
        status: "REVIEW_REQUIRED",
      };
    }

    throw error;
  } finally {
    await session.endSession();
  }
}
