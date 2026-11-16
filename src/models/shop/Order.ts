// import { Schema, models, model } from "mongoose";

// const OrderItemSchema = new Schema(
//   {
//     productId: {
//       type: Schema.Types.ObjectId,
//       ref: "ShopProduct",
//       required: true,
//     },
//     variantId: {
//       type: Schema.Types.ObjectId,
//       default: null,
//     },
//     color: { type: String, default: "" },
//     size: { type: String, default: "" },
//     name: { type: String, required: true },
//     image: { type: String, default: "" },
//     price: { type: Number, required: true, min: 0 },
//     quantity: { type: Number, required: true, min: 1 },
//   },
//   { _id: false }
// );

// const OrderSchema = new Schema(
//   {
//     items: {
//       type: [OrderItemSchema],
//       required: true,
//     },

//     customer: {
//       name: { type: String, required: true },
//       phone: { type: String, required: true },
//       address: { type: String, required: true },
//       note: { type: String, default: "" },
//     },

//     deliveryMethod: {
//       type: String,
//       enum: ["pickup", "delivery"],
//       default: "delivery",
//     },

//     subtotal: {
//       type: Number,
//       required: true,
//       min: 0,
//     },
//     deliveryFee: {
//       type: Number,
//       default: 0,
//       min: 0,
//     },
//     total: {
//       type: Number,
//       required: true,
//       min: 0,
//     },

//     paymentStatus: {
//       type: String,
//       enum: [
//         "PENDING",
//         "PAID",
//         "CANCELLED",
//         "REVIEW_REQUIRED",
//       ],
//       default: "PENDING",
//     },

//     deliveryStatus: {
//       type: String,
//       enum: [
//         "PENDING",
//         "PREPARING",
//         "SHIPPING",
//         "DELIVERED",
//       ],
//       default: "PENDING",
//     },

//     invoiceId: { type: String, default: "" },
//     senderInvoiceNo: { type: String, default: "" },
//     qrText: { type: String, default: "" },
//     qrImage: { type: String, default: "" },
//     qpayUrl: { type: String, default: "" },

//     qpayUrls: {
//       type: [
//         {
//           name: String,
//           description: String,
//           logo: String,
//           link: String,
//         },
//       ],
//       default: [],
//     },

//     paidAt: { type: Date, default: null },
//     deliveredAt: { type: Date, default: null },

//     stockDeducted: {
//       type: Boolean,
//       default: false,
//     },
// processingPayment: {
//   type: Boolean,
//   default: false,
// },
// processingStartedAt: {
//   type: Date,
//   default: null,
// },
// paymentError: {
//   type: String,
//   default: "",
// },
//   },
//   { timestamps: true }
// );

// OrderSchema.index(
//   { invoiceId: 1 },
//   {
//     unique: true,
//     partialFilterExpression: {
//       invoiceId: { $type: "string", $gt: "" },
//     },
//   }
// );

// OrderSchema.index(
//   { senderInvoiceNo: 1 },
//   {
//     unique: true,
//     partialFilterExpression: {
//       senderInvoiceNo: { $type: "string", $gt: "" },
//     },
//   }
// );

// OrderSchema.index({
//   paymentStatus: 1,
//   createdAt: -1,
// });

// export default models.ShopOrder ||
//   model("ShopOrder", OrderSchema);

import { Schema, models, model } from "mongoose";

const OrderItemSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "ShopProduct",
      required: true,
    },
    variantId: { type: Schema.Types.ObjectId, default: null },
    color: { type: String, default: "" },
    size: { type: String, default: "" },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const QpayLinkSchema = new Schema(
  { name: String, description: String, logo: String, link: String },
  { _id: false },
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
    deliveryMethod: {
      type: String,
      enum: ["pickup", "delivery"],
      default: "delivery",
    },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },

    // Хуучин захиалгууд regular гэж тооцогдоно.
    orderType: {
      type: String,
      enum: ["regular", "preorder"],
      default: "regular",
    },
    // Preorder-ийн нийт төлбөрөөс эхний invoice-д төлөх дүн.
    depositAmount: { type: Number, default: 0, min: 0 },
    remainingAmount: { type: Number, default: 0, min: 0 },
    depositStatus: {
      type: String,
      enum: ["PENDING", "PAID"],
      default: "PENDING",
    },
    balanceStatus: {
      type: String,
      enum: ["NOT_DUE", "PENDING", "PAID"],
      default: "NOT_DUE",
    },
    preorderStatus: {
      type: String,
      enum: ["ORDERED", "SOURCING", "ARRIVED", "COMPLETED", "CANCELLED"],
      default: "ORDERED",
    },
    depositPaidAt: { type: Date, default: null },
    balancePaidAt: { type: Date, default: null },
    arrivedAt: { type: Date, default: null },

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

    // Эхний invoice (regular = бүтэн дүн, preorder = урьдчилгаа)
    invoiceId: { type: String, default: "" },
    senderInvoiceNo: { type: String, default: "" },
    qrText: { type: String, default: "" },
    qrImage: { type: String, default: "" },
    qpayUrl: { type: String, default: "" },
    qpayUrls: { type: [QpayLinkSchema], default: [] },

    balancePaymentTokenHash: {
      type: String,
      default: "",
      select: false,
    },

    balancePaymentTokenCreatedAt: {
      type: Date,
      default: null,
    },

    // Preorder-ийн хоёр дахь 50%-ийн тусдаа QPay invoice.
    balanceInvoiceId: { type: String, default: "" },
    balanceSenderInvoiceNo: { type: String, default: "" },
    balanceQrText: { type: String, default: "" },
    balanceQrImage: { type: String, default: "" },
    balanceQpayUrl: { type: String, default: "" },
    balanceQpayUrls: { type: [QpayLinkSchema], default: [] },


    paidAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
    stockDeducted: { type: Boolean, default: false },
    processingPayment: { type: Boolean, default: false },
    processingStartedAt: { type: Date, default: null },
    paymentError: { type: String, default: "" },
  },
  { timestamps: true },
);

for (const field of [
  "invoiceId",
  "senderInvoiceNo",
  "balanceInvoiceId",
  "balanceSenderInvoiceNo",
]) {
  OrderSchema.index(
    { [field]: 1 },
    {
      unique: true,
      partialFilterExpression: { [field]: { $type: "string", $gt: "" } },
    },
  );
}

OrderSchema.index({ paymentStatus: 1, createdAt: -1 });
OrderSchema.index({ orderType: 1, preorderStatus: 1, createdAt: -1 });

export default models.ShopOrder || model("ShopOrder", OrderSchema);
