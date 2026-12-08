// import mongoose from "mongoose";

// const StandingLeagueSchema = new mongoose.Schema(
//   {
//     name: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     shortName: {
//       type: String,
//       default: "",
//       trim: true,
//     },

//     logo: {
//       type: String,
//       default: "",
//     },

//     type: {
//       type: String,
//       enum: ["domestic", "international"],
//       default: "international",
//     },

//     order: {
//       type: Number,
//       default: 0,
//     },

//     active: {
//       type: Boolean,
//       default: true,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// export default mongoose.models.StandingLeague ||
//   mongoose.model("StandingLeague", StandingLeagueSchema);







import mongoose from "mongoose";

const StandingLeagueSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    shortName: {
      type: String,
      default: "",
      trim: true,
    },

    logo: {
      type: String,
      default: "",
    },

    type: {
      type: String,
      enum: ["domestic", "international"],
      default: "international",
    },

    groups: {
      type: [String],
      default: [],
    },

    order: {
      type: Number,
      default: 0,
    },

    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.StandingLeague ||
  mongoose.model("StandingLeague", StandingLeagueSchema);