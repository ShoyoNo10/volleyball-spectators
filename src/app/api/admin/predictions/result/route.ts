import {
  NextRequest,
  NextResponse,
} from "next/server";

import { connectDB } from "@/src/lib/mongodb";

import PredictionMatch from "@/src/models/PredictionMatch";
import Prediction from "@/src/models/Prediction";

function validScore(
  a: number,
  b: number,
) {
  return (
    (a === 3 &&
      b >= 0 &&
      b <= 2) ||
    (b === 3 &&
      a >= 0 &&
      a <= 2)
  );
}

export async function POST(
  req: NextRequest,
) {
  try {
    await connectDB();

    const body = await req.json();

    const matchId = body.matchId;

    const finalScoreA = Number(
      body.finalScoreA,
    );

    const finalScoreB = Number(
      body.finalScoreB,
    );

    if (!matchId) {
      return NextResponse.json(
        {
          error: "matchId required",
        },
        {
          status: 400,
        },
      );
    }

    if (
      !validScore(
        finalScoreA,
        finalScoreB,
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid volleyball score",
        },
        {
          status: 400,
        },
      );
    }

    const match =
      await PredictionMatch.findById(
        matchId,
      );

    if (!match) {
      return NextResponse.json(
        {
          error: "Match not found",
        },
        {
          status: 404,
        },
      );
    }

    /*
     * НЭГ УДАА Л SETTLE ХИЙНЭ
     */
    if (match.settled) {
      return NextResponse.json(
        {
          error:
            "ALREADY_SETTLED",
        },
        {
          status: 400,
        },
      );
    }

    /*
     * Эхлээд prediction хаана
     */
    match.predictionOpen = false;

    match.finalScoreA =
      finalScoreA;

    match.finalScoreB =
      finalScoreB;

    match.finished = true;
    match.settled = true;

    await match.save();

    /*
     * ЯГ SCORE ЗӨВ БОЛ +10
     */
    const predictions =
      await Prediction.find({
        matchId: match._id,
        settled: false,
      });

    let correctCount = 0;

    for (const prediction of predictions) {
      const correct =
        prediction.scoreA ===
          finalScoreA &&
        prediction.scoreB ===
          finalScoreB;

      prediction.isCorrect =
        correct;

      prediction.points =
        correct ? 10 : 0;

      prediction.settled = true;

      if (correct) {
        correctCount++;
      }

      await prediction.save();
    }

    return NextResponse.json({
      success: true,

      result: {
        teamA: match.teamA,
        teamB: match.teamB,
        finalScoreA,
        finalScoreB,
      },

      totalPredictions:
        predictions.length,

      correctCount,
    });
  } catch (err) {
    console.error(
      "SETTLE RESULT ERROR:",
      err,
    );

    return NextResponse.json(
      {
        error: "Failed",
      },
      {
        status: 500,
      },
    );
  }
}