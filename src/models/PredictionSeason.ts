
import mongoose from "mongoose";

const WinnerSchema = new mongoose.Schema(
  {
    rank: {
      type: Number,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    username: {
      type: String,
      required: true,
    },
    points: {
      type: Number,
      default: 0,
    },
    correct: {
      type: Number,
      default: 0,
    },
    totalPredictions: {
      type: Number,
      default: 0,
    },
  },
  { _id: false },
);

const PredictionSeasonSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    active: {
      type: Boolean,
      default: false,
    },
    finished: {
      type: Boolean,
      default: false,
    },
    winners: {
      type: [WinnerSchema],
      default: [],
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    endedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

PredictionSeasonSchema.index(
  { active: 1 },
  {
    unique: true,
    partialFilterExpression: { active: true },
  },
);

export default mongoose.models.PredictionSeason ||
  mongoose.model(
    "PredictionSeason",
    PredictionSeasonSchema,
  );
