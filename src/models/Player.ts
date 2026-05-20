// import mongoose from "mongoose";

// const AchievementEntrySchema = new mongoose.Schema(
//   {
//     year: { type: mongoose.Schema.Types.Mixed }, // number | string
//     medals: { type: [String], default: [] },
//     trophies: { type: [String], default: [] },
//     note: { type: String, default: "" },
//   },
//   { _id: false }
// );

// const AchievementGroupSchema = new mongoose.Schema(
//   {
//     competition: { type: String, default: "" },
//     entries: { type: [AchievementEntrySchema], default: [] }, // ✅ олон жил
//   },
//   { _id: false }
// );

// /* ================= STATS ================= */

// const StatsSchema = new mongoose.Schema({
//   totalPoints: { type: Number, default: 0 },
//   avgByMatch: { type: Number, default: 0 },
//   attackPoints: { type: Number, default: 0 },
//   attackEfficiency: { type: Number, default: 0 },
//   blockPoints: { type: Number, default: 0 },
//   blockSuccess: { type: Number, default: 0 },
//   servePoints: { type: Number, default: 0 },
// });

// /* ================= PLAYER ================= */

// const PlayerSchema = new mongoose.Schema({
//   teamId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "Team",
//     required: true,
//   },

//   number: { type: Number, required: true },
//   name: { type: String, required: true },
//   position: { type: String, required: true },

//   nationality: { type: String, default: "" },
//   birthDate: { type: String, default: "" },
//   height: { type: Number, default: 0 },
//   avatarUrl: { type: String, default: "" },

//   stats: { type: StatsSchema, default: () => ({}) },

//   likes: { type: Number, default: 0 },
//   likedBy: { type: [String], default: [] },

//   /* ================= NEW FIELDS ================= */

//   handedness: {
//     type: String,
//     enum: ["right", "left"],
//     default: undefined,
//   },

//   nationalTeamFromYear: { type: Number, default: undefined },
//   nationalTeamToYear: { type: Number, default: undefined },

//   spikeHeight: { type: Number, default: undefined }, // cm
//   blockHeight: { type: Number, default: undefined }, // cm

// achievements: { type: [AchievementGroupSchema], default: [] },

//   createdAt: { type: Date, default: Date.now },
// });

// export default mongoose.models.Player ||
//   mongoose.model("Player", PlayerSchema);




import mongoose from "mongoose";

const AchievementEntrySchema = new mongoose.Schema(
  {
    year: { type: mongoose.Schema.Types.Mixed }, // number | string
    medals: { type: [String], default: [] },
    trophies: { type: [String], default: [] },
    note: { type: String, default: "" },
  },
  { _id: false }
);

const AchievementGroupSchema = new mongoose.Schema(
  {
    competition: { type: String, default: "" },
    entries: { type: [AchievementEntrySchema], default: [] }, // ✅ олон жил
  },
  { _id: false }
);

/* ================= STATS ================= */

const StatsSchema = new mongoose.Schema({
  totalPoints: { type: Number, default: 0 },
  avgByMatch: { type: Number, default: 0 },
  attackPoints: { type: Number, default: 0 },
  attackEfficiency: { type: Number, default: 0 },
  blockPoints: { type: Number, default: 0 },
  blockSuccess: { type: Number, default: 0 },
  servePoints: { type: Number, default: 0 },
});

/* ================= PLAYER ================= */

const PlayerSchema = new mongoose.Schema({
  teamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Team",
    required: true,
  },

  number: { type: Number, required: true },
  name: { type: String, required: true },
  position: { type: String, required: true },

  nationality: { type: String, default: "" },
  birthDate: { type: String, default: "" },
  height: { type: Number, default: 0 },
  avatarUrl: { type: String, default: "" },

  stats: { type: StatsSchema, default: () => ({}) },

  likes: { type: Number, default: 0 },
  likedBy: { type: [String], default: [] },

  isVisible: { type: Boolean, default: true },

  /* ================= NEW FIELDS ================= */

  handedness: {
    type: String,
    enum: ["right", "left"],
    default: undefined,
  },

  nationalTeamFromYear: { type: Number, default: undefined },
  nationalTeamToYear: { type: Number, default: undefined },

  spikeHeight: { type: Number, default: undefined }, // cm
  blockHeight: { type: Number, default: undefined }, // cm

achievements: { type: [AchievementGroupSchema], default: [] },

  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Player ||
  mongoose.model("Player", PlayerSchema);



