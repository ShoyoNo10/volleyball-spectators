import { Schema, models, model } from "mongoose";

const ReviewSchema = new Schema(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "ShopOrder", required: true },
    productId: {
      type: Schema.Types.ObjectId,
      ref: "ShopProduct",
      required: true,
    },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: Number.isInteger,
    },
    comment: { type: String, default: "", trim: true, maxlength: 1000 },
  },
  { timestamps: true },
);
ReviewSchema.index({ orderId: 1, productId: 1, userId: 1 }, { unique: true });
ReviewSchema.index({ productId: 1, createdAt: -1 });
export default models.ShopReview || model("ShopReview", ReviewSchema);
