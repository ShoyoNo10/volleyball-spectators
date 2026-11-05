// import mongoose from "mongoose";

// const PredictionSchema = new mongoose.Schema(
//   {
//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//       index: true,
//     },

//     username: {
//       type: String,
//       required: true,
//     },

//     matchId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "PredictionMatch",
//       required: true,
//       index: true,
//     },

//     scoreA: {
//       type: Number,
//       required: true,
//     },

//     scoreB: {
//       type: Number,
//       required: true,
//     },

//     points: {
//       type: Number,
//       default: 0,
//     },

//     isCorrect: {
//       type: Boolean,
//       default: false,
//     },

//     settled: {
//       type: Boolean,
//       default: false,
//     },
//   },
//   {
//     timestamps: true,
//   },
// );

// PredictionSchema.index(
//   {
//     userId: 1,
//     matchId: 1,
//   },
//   {
//     unique: true,
//   },
// );

// export default mongoose.models.Prediction ||
//   mongoose.model("Prediction", PredictionSchema);







import mongoose from "mongoose";

const PredictionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    username: {
      type: String,
      required: true,
    },

    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PredictionMatch",
      required: true,
      index: true,
    },

    seasonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PredictionSeason",
      index: true,
    },

    scoreA: {
      type: Number,
      required: true,
    },

    scoreB: {
      type: Number,
      required: true,
    },

    points: {
      type: Number,
      default: 0,
    },

    isCorrect: {
      type: Boolean,
      default: false,
    },

    settled: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

PredictionSchema.index(
  {
    userId: 1,
    matchId: 1,
  },
  {
    unique: true,
  },
);

export default mongoose.models.Prediction ||
  mongoose.model(
    "Prediction",
    PredictionSchema,
  );
