import { Schema, model, models } from "mongoose";

const TeamSnapshotSchema = new Schema(
  {
    name: {
      type: String,
      default: "",
      trim: true,
    },
    logo: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { _id: false },
);

const ScoreSchema = new Schema(
  {
    a: {
      type: Number,
      default: 0,
    },
    b: {
      type: Number,
      default: 0,
    },
  },
  { _id: false },
);

const GameSchema = new Schema(
  {
    week: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      default: "",
    },

    gender: {
      type: String,
      enum: ["men", "women"],
      default: "men",
    },

    competition: {
      type: String,
      enum: ["vnl", "top_league"],
      default: "vnl",
    },

    date: {
      type: String,
      required: true,
    },

    time: {
      type: String,
      required: true,
    },

    teamAId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },

    teamBId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },

    teamA: {
      type: TeamSnapshotSchema,
      default: () => ({
        name: "",
        logo: "",
      }),
    },

    teamB: {
      type: TeamSnapshotSchema,
      default: () => ({
        name: "",
        logo: "",
      }),
    },

    finished: {
      type: Boolean,
      default: false,
    },

    liveUrl: {
      type: String,
      default: "",
    },

    score: {
      type: ScoreSchema,
      default: () => ({
        a: 0,
        b: 0,
      }),
    },

    errors: {
      type: ScoreSchema,
      default: () => ({
        a: 0,
        b: 0,
      }),
    },

    sets: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

const Game = models.Game || model("Game", GameSchema);

export default Game;
