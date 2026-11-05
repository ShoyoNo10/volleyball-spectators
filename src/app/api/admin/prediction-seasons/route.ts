
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";
import PredictionSeason from "@/src/models/PredictionSeason";
import PredictionMatch from "@/src/models/PredictionMatch";
import Prediction from "@/src/models/Prediction";

export const dynamic = "force-dynamic";

// function authorized(req: NextRequest) {
//   // Зөвхөн local development дээр
//   // нууц түлхүүр шаардахгүй.
//   if (process.env.NODE_ENV === "development") {
//     return true;
//   }

//   const secret = process.env.ADMIN_SEASON_SECRET;
//   const supplied = req.headers.get("x-admin-season-secret");

//   return Boolean(
//     secret &&
//     supplied &&
//     secret.length >= 32 &&
//     supplied === secret,
//   );
// }



function authorized(req: NextRequest) {
  return true;
}
function denied() {
  return NextResponse.json(
    { error: "ADMIN_UNAUTHORIZED" },
    { status: 401 },
  );
}

function errorResponse(error: unknown) {
  console.error("PREDICTION SEASON ERROR:", error);

  return NextResponse.json(
    {
      error: "SERVER_ERROR",
      message:
        error instanceof Error ? error.message : "Алдаа гарлаа",
    },
    { status: 500 },
  );
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) return denied();

  try {
    await connectDB();

    const seasons = await PredictionSeason.find()
      .sort({ createdAt: -1 })
      .lean();

    const unassignedMatches =
      await PredictionMatch.countDocuments({
        seasonId: null,
      });

    const unassignedPredictions =
      await Prediction.countDocuments({
        seasonId: null,
      });

    return NextResponse.json(
      {
        seasons,
        unassignedMatches,
        unassignedPredictions,
      },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req: NextRequest) {
  if (!authorized(req)) return denied();

  try {
    await connectDB();

    const body = await req.json();

    const name = String(body.name || "").trim();
    const slug = String(body.slug || "").trim();

    if (!name || !/^[a-z0-9-]+$/.test(slug)) {
      return NextResponse.json(
        {
          error: "INVALID_SEASON",
          message: "Нэр болон slug зөв оруулна уу.",
        },
        { status: 400 },
      );
    }

    const existing = await PredictionSeason.findOne({ slug });

    if (existing) {
      return NextResponse.json(
        { error: "SEASON_EXISTS" },
        { status: 409 },
      );
    }

    const season = await PredictionSeason.create({
      name,
      slug,
      active: false,
      finished: false,
      winners: [],
    });

    return NextResponse.json(season, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(req: NextRequest) {
  if (!authorized(req)) return denied();

  try {
    await connectDB();

    const body = await req.json();
    const action = String(body.action || "");
    const seasonId = String(body.seasonId || "");

    if (!mongoose.isValidObjectId(seasonId)) {
      return NextResponse.json(
        { error: "INVALID_SEASON_ID" },
        { status: 400 },
      );
    }

    const season = await PredictionSeason.findById(seasonId);

    if (!season) {
      return NextResponse.json(
        { error: "SEASON_NOT_FOUND" },
        { status: 404 },
      );
    }

    if (action === "archive-legacy") {
      const alreadyAssigned = await PredictionMatch.countDocuments({
        seasonId: { $ne: null },
      });

      const assignedPredictions = await Prediction.countDocuments({
        seasonId: { $ne: null },
      });

      if (
        season.active ||
        season.finished ||
        alreadyAssigned > 0 ||
        assignedPredictions > 0
      ) {
        return NextResponse.json(
          {
            error: "MIGRATION_NOT_SAFE",
            message:
              "Өгөгдөл аль хэдийн улиралд холбогдсон байна. Автоматаар архивлахгүй.",
          },
          { status: 409 },
        );
      }

      const active = await PredictionSeason.exists({
        active: true,
      });

      if (active) {
        return NextResponse.json(
          {
            error: "ACTIVE_SEASON_EXISTS",
          },
          { status: 409 },
        );
      }

      const allMatches = await PredictionMatch.find()
        .select("_id date settled")
        .lean();

      // Зөвхөн 2026-09 сарын тоглолттой үед
      // автоматаар шилжүүлэхийг зөвшөөрнө.
      if (
        allMatches.some(
          (match) =>
            !String(match.date || "").startsWith("2026-09"),
        )
      ) {
        return NextResponse.json(
          {
            error: "MIXED_MATCH_DATES",
            message:
              "9-р сараас өөр тоглолт байна. Автоматаар архивлахгүй.",
          },
          { status: 409 },
        );
      }

      if (allMatches.some((match) => !match.settled)) {
        return NextResponse.json(
          {
            error: "UNSETTLED_MATCHES",
            message:
              "Үр дүн батлагдаагүй тоглолт байна.",
          },
          { status: 409 },
        );
      }

      const matchIds = allMatches.map((match) => match._id);

      const foreignPredictions = await Prediction.countDocuments({
        matchId: { $nin: matchIds },
      });

      if (foreignPredictions > 0) {
        return NextResponse.json(
          {
            error: "ORPHAN_PREDICTIONS",
            message:
              "Тоглолтгүй таамаг байна. Эхлээд шалгана уу.",
          },
          { status: 409 },
        );
      }

      const unsettledPredictions =
        await Prediction.countDocuments({
          settled: { $ne: true },
        });

      if (unsettledPredictions > 0) {
        return NextResponse.json(
          {
            error: "UNSETTLED_PREDICTIONS",
            message: "Оноо бодогдоогүй таамаг байна.",
          },
          { status: 409 },
        );
      }

      // Эхлээд snapshot тооцоолно.
      const ranked = await Prediction.aggregate([
        {
          $group: {
            _id: "$userId",
            username: { $first: "$username" },
            points: { $sum: "$points" },
            correct: {
              $sum: {
                $cond: ["$isCorrect", 1, 0],
              },
            },
            totalPredictions: { $sum: 1 },
          },
        },
        {
          $sort: {
            points: -1,
            correct: -1,
            totalPredictions: 1,
            _id: 1,
          },
        },
        { $limit: 3 },
      ]);

      const winners = ranked.map((user, index) => ({
        rank: index + 1,
        userId: user._id,
        username: user.username,
        points: user.points || 0,
        correct: user.correct || 0,
        totalPredictions: user.totalPredictions || 0,
      }));

      // Transaction шаардлагатай тул MongoDB Atlas
      // replica set дээр ажиллуулна.
      const session = await mongoose.startSession();

      try {
        await session.withTransaction(async () => {
          await PredictionMatch.updateMany(
            { seasonId: null },
            {
              $set: {
                seasonId: season._id,
                predictionOpen: false,
              },
            },
            { session },
          );

          await Prediction.updateMany(
            { seasonId: null },
            { $set: { seasonId: season._id } },
            { session },
          );

          await PredictionSeason.updateOne(
            {
              _id: season._id,
              active: false,
              finished: false,
            },
            {
              $set: {
                winners,
                finished: true,
                active: false,
                endedAt: new Date(),
              },
            },
            { session },
          );
        });
      } finally {
        await session.endSession();
      }

      return NextResponse.json({
        success: true,
        winners,
        message: "9-р сарын архив хадгалагдлаа.",
      });
    }

    if (action === "activate") {
      if (season.finished) {
        return NextResponse.json(
          {
            error: "SEASON_FINISHED",
            message: "Дууссан улирлыг дахин нээхгүй.",
          },
          { status: 400 },
        );
      }

      const otherActive = await PredictionSeason.exists({
        active: true,
        _id: { $ne: season._id },
      });

      if (otherActive) {
        return NextResponse.json(
          {
            error: "OTHER_ACTIVE_SEASON",
            message:
              "Эхлээд одоогийн улирлыг дуусгана уу.",
          },
          { status: 409 },
        );
      }

      const legacy = await Prediction.countDocuments({
        seasonId: null,
      });

      const legacyMatches =
        await PredictionMatch.countDocuments({
          seasonId: null,
        });

      if (legacy || legacyMatches) {
        return NextResponse.json(
          {
            error: "LEGACY_DATA_REMAINS",
            message:
              "Хуучин өгөгдлийг архивлахаас өмнө шинэ улирал эхлүүлэхгүй.",
          },
          { status: 409 },
        );
      }

      season.active = true;
      season.startedAt = new Date();
      await season.save();

      return NextResponse.json({
        success: true,
        season,
      });
    }

    if (action === "finish") {
      if (!season.active || season.finished) {
        return NextResponse.json(
          { error: "SEASON_NOT_ACTIVE" },
          { status: 400 },
        );
      }

      const unsettledMatches =
        await PredictionMatch.countDocuments({
          seasonId: season._id,
          settled: { $ne: true },
        });

      const unsettledPredictions =
        await Prediction.countDocuments({
          seasonId: season._id,
          settled: { $ne: true },
        });

      if (unsettledMatches || unsettledPredictions) {
        return NextResponse.json(
          {
            error: "UNSETTLED_DATA",
            message:
              "Бүх тоглолтын үр дүнг баталсны дараа улирал дуусгана.",
          },
          { status: 409 },
        );
      }

      const ranked = await Prediction.aggregate([
        { $match: { seasonId: season._id } },
        {
          $group: {
            _id: "$userId",
            username: { $first: "$username" },
            points: { $sum: "$points" },
            correct: {
              $sum: {
                $cond: ["$isCorrect", 1, 0],
              },
            },
            totalPredictions: { $sum: 1 },
          },
        },
        {
          $sort: {
            points: -1,
            correct: -1,
            totalPredictions: 1,
            _id: 1,
          },
        },
        { $limit: 3 },
      ]);

      const winners = ranked.map((user, index) => ({
        rank: index + 1,
        userId: user._id,
        username: user.username,
        points: user.points || 0,
        correct: user.correct || 0,
        totalPredictions: user.totalPredictions || 0,
      }));

      await PredictionMatch.updateMany(
        { seasonId: season._id },
        { $set: { predictionOpen: false } },
      );

      season.winners = winners;
      season.finished = true;
      season.active = false;
      season.endedAt = new Date();

      await season.save();

      return NextResponse.json({
        success: true,
        winners,
      });
    }

    return NextResponse.json(
      { error: "UNKNOWN_ACTION" },
      { status: 400 },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
