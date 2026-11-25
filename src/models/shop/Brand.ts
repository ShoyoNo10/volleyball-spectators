
import { Schema, models, model } from "mongoose";

const BrandSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    image: {
      type: String,
      default: "",
    },

    active: {
      type: Boolean,
      default: true,
    },

    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

BrandSchema.index({ slug: 1 }, { unique: true });
BrandSchema.index({ active: 1, sortOrder: 1 });

export default models.ShopBrand ||
  model("ShopBrand", BrandSchema);













  