
import "server-only";

import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import { getQpayToken } from "@/src/lib/qpay";
import Order from "@/src/models/shop/Order";
import Product from "@/src/models/shop/Product";

type QPayCheck = {
  rows?: { payment_status?: string }[];
};

export async function verifyShopPayment(invoiceId: string) {
  await connectDB();

  const order = await Order.findOne({ invoiceId });

  if (!order) throw new Error("ORDER_NOT_FOUND");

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

  const paid = (result.rows || []).some(
    (row) => row.payment_status === "PAID"
  );

  if (!paid) {
    return { paid: false, status: "PENDING" };
  }

  // Зөвхөн нэг процесс төлбөр боловсруулах эрх авна.
  const locked = await Order.findOneAndUpdate(
    {
      _id: order._id,
      paymentStatus: "PENDING",
      processingPayment: false,
    },
    { $set: { processingPayment: true } },
    { new: true }
  );

  if (!locked) {
    const latest = await Order.findById(order._id);

    return {
      paid: latest?.paymentStatus === "PAID",
      status: latest?.paymentStatus || "PENDING",
    };
  }

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const current = await Order.findById(order._id).session(session);

      if (!current || current.paymentStatus !== "PENDING") return;

      // Бүх барааны үлдэгдлийг нэг transaction-д шалгаж хасна.
      for (const item of current.items) {
        const updated = await Product.updateOne(
          {
            _id: item.productId,
            active: true,
            stock: { $gte: item.quantity },
          },
          { $inc: { stock: -item.quantity } },
          { session }
        );

        if (updated.modifiedCount !== 1) {
          throw new Error("INSUFFICIENT_STOCK");
        }
      }

      await Order.updateOne(
        { _id: current._id, paymentStatus: "PENDING" },
        {
          $set: {
            paymentStatus: "PAID",
            paidAt: new Date(),
            stockDeducted: true,
            processingPayment: false,
            paymentError: "",
          },
        },
        { session }
      );
    });

    return { paid: true, status: "PAID" };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "PAYMENT_PROCESSING_FAILED";

    // Мөнгө төлөгдсөн ч барааны үлдэгдэл хүрэхгүй бол
    // админ шийдвэрлэх шаардлагатай.
    await Order.updateOne(
      { _id: order._id, paymentStatus: "PENDING" },
      {
        $set: {
          paymentStatus:
            message === "INSUFFICIENT_STOCK"
              ? "REVIEW_REQUIRED"
              : "PENDING",
          processingPayment: false,
          paymentError: message,
        },
      }
    );

    if (message === "INSUFFICIENT_STOCK") {
      return { paid: true, status: "REVIEW_REQUIRED" };
    }

    throw error;
  } finally {
    await session.endSession();
  }
}
