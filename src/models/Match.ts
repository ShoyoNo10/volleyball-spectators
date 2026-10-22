// import mongoose from "mongoose";

// const MatchSchema = new mongoose.Schema({
//   date: { type: String, required: true },
//   teamA: { type: String, required: true },
//   teamB: { type: String, required: true },
//   gender: { type: String, required: true },
//   time: { type: String, required: true },

//   // NEW: нэг тоглолт = нэг том зураг
//   coverImage: { type: String, default: "" },

//   // Legacy data эвдэхгүй байлгахын тулд үлдээв.
//   // Шинэ UI/admin эдгээрийг ашиглахгүй.
//   logoA: { type: String, default: "" },
//   logoB: { type: String, default: "" },

//   status: {
//     type: String,
//     enum: ["live", "upcoming", "finished"],
//     default: "upcoming",
//   },
//   liveUrl: { type: String, default: "" },
//   competition: { type: String, default: "VNL" },
//   createdAt: { type: Date, default: Date.now },
// });

// export default mongoose.models.Match || mongoose.model("Match", MatchSchema);






import mongoose from "mongoose";

const MatchSchema = new mongoose.Schema({
  date: { type: String, required: true },
  teamA: { type: String, required: true },
  teamB: { type: String, required: true },
  gender: { type: String, required: true },
  time: { type: String, required: true },

  // ШИНЭ: Үндсэн ангилал
  category: {
    type: String,
    enum: ["international", "leagues"],
    default: "international",
  },

  coverImage: { type: String, default: "" },

  logoA: { type: String, default: "" },
  logoB: { type: String, default: "" },

  status: {
    type: String,
    enum: ["live", "upcoming", "finished"],
    default: "upcoming",
  },

  liveUrl: { type: String, default: "" },
  competition: { type: String, default: "VNL" },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Match ||
  mongoose.model("Match", MatchSchema);
