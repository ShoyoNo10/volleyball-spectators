import mongoose, { Schema, models, model } from "mongoose";

export interface IBanner {
  image: string;
  title?: string;
  link?: string;
  active: boolean;
  order: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const BannerSchema = new Schema<IBanner>(
  {
    image: {
      type: String,
      required: true,
      trim: true,
    },

    title: {
      type: String,
      default: "",
      trim: true,
    },

    link: {
      type: String,
      default: "",
      trim: true,
    },

    active: {
      type: Boolean,
      default: true,
    },

    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

const Banner =
  models.Banner || model<IBanner>("Banner", BannerSchema);

export default Banner;