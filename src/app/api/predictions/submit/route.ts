
// import {
//   NextRequest,
//   NextResponse,
// } from "next/server";

// import jwt from "jsonwebtoken";

// import { connectDB } from "@/src/lib/mongodb";

// import User from "@/src/models/User";
// import Prediction from "@/src/models/Prediction";
// import PredictionMatch from "@/src/models/PredictionMatch";

// import { getCorsHeaders } from "@/src/lib/cors";

// interface TokenPayload {
//   userId: string;
// }

// const SECRET =
//   process.env.JWT_SECRET as string;

// /* ================= TOKEN ================= */

// function getTokenFromRequest(
//   req: NextRequest,
// ) {
//   const authorization =
//     req.headers.get("authorization");

//   if (
//     authorization?.startsWith(
//       "Bearer ",
//     )
//   ) {
//     return authorization.slice(7);
//   }

//   return (
//     req.cookies.get("token")?.value ||
//     null
//   );
// }

// /* ================= SCORE ================= */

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

// /* ================= POST ================= */

// export async function POST(
//   req: NextRequest,
// ) {
//   const origin =
//     req.headers.get("origin");

//   const corsHeaders =
//     getCorsHeaders(origin);

//   try {
//     /* =========================
//        TOKEN
//     ========================= */

//     const token =
//       getTokenFromRequest(req);

//     if (!token) {
//       return NextResponse.json(
//         {
//           error:
//             "LOGIN_REQUIRED",
//         },
//         {
//           status: 401,
//           headers:
//             corsHeaders,
//         },
//       );
//     }

//     let decoded: TokenPayload;

//     try {
//       decoded =
//         jwt.verify(
//           token,
//           SECRET,
//         ) as TokenPayload;
//     } catch {
//       return NextResponse.json(
//         {
//           error:
//             "LOGIN_REQUIRED",
//         },
//         {
//           status: 401,
//           headers:
//             corsHeaders,
//         },
//       );
//     }

//     /* =========================
//        DB
//     ========================= */

//     await connectDB();

//     const user =
//       await User.findById(
//         decoded.userId,
//       ).select(
//         "username proExpires activeDeviceId",
//       );

//     if (!user) {
//       return NextResponse.json(
//         {
//           error:
//             "LOGIN_REQUIRED",
//         },
//         {
//           status: 401,
//           headers:
//             corsHeaders,
//         },
//       );
//     }

//     /* =========================
//        PRO CHECK
//     ========================= */

//     const isPro =
//       !!user.proExpires &&
//       new Date(
//         user.proExpires,
//       ).getTime() >
//         Date.now();

//     if (!isPro) {
//       return NextResponse.json(
//         {
//           error:
//             "PRO_REQUIRED",
//         },
//         {
//           status: 403,
//           headers:
//             corsHeaders,
//         },
//       );
//     }

//     /* =========================
//        BODY
//     ========================= */

//     const body =
//       await req.json();

//     const matchId =
//       String(
//         body.matchId ||
//           "",
//       );

//     const scoreA =
//       Number(
//         body.scoreA,
//       );

//     const scoreB =
//       Number(
//         body.scoreB,
//       );

//     if (!matchId) {
//       return NextResponse.json(
//         {
//           error:
//             "MATCH_REQUIRED",
//         },
//         {
//           status: 400,
//           headers:
//             corsHeaders,
//         },
//       );
//     }

//     if (
//       !Number.isInteger(
//         scoreA,
//       ) ||
//       !Number.isInteger(
//         scoreB,
//       )
//     ) {
//       return NextResponse.json(
//         {
//           error:
//             "INVALID_SCORE",
//         },
//         {
//           status: 400,
//           headers:
//             corsHeaders,
//         },
//       );
//     }

//     /* =========================
//        VALID VOLLEYBALL SCORE
//     ========================= */

//     if (
//       !validScore(
//         scoreA,
//         scoreB,
//       )
//     ) {
//       return NextResponse.json(
//         {
//           error:
//             "INVALID_SCORE",

//           message:
//             "Зөв score: 3-0, 3-1, 3-2, 0-3, 1-3, 2-3",
//         },
//         {
//           status: 400,
//           headers:
//             corsHeaders,
//         },
//       );
//     }

//     /* =========================
//        MATCH
//     ========================= */

//     const match =
//       await PredictionMatch.findById(
//         matchId,
//       );

//     if (!match) {
//       return NextResponse.json(
//         {
//           error:
//             "MATCH_NOT_FOUND",
//         },
//         {
//           status: 404,
//           headers:
//             corsHeaders,
//         },
//       );
//     }

//     if (
//       !match.predictionOpen
//     ) {
//       return NextResponse.json(
//         {
//           error:
//             "PREDICTION_CLOSED",
//         },
//         {
//           status: 400,
//           headers:
//             corsHeaders,
//         },
//       );
//     }

//     if (
//       match.finished ||
//       match.settled
//     ) {
//       return NextResponse.json(
//         {
//           error:
//             "MATCH_FINISHED",
//         },
//         {
//           status: 400,
//           headers:
//             corsHeaders,
//         },
//       );
//     }

//     /* =========================
//        SAVE / UPDATE
//     ========================= */

//     const prediction =
//       await Prediction.findOneAndUpdate(
//         {
//           userId:
//             user._id,

//           matchId:
//             match._id,
//         },
//         {
//           $set: {
//             username:
//               user.username,

//             scoreA,
//             scoreB,

//             points: 0,

//             isCorrect:
//               false,

//             settled:
//               false,
//           },
//         },
//         {
//           upsert: true,
//           new: true,
//           setDefaultsOnInsert:
//             true,
//         },
//       );

//     return NextResponse.json(
//       {
//         success: true,
//         prediction,
//       },
//       {
//         headers:
//           corsHeaders,
//       },
//     );
//   } catch (err) {
//     console.error(
//       "PREDICTION SUBMIT ERROR:",
//       err,
//     );

//     return NextResponse.json(
//       {
//         error:
//           "SERVER_ERROR",
//       },
//       {
//         status: 500,
//         headers:
//           corsHeaders,
//       },
//     );
//   }
// }




import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";
import User from "@/src/models/User";
import Prediction from "@/src/models/Prediction";
import PredictionMatch from "@/src/models/PredictionMatch";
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

function validScore(a: number, b: number) {
  return (
    (a === 3 && b >= 0 && b <= 2) ||
    (b === 3 && a >= 0 && a <= 2)
  );
}

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req.headers.get("origin")),
  });
}

export async function POST(req: NextRequest) {
  const corsHeaders = getCorsHeaders(
    req.headers.get("origin"),
  );

  const respond = (
    error: string,
    status: number,
    message?: string,
  ) =>
    NextResponse.json(
      { error, ...(message ? { message } : {}) },
      { status, headers: corsHeaders },
    );

  try {
    const token = getTokenFromRequest(req);

    if (!token || !SECRET) {
      return respond("LOGIN_REQUIRED", 401);
    }

    let decoded: TokenPayload;

    try {
      decoded = jwt.verify(token, SECRET) as TokenPayload;
    } catch {
      return respond("LOGIN_REQUIRED", 401);
    }

    if (!mongoose.isValidObjectId(decoded.userId)) {
      return respond("LOGIN_REQUIRED", 401);
    }

    await connectDB();

    const user = await User.findById(decoded.userId).select(
      "username proExpires activeDeviceId",
    );

    if (!user) {
      return respond("LOGIN_REQUIRED", 401);
    }

    const isPro =
      !!user.proExpires &&
      new Date(user.proExpires).getTime() > Date.now();

    if (!isPro) {
      return respond("PRO_REQUIRED", 403);
    }

    const body = await req.json();

    const matchId = String(body.matchId || "");

    if (!mongoose.isValidObjectId(matchId)) {
      return respond("MATCH_REQUIRED", 400);
    }

    if (
      body.scoreA === "" ||
      body.scoreB === "" ||
      body.scoreA == null ||
      body.scoreB == null
    ) {
      return respond("INVALID_SCORE", 400);
    }

    const scoreA = Number(body.scoreA);
    const scoreB = Number(body.scoreB);

    if (
      !Number.isInteger(scoreA) ||
      !Number.isInteger(scoreB) ||
      !validScore(scoreA, scoreB)
    ) {
      return respond(
        "INVALID_SCORE",
        400,
        "Зөв score: 3-0, 3-1, 3-2, 0-3, 1-3, 2-3",
      );
    }

    const activeSeason = await PredictionSeason.findOne({
      active: true,
      finished: false,
    }).select("_id");

    if (!activeSeason) {
      return respond(
        "NO_ACTIVE_SEASON",
        400,
        "Одоогоор идэвхтэй улирал байхгүй.",
      );
    }

    const match = await PredictionMatch.findById(matchId);

    if (!match) {
      return respond("MATCH_NOT_FOUND", 404);
    }

    if (
      !match.seasonId ||
      String(match.seasonId) !== String(activeSeason._id)
    ) {
      return respond(
        "SEASON_NOT_ACTIVE",
        400,
        "Энэ тоглолт идэвхтэй улиралд хамаарахгүй.",
      );
    }

    if (match.hidden || !match.predictionOpen) {
      return respond("PREDICTION_CLOSED", 400);
    }

    if (match.finished || match.settled) {
      return respond("MATCH_FINISHED", 400);
    }

    const prediction = await Prediction.findOneAndUpdate(
      {
        userId: user._id,
        matchId: match._id,
      },
      {
        $set: {
          username: user.username,
          seasonId: activeSeason._id,
          scoreA,
          scoreB,
          points: 0,
          isCorrect: false,
          settled: false,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      },
    );

    return NextResponse.json(
      {
        success: true,
        prediction,
      },
      { headers: corsHeaders },
    );
  } catch (err) {
    console.error("PREDICTION SUBMIT ERROR:", err);

    return respond("SERVER_ERROR", 500);
  }
}
