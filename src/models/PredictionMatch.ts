



// import mongoose from "mongoose";

// const PredictionMatchSchema = new mongoose.Schema(
//   {
//     teamA: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     teamB: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     logoA: {
//       type: String,
//       default: "",
//     },

//     logoB: {
//       type: String,
//       default: "",
//     },

//     competition: {
//       type: String,
//       default: "",
//       trim: true,
//     },

//     date: {
//       type: String,
//       required: true,
//     },

//     time: {
//       type: String,
//       required: true,
//     },

//     predictionOpen: {
//       type: Boolean,
//       default: true,
//     },

//     finalScoreA: {
//       type: Number,
//       default: null,
//     },

//     finalScoreB: {
//       type: Number,
//       default: null,
//     },

//     finished: {
//       type: Boolean,
//       default: false,
//     },

//     settled: {
//       type: Boolean,
//       default: false,
//     },

//     hidden: {
//       type: Boolean,
//       default: false,
//     },
//   },
//   {
//     timestamps: true,
//   },
// );

// export default mongoose.models.PredictionMatch ||
//   mongoose.model("PredictionMatch", PredictionMatchSchema);






import mongoose from "mongoose";

const PredictionMatchSchema = new mongoose.Schema(
  {
    teamA: {
      type: String,
      required: true,
      trim: true,
    },

    teamB: {
      type: String,
      required: true,
      trim: true,
    },

    logoA: {
      type: String,
      default: "",
    },

    logoB: {
      type: String,
      default: "",
    },

    competition: {
      type: String,
      default: "",
      trim: true,
    },

    seasonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PredictionSeason",
      index: true,
    },

    date: {
      type: String,
      required: true,
    },

    time: {
      type: String,
      required: true,
    },

    predictionOpen: {
      type: Boolean,
      default: true,
    },

    finalScoreA: {
      type: Number,
      default: null,
    },

    finalScoreB: {
      type: Number,
      default: null,
    },

    finished: {
      type: Boolean,
      default: false,
    },

    settled: {
      type: Boolean,
      default: false,
    },

    hidden: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.PredictionMatch ||
  mongoose.model(
    "PredictionMatch",
    PredictionMatchSchema,
  );
