
import mongoose, { Schema, models, model } from "mongoose";

const OrderItemSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "ShopProduct",
      required: true,
    },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    items: { type: [OrderItemSchema], required: true },
    customer: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      note: { type: String, default: "" },
    },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, default: 0 },
    total: { type: Number, required: true },
    paymentStatus: {
      type: String,
    enum: ["PENDING", "PAID", "CANCELLED", "REVIEW_REQUIRED"],
      default: "PENDING",
    },
    deliveryStatus: {
      type: String,
      enum: ["PENDING", "PREPARING", "SHIPPING", "DELIVERED"],
      default: "PENDING",
    },
    invoiceId: { type: String, default: "" },
    senderInvoiceNo: { type: String, default: "" },
    qrText: { type: String, default: "" },
    qrImage: { type: String, default: "" },
    qpayUrl: { type: String, default: "" },
    qpayUrls: {
      type: [
        {
          name: String,
          description: String,
          logo: String,
          link: String,
        },
      ],
      default: [],
    },
    paidAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
    stockDeducted: { type: Boolean, default: false },
    processingPayment: { type: Boolean, default: false },
paymentError: { type: String, default: "" },
  },
  { timestamps: true }
);

OrderSchema.index(
  { invoiceId: 1 },
  {
    unique: true,
    partialFilterExpression: { invoiceId: { $type: "string", $gt: "" } },
  }
);

OrderSchema.index(
  { senderInvoiceNo: 1 },
  {
    unique: true,
    partialFilterExpression: {
      senderInvoiceNo: { $type: "string", $gt: "" },
    },
  }
);
OrderSchema.index({ paymentStatus: 1, createdAt: -1 });

export default models.ShopOrder || model("ShopOrder", OrderSchema);
