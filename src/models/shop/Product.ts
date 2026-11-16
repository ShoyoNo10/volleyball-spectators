




import mongoose, { Schema, models, model } from "mongoose";

// ========================================
// PRODUCT VARIANT
// ========================================

const VariantSchema = new Schema(
  {
    color: {
      type: String,
      default: "",
      trim: true,
    },

    size: {
      type: String,
      default: "",
      trim: true,
    },

    stock: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },

    // null = үндсэн барааны үнэ
    price: {
      type: Number,
      default: null,
      min: 0,
    },
  },
  { _id: true }
);

// ========================================
// PRODUCT
// ========================================

const ProductSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    // Үндсэн үнэ
    price: {
      type: Number,
      required: true,
      min: 0,
    },

    // Хямдарсан үнэ, null бол хямдралгүй
    salePrice: {
      type: Number,
      default: null,
      min: 0,
    },

    // Нийт үлдэгдэл
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Гутал, өмсгөл, бөмбөг гэх мэт
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "ShopCategory",
      required: true,
    },

    // Mizuno, ASICS гэх мэт
    // Брэндгүй бараа байж болно
    brandId: {
      type: Schema.Types.ObjectId,
      ref: "ShopBrand",
      default: null,
    },

    quality: {
      type: String,
      enum: ["original", "master_copy", "other"],
      default: "original",
    },

    images: {
      type: [String],
      default: [],
    },

    realImages: {
      type: [String],
      default: [],
    },

    // ====================================
    // BADGES / AVAILABILITY
    // ====================================

    featured: {
      type: Boolean,
      default: false,
    },

    availability: {
      type: String,
      enum: ["in_stock", "preorder"],
      default: "in_stock",
    },

    // ====================================
    // COLOR / SIZE
    // ====================================

    hasColors: {
      type: Boolean,
      default: false,
    },

    hasSizes: {
      type: Boolean,
      default: false,
    },

    colors: {
      type: [String],
      default: [],
    },

    sizes: {
      type: [String],
      default: [],
    },

    variants: {
      type: [VariantSchema],
      default: [],
    },

    active: {
      type: Boolean,
      default: true,
    },

    ratingSum: {
      type: Number,
      default: 0,
    },

    ratingCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// ========================================
// INDEXES
// ========================================

ProductSchema.index({
  categoryId: 1,
  active: 1,
});

ProductSchema.index({
  brandId: 1,
  active: 1,
});

ProductSchema.index({
  name: "text",
  description: "text",
});

export default models.ShopProduct ||
  model("ShopProduct", ProductSchema);
