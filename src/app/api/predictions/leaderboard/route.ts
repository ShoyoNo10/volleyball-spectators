// import { NextResponse } from "next/server";

// import { connectDB } from "@/src/lib/mongodb";

// import Prediction from "@/src/models/Prediction";

// export const dynamic = "force-dynamic";

// export async function GET() {
//   try {
//     await connectDB();

//     const leaderboard =
//       await Prediction.aggregate([
//         {
//           $group: {
//             _id: "$userId",

//             username: {
//               $first: "$username",
//             },

//             totalPoints: {
//               $sum: "$points",
//             },

//             correct: {
//               $sum: {
//                 $cond: [
//                   "$isCorrect",
//                   1,
//                   0,
//                 ],
//               },
//             },

//             totalPredictions: {
//               $sum: 1,
//             },
//           },
//         },

//         {
//           $sort: {
//             totalPoints: -1,
//             correct: -1,
//           },
//         },

//         {
//           $limit: 10,
//         },
//       ]);

//     return NextResponse.json(
//       leaderboard.map(
//         (item, index) => ({
//           rank: index + 1,
//           userId: item._id,
//           username: item.username,
//           points: item.totalPoints,
//           correct: item.correct,
//           totalPredictions:
//             item.totalPredictions,
//         }),
//       ),
//       {
//         headers: {
//           "Cache-Control": "no-store",
//         },
//       },
//     );
//   } catch (err) {
//     console.error(
//       "LEADERBOARD ERROR:",
//       err,
//     );

//     return NextResponse.json(
//       [],
//       {
//         status: 500,
//       },
//     );
//   }
// }





import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

import { connectDB } from "@/src/lib/mongodb";
import Prediction from "@/src/models/Prediction";

export const dynamic = "force-dynamic";

interface TokenPayload {
  userId: string;
}

const SECRET = process.env.JWT_SECRET as string;

function getTokenFromRequest(req: NextRequest) {
  const authorization = req.headers.get("authorization");

  if (authorization?.startsWith("Bearer ")) {
    return authorization.slice(7);
  }

  return req.cookies.get("token")?.value || null;
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    // БҮХ USER-ИЙН ОНООГ БОДНО
    const allUsers = await Prediction.aggregate([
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
              $cond: ["$isCorrect", 1, 0],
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
          totalPredictions: 1,
        },
      },
    ]);

    // RANK НЭМНЭ
    const rankedUsers = allUsers.map((user, index) => ({
      rank: index + 1,

      userId: String(user._id),

      username: user.username,

      points: user.totalPoints || 0,

      correct: user.correct || 0,

      totalPredictions: user.totalPredictions || 0,
    }));

    // TOP 10
    const leaderboard = rankedUsers.slice(0, 10);

    // =========================
    // ӨӨРИЙН ЧАНСАА
    // =========================

    let me = null;

    const token = getTokenFromRequest(req);

    if (token) {
      try {
        const decoded = jwt.verify(
          token,
          SECRET,
        ) as TokenPayload;

        me =
          rankedUsers.find(
            (user) =>
              user.userId ===
              String(decoded.userId),
          ) || null;
      } catch {
        me = null;
      }
    }

    return NextResponse.json(
      {
        leaderboard,
        me,
      },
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
      {
        leaderboard: [],
        me: null,
      },
      {
        status: 500,
      },
    );
  }
}