import mongoose from "mongoose";

const ScheduleSchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    time: { type: String, required: true },

    week: { type: String, default: "" },
    description: { type: String, default: "" },
    gender: { type: String, enum: ["men", "women"], default: "men" },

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

    finished: { type: Boolean, default: false },
    score: {
      a: { type: Number, default: 0 },
      b: { type: Number, default: 0 },
    },
    sets: { type: [String], default: [] },
    liveUrl: { type: String, default: "" },
  },
  { timestamps: true },
);

export default mongoose.models.Schedule ||
  mongoose.model("Schedule", ScheduleSchema);
