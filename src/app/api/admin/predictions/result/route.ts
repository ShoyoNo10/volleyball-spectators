// import {
//   NextRequest,
//   NextResponse,
// } from "next/server";

// import { connectDB } from "@/src/lib/mongodb";

// import PredictionMatch from "@/src/models/PredictionMatch";
// import Prediction from "@/src/models/Prediction";

// function validScore(
//   a: number,
//   b: number,
// ) {
//   return (
//     (a === 3 &&
//       b >= 0 &&
//       b <= 2) ||
//     (b === 3 &&
//       a >= 0 &&
//       a <= 2)
//   );
// }

// export async function POST(
//   req: NextRequest,
// ) {
//   try {
//     await connectDB();

//     const body = await req.json();

//     const matchId = body.matchId;

//     const finalScoreA = Number(
//       body.finalScoreA,
//     );

//     const finalScoreB = Number(
//       body.finalScoreB,
//     );

//     if (!matchId) {
//       return NextResponse.json(
//         {
//           error: "matchId required",
//         },
//         {
//           status: 400,
//         },
//       );
//     }

//     if (
//       !validScore(
//         finalScoreA,
//         finalScoreB,
//       )
//     ) {
//       return NextResponse.json(
//         {
//           error:
//             "Invalid volleyball score",
//         },
//         {
//           status: 400,
//         },
//       );
//     }

//     const match =
//       await PredictionMatch.findById(
//         matchId,
//       );

//     if (!match) {
//       return NextResponse.json(
//         {
//           error: "Match not found",
//         },
//         {
//           status: 404,
//         },
//       );
//     }

//     /*
//      * НЭГ УДАА Л SETTLE ХИЙНЭ
//      */
//     if (match.settled) {
//       return NextResponse.json(
//         {
//           error:
//             "ALREADY_SETTLED",
//         },
//         {
//           status: 400,
//         },
//       );
//     }

//     /*
//      * Эхлээд prediction хаана
//      */
//     match.predictionOpen = false;

//     match.finalScoreA =
//       finalScoreA;

//     match.finalScoreB =
//       finalScoreB;

//     match.finished = true;
//     match.settled = true;

//     await match.save();

//     /*
//      * ЯГ SCORE ЗӨВ БОЛ +10
//      */
//     const predictions =
//       await Prediction.find({
//         matchId: match._id,
//         settled: false,
//       });

//     let correctCount = 0;

//     for (const prediction of predictions) {
//       const correct =
//         prediction.scoreA ===
//           finalScoreA &&
//         prediction.scoreB ===
//           finalScoreB;

//       prediction.isCorrect =
//         correct;

//       prediction.points =
//         correct ? 10 : 0;

//       prediction.settled = true;

//       if (correct) {
//         correctCount++;
//       }

//       await prediction.save();
//     }

//     return NextResponse.json({
//       success: true,

//       result: {
//         teamA: match.teamA,
//         teamB: match.teamB,
//         finalScoreA,
//         finalScoreB,
//       },

//       totalPredictions:
//         predictions.length,

//       correctCount,
//     });
//   } catch (err) {
//     console.error(
//       "SETTLE RESULT ERROR:",
//       err,
//     );

//     return NextResponse.json(
//       {
//         error: "Failed",
//       },
//       {
//         status: 500,
//       },
//     );
//   }
// }





import {
  NextRequest,
  NextResponse,
} from "next/server";

import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";
import PredictionMatch from "@/src/models/PredictionMatch";
import Prediction from "@/src/models/Prediction";
import PredictionSeason from "@/src/models/PredictionSeason";

export const dynamic = "force-dynamic";

function validScore(a: number, b: number) {
  return (
    Number.isInteger(a) &&
    Number.isInteger(b) &&
    (
      (a === 3 && b >= 0 && b <= 2) ||
      (b === 3 && a >= 0 && a <= 2)
    )
  );
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();

    const matchId = String(body.matchId || "");

    const finalScoreA = Number(body.finalScoreA);
    const finalScoreB = Number(body.finalScoreB);

    if (!mongoose.isValidObjectId(matchId)) {
      return NextResponse.json(
        { error: "Invalid matchId" },
        { status: 400 },
      );
    }

    if (
      body.finalScoreA == null ||
      body.finalScoreB == null ||
      body.finalScoreA === "" ||
      body.finalScoreB === "" ||
      !validScore(finalScoreA, finalScoreB)
    ) {
      return NextResponse.json(
        { error: "Invalid volleyball score" },
        { status: 400 },
      );
    }

    const activeSeason = await PredictionSeason.findOne({
      active: true,
      finished: false,
    }).select("_id");

    if (!activeSeason) {
      return NextResponse.json(
        { error: "NO_ACTIVE_SEASON" },
        { status: 400 },
      );
    }

    const match = await PredictionMatch.findById(matchId);

    if (!match) {
      return NextResponse.json(
        { error: "Match not found" },
        { status: 404 },
      );
    }

    if (
      !match.seasonId ||
      String(match.seasonId) !== String(activeSeason._id)
    ) {
      return NextResponse.json(
        {
          error: "SEASON_NOT_ACTIVE",
          message:
            "Зөвхөн идэвхтэй улирлын үр дүнг батална.",
        },
        { status: 400 },
      );
    }

    if (match.settled) {
      return NextResponse.json(
        { error: "ALREADY_SETTLED" },
        { status: 400 },
      );
    }

    const session = await mongoose.startSession();

    let totalPredictions = 0;
    let correctCount = 0;

    try {
      await session.withTransaction(async () => {
        const updated = await PredictionMatch.updateOne(
          {
            _id: match._id,
            seasonId: activeSeason._id,
            settled: { $ne: true },
          },
          {
            $set: {
              predictionOpen: false,
              finalScoreA,
              finalScoreB,
              finished: true,
              settled: true,
            },
          },
          { session },
        );

        if (updated.modifiedCount !== 1) {
          throw new Error("ALREADY_SETTLED");
        }

        const predictions = await Prediction.find({
          matchId: match._id,
          seasonId: activeSeason._id,
          settled: { $ne: true },
        }).session(session);

        totalPredictions = predictions.length;

        const correctIds: mongoose.Types.ObjectId[] = [];
        const incorrectIds: mongoose.Types.ObjectId[] = [];

        for (const prediction of predictions) {
          const correct =
            prediction.scoreA === finalScoreA &&
            prediction.scoreB === finalScoreB;

          if (correct) {
            correctIds.push(prediction._id);
          } else {
            incorrectIds.push(prediction._id);
          }
        }

        correctCount = correctIds.length;

        if (correctIds.length > 0) {
          await Prediction.updateMany(
            { _id: { $in: correctIds } },
            {
              $set: {
                points: 10,
                isCorrect: true,
                settled: true,
              },
            },
            { session },
          );
        }

        if (incorrectIds.length > 0) {
          await Prediction.updateMany(
            { _id: { $in: incorrectIds } },
            {
              $set: {
                points: 0,
                isCorrect: false,
                settled: true,
              },
            },
            { session },
          );
        }
      });
    } finally {
      await session.endSession();
    }

    return NextResponse.json({
      success: true,

      result: {
        teamA: match.teamA,
        teamB: match.teamB,
        finalScoreA,
        finalScoreB,
      },

      totalPredictions,
      correctCount,
    });
  } catch (err) {
    console.error("SETTLE RESULT ERROR:", err);

    if (
      err instanceof Error &&
      err.message === "ALREADY_SETTLED"
    ) {
      return NextResponse.json(
        { error: "ALREADY_SETTLED" },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Failed" },
      { status: 500 },
    );
  }
}
