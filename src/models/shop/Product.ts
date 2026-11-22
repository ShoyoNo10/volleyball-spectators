import mongoose, { Schema, models, model } from "mongoose";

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
    playerName: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
    price: {
      type: Number,
      default: null,
      min: 0,
    },
  },
  { _id: true },
);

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
    description2: {
  type: String,
  default: "",
  maxlength: 20000,
},
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    salePrice: {
      type: Number,
      default: null,
      min: 0,
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "ShopCategory",
      required: true,
    },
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
    featured: {
      type: Boolean,
      default: false,
    },
    availability: {
      type: String,
      enum: ["in_stock", "preorder"],
      default: "in_stock",
    },

    // Өнгө
    hasColors: {
      type: Boolean,
      default: false,
    },
    colors: {
      type: [String],
      default: [],
    },

    // Размер
    hasSizes: {
      type: Boolean,
      default: false,
    },
    sizes: {
      type: [String],
      default: [],
    },

    // Тоглогчийн нэр (заавал биш)
    hasPlayerNames: {
      type: Boolean,
      default: false,
    },
    playerNames: {
      type: [String],
      default: [],
      validate: {
        validator: (names: string[]) =>
          names.length <= 100 &&
          names.every(
            (name) =>
              typeof name === "string" &&
              name.trim().length > 0 &&
              name.length <= 100,
          ) &&
          new Set(names.map((name) => name.trim().toLowerCase())).size ===
            names.length,
        message: "Тоглогчийн нэрс буруу эсвэл давхардсан байна",
      },
    },

    // Өнгө + размерын үлдэгдэл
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
  { timestamps: true },
);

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

export default models.ShopProduct || model("ShopProduct", ProductSchema);
