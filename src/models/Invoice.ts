// import mongoose from "mongoose";

// const InvoiceSchema = new mongoose.Schema({
//   invoiceId: String,
//   userId: String,   // 🔥 ADD
//   months: Number,
// });

// export default mongoose.models.Invoice ||
//   mongoose.model("Invoice", InvoiceSchema);

import mongoose from "mongoose";

const InvoiceSchema = new mongoose.Schema({
  invoiceId: String,
  userId: String, // 🔥 ADD
  months: Number,
  senderInvoiceNo: { type: String }, // optional (байвал сайн)
  paid: { type: Boolean, default: false },
  paidAt: { type: Date },
});

export default mongoose.models.Invoice ||
  mongoose.model("Invoice", InvoiceSchema);
