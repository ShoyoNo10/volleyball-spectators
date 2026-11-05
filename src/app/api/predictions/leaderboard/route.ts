


// import {
//   NextRequest,
//   NextResponse,
// } from "next/server";

// import jwt from "jsonwebtoken";

// import { connectDB } from "@/src/lib/mongodb";
// import Prediction from "@/src/models/Prediction";
// import { getCorsHeaders } from "@/src/lib/cors";

// export const dynamic = "force-dynamic";

// interface TokenPayload {
//   userId: string;
// }

// const SECRET = process.env.JWT_SECRET as string;

// /* ================= TOKEN ================= */

// function getTokenFromRequest(
//   req: NextRequest,
// ) {
//   const authorization =
//     req.headers.get("authorization");

//   if (
//     authorization?.startsWith("Bearer ")
//   ) {
//     return authorization.slice(7);
//   }

//   return (
//     req.cookies.get("token")?.value ||
//     null
//   );
// }

// /* ================= OPTIONS ================= */

// export async function OPTIONS(
//   req: NextRequest,
// ) {
//   const origin =
//     req.headers.get("origin");

//   return new NextResponse(null, {
//     status: 204,
//     headers: getCorsHeaders(origin),
//   });
// }

// /* ================= GET ================= */

// export async function GET(
//   req: NextRequest,
// ) {
//   const origin =
//     req.headers.get("origin");

//   const corsHeaders =
//     getCorsHeaders(origin);

//   try {
//     await connectDB();

//     /* =========================
//        БҮХ USER-ИЙН ОНОО
//     ========================= */

//     const allUsers =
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
//             totalPredictions: 1,
//           },
//         },
//       ]);

//     /* =========================
//        RANK
//     ========================= */

//     const rankedUsers =
//       allUsers.map(
//         (user, index) => ({
//           rank: index + 1,

//           userId: String(
//             user._id,
//           ),

//           username:
//             user.username,

//           points:
//             user.totalPoints ||
//             0,

//           correct:
//             user.correct || 0,

//           totalPredictions:
//             user.totalPredictions ||
//             0,
//         }),
//       );

//     /* =========================
//        TOP 10
//     ========================= */

//     const leaderboard =
//       rankedUsers.slice(0, 10);

//     /* =========================
//        MY RANK
//     ========================= */

//     let me = null;

//     const token =
//       getTokenFromRequest(req);

//     if (token) {
//       try {
//         const decoded =
//           jwt.verify(
//             token,
//             SECRET,
//           ) as TokenPayload;

//         me =
//           rankedUsers.find(
//             (user) =>
//               user.userId ===
//               String(
//                 decoded.userId,
//               ),
//           ) || null;
//       } catch {
//         me = null;
//       }
//     }

//     return NextResponse.json(
//       {
//         leaderboard,
//         me,
//       },
//       {
//         headers: {
//           ...corsHeaders,
//           "Cache-Control":
//             "no-store",
//         },
//       },
//     );
//   } catch (err) {
//     console.error(
//       "LEADERBOARD ERROR:",
//       err,
//     );

//     return NextResponse.json(
//       {
//         leaderboard: [],
//         me: null,
//       },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }






import {
  NextRequest,
  NextResponse,
} from "next/server";

import jwt from "jsonwebtoken";

import { connectDB } from "@/src/lib/mongodb";
import Prediction from "@/src/models/Prediction";
import PredictionSeason from "@/src/models/PredictionSeason";
import { getCorsHeaders } from "@/src/lib/cors";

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

export async function OPTIONS(req: NextRequest) {
  const origin = req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

export async function GET(req: NextRequest) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const activeSeason = await PredictionSeason.findOne({
      active: true,
      finished: false,
    }).lean();

    const previousSeason = await PredictionSeason.findOne({
      finished: true,
    })
      .sort({ endedAt: -1 })
      .lean();

    const previousWinners = previousSeason
      ? {
          seasonName: previousSeason.name,
          winners: previousSeason.winners || [],
        }
      : null;

    if (!activeSeason) {
      return NextResponse.json(
        {
          season: null,
          leaderboard: [],
          me: null,
          previousWinners,
        },
        {
          headers: {
            ...corsHeaders,
            "Cache-Control": "no-store",
          },
        },
      );
    }

    const allUsers = await Prediction.aggregate([
      {
        $match: {
          seasonId: activeSeason._id,
        },
      },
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
          _id: 1,
        },
      },
    ]);

    const rankedUsers = allUsers.map(
      (user, index) => ({
        rank: index + 1,
        userId: String(user._id),
        username: user.username,
        points: user.totalPoints || 0,
        correct: user.correct || 0,
        totalPredictions: user.totalPredictions || 0,
      }),
    );

    const leaderboard = rankedUsers.slice(0, 10);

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
              user.userId === String(decoded.userId),
          ) || null;
      } catch {
        me = null;
      }
    }

    return NextResponse.json(
      {
        season: {
          id: String(activeSeason._id),
          name: activeSeason.name,
          slug: activeSeason.slug,
        },
        leaderboard,
        me,
        previousWinners,
      },
      {
        headers: {
          ...corsHeaders,
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (err) {
    console.error("LEADERBOARD ERROR:", err);

    return NextResponse.json(
      {
        season: null,
        leaderboard: [],
        me: null,
        previousWinners: null,
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}
