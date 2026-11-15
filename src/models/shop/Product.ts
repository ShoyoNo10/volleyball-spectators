
import mongoose, { Schema, models, model } from "mongoose";

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "ShopCategory",
      required: true,
    },
    quality: {
      type: String,
      enum: ["original", "master_copy", "other"],
      default: "original",
    },
    images: { type: [String], default: [] },
    realImages: { type: [String], default: [] },
    active: { type: Boolean, default: true },
    ratingSum: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ProductSchema.index({ categoryId: 1, active: 1 });
ProductSchema.index({ name: "text", description: "text" });

export default models.ShopProduct ||
  model("ShopProduct", ProductSchema);
