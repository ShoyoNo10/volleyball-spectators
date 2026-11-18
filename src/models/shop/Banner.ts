
import mongoose, { Schema, models, model } from "mongoose";

const BannerSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    subtitle: {
      type: String,
      default: "",
      maxlength: 240,
    },
    buttonText: {
      type: String,
      default: "Бараа үзэх",
      maxlength: 40,
    },
    image: {
      type: String,
      required: true,
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: "ShopProduct",
      required: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

export default models.ShopBanner ||
  model("ShopBanner", BannerSchema);
