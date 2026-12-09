// import mongoose from "mongoose";

// const CompetitionSchema = new mongoose.Schema(
//   {
//     name: { type: String, required: true },
//     logo: { type: String, default: "" },
//     category: {
//       type: String,
//       enum: ["international", "leagues"],
//       default: "international",
//     },
//     order: { type: Number, default: 0 },
//     createdAt: { type: Date, default: Date.now },
//   },
//   { strict: false }
// );

// export default mongoose.models.Competition ||
//   mongoose.model("Competition", CompetitionSchema);

import mongoose from "mongoose";

const CompetitionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    logo: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      enum: ["international", "leagues"],
      default: "international",
    },
    order: {
      type: Number,
      default: 999,
      min: 1,
      max: 999999,
      validate: Number.isInteger,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { strict: false },
);

export default mongoose.models.Competition ||
  mongoose.model("Competition", CompetitionSchema);
