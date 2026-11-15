
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { connectDB } from "@/src/lib/mongodb";
import { getQpayToken } from "@/src/lib/qpay";
import Product from "@/src/models/shop/Product";
import Order from "@/src/models/shop/Order";

export const runtime = "nodejs";

type CartInput = {
  productId: string;
  quantity: number;
};

type QPayResponse = {
  invoice_id?: string;
  qr_text?: string;
  qr_image?: string;
  qPay_shortUrl?: string;
  urls?: {
    name?: string;
    description?: string;
    logo?: string;
    link?: string;
  }[];
};

export async function POST(req: NextRequest) {
  try {
    const origin = req.headers.get("origin");
    if (origin !== req.nextUrl.origin) {
      return NextResponse.json(
        { error: "Invalid origin" },
        { status: 403 }
      );
    }

    const body = await req.json();

    const customer = body.customer;
    const items = body.items as CartInput[];

    if (
      !customer ||
      typeof customer.name !== "string" ||
      customer.name.trim().length < 2 ||
      customer.name.length > 100 ||
      typeof customer.phone !== "string" ||
      !/^[0-9+()\s-]{8,20}$/.test(customer.phone) ||
      typeof customer.address !== "string" ||
      customer.address.trim().length < 5 ||
      customer.address.length > 500 ||
      (customer.note !== undefined &&
        (typeof customer.note !== "string" ||
          customer.note.length > 1000)) ||
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 30
    ) {
      return NextResponse.json(
        { error: "Захиалгын мэдээлэл буруу" },
        { status: 400 }
      );
    }

    const seen = new Set<string>();

    for (const item of items) {
      if (
        !mongoose.isValidObjectId(item.productId) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 100 ||
        seen.has(item.productId)
      ) {
        return NextResponse.json(
          { error: "Сагсны мэдээлэл буруу" },
          { status: 400 }
        );
      }
      seen.add(item.productId);
    }

    await connectDB();

    const products = await Product.find({
      _id: { $in: items.map((i) => i.productId) },
      active: true,
    }).lean();

    const productMap = new Map(
      products.map((p) => [String(p._id), p])
    );

    const orderItems = [];

    for (const item of items) {
      const product = productMap.get(item.productId);

      if (!product || product.stock < item.quantity) {
        return NextResponse.json(
          { error: "Барааны үлдэгдэл хүрэлцэхгүй байна" },
          { status: 409 }
        );
      }

      orderItems.push({
        productId: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price: product.price,
        quantity: item.quantity,
      });
    }

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    if (!Number.isSafeInteger(subtotal) || subtotal <= 0) {
      return NextResponse.json(
        { error: "Нийт дүн буруу" },
        { status: 400 }
      );
    }

    const deliveryFee = 0;
    const total = subtotal + deliveryFee;

    const senderInvoiceNo = `SHOP-${randomUUID()}`;

    const order = await Order.create({
      items: orderItems,
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        note: (customer.note || "").trim(),
      },
      subtotal,
      deliveryFee,
      total,
      senderInvoiceNo,
      paymentStatus: "PENDING",
    });

    const token = await getQpayToken();

    const baseUrl = process.env.BASE_URL;

    if (!baseUrl) {
      throw new Error("BASE_URL missing");
    }

    const callbackUrl =
      `${baseUrl.replace(/\/$/, "")}/api/shop/payment/callback` +
      `?sender=${encodeURIComponent(senderInvoiceNo)}`;

    const qpayRes = await fetch(
      "https://merchant.qpay.mn/v2/invoice",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          invoice_code: process.env.QPAY_INVOICE_CODE,
          sender_invoice_no: senderInvoiceNo,
          invoice_receiver_code: "terminal",
          invoice_description: `VolleyLive Shop #${order._id}`,
          amount: total,
          callback_url: callbackUrl,
        }),
      }
    );

    const data = (await qpayRes.json()) as QPayResponse;

    if (!qpayRes.ok || !data.invoice_id) {
      await Order.updateOne(
        { _id: order._id },
        { $set: { paymentStatus: "CANCELLED" } }
      );

      return NextResponse.json(
        { error: "QPay invoice үүсгэж чадсангүй" },
        { status: 502 }
      );
    }

    await Order.updateOne(
      { _id: order._id },
      {
        $set: {
          invoiceId: data.invoice_id,
          qrText: data.qr_text || "",
          qrImage: data.qr_image || "",
          qpayUrl: data.qPay_shortUrl || "",
          qpayUrls: data.urls || [],
        },
      }
    );

    return NextResponse.json({
      orderId: String(order._id),
      invoiceId: data.invoice_id,
      qrText: data.qr_text || "",
      qrImage: data.qr_image || "",
      url: data.qPay_shortUrl || "",
      urls: data.urls || [],
      amount: total,
      status: "PENDING",
    });
  } catch (error) {
    console.error("SHOP CREATE PAYMENT:", error);

    return NextResponse.json(
      { error: "Захиалга үүсгэхэд алдаа гарлаа" },
      { status: 500 }
    );
  }
}
