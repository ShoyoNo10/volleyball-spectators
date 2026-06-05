import mongoose from "mongoose";

const GameSchema = new mongoose.Schema(
  {
    week: { type: String, default: "" },
    description: { type: String, default: "" },
    gender: { type: String, enum: ["men", "women"], default: "men" },

    date: { type: String, required: true },
    time: { type: String, required: true },

    teamAId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    teamBId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },

    errors: {
  a: { type: Number, default: 0 },
  b: { type: Number, default: 0 },
},

    finished: { type: Boolean, default: false },
    liveUrl: { type: String, default: "" },

    score: {
      a: { type: Number, default: 0 },
      b: { type: Number, default: 0 },
    },



    sets: { type: [String], default: [] },
  },
  { timestamps: true },
);

export default mongoose.models.Game || mongoose.model("Game", GameSchema);