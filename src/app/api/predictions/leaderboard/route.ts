import { NextResponse } from "next/server";

import { connectDB } from "@/src/lib/mongodb";

import Prediction from "@/src/models/Prediction";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();

    const leaderboard =
      await Prediction.aggregate([
        {
          $group: {
            _id: "$userId",

            username: {
              $first: "$username",
            },

            totalPoints: {
              $sum: "$points",
            },

            correct: {
              $sum: {
                $cond: [
                  "$isCorrect",
                  1,
                  0,
                ],
              },
            },

            totalPredictions: {
              $sum: 1,
            },
          },
        },

        {
          $sort: {
            totalPoints: -1,
            correct: -1,
          },
        },

        {
          $limit: 10,
        },
      ]);

    return NextResponse.json(
      leaderboard.map(
        (item, index) => ({
          rank: index + 1,
          userId: item._id,
          username: item.username,
          points: item.totalPoints,
          correct: item.correct,
          totalPredictions:
            item.totalPredictions,
        }),
      ),
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (err) {
    console.error(
      "LEADERBOARD ERROR:",
      err,
    );

    return NextResponse.json(
      [],
      {
        status: 500,
      },
    );
  }
}