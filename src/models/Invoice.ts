// import mongoose from "mongoose";

// const InvoiceSchema = new mongoose.Schema({
//   invoiceId: String,
//   userId: String, // 🔥 ADD
//   months: Number,
//   senderInvoiceNo: { type: String }, // optional (байвал сайн)
//   paid: { type: Boolean, default: false },
//   paidAt: { type: Date },
// });

// export default mongoose.models.Invoice ||
//   mongoose.model("Invoice", InvoiceSchema);




import mongoose from "mongoose";

const InvoiceSchema = new mongoose.Schema({
  invoiceId: {
    type: String,
    required: true,
    unique: true,
  },

  userId: {
    type: String,
    required: true,
  },

  months: {
    type: Number,
    required: true,
  },

  senderInvoiceNo: {
    type: String,
    required: true,
  },

  paid: {
    type: Boolean,
    default: false,
  },

  paidAt: {
    type: Date,
  },

  // ✅ PRO эрхийг хэдийн өгсөн эсэх
  proGranted: {
    type: Boolean,
    default: false,
  },

  proGrantedAt: {
    type: Date,
  },
});

export default mongoose.models.Invoice ||
  mongoose.model("Invoice", InvoiceSchema);