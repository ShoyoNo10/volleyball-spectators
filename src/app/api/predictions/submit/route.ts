// import { NextRequest, NextResponse } from "next/server";
// import jwt from "jsonwebtoken";

// import { connectDB } from "@/src/lib/mongodb";

// import User from "@/src/models/User";
// import Prediction from "@/src/models/Prediction";
// import PredictionMatch from "@/src/models/PredictionMatch";

// interface TokenPayload {
//   userId: string;
// }

// const SECRET = process.env.JWT_SECRET as string;

// function getTokenFromRequest(req: NextRequest) {
//   const authorization =
//     req.headers.get("authorization");

//   if (authorization?.startsWith("Bearer ")) {
//     return authorization.slice(7);
//   }

//   return req.cookies.get("token")?.value || null;
// }

// function validScore(a: number, b: number) {
//   return (
//     (a === 3 && b >= 0 && b <= 2) ||
//     (b === 3 && a >= 0 && a <= 2)
//   );
// }

// export async function POST(req: NextRequest) {
//   try {
//     const token = getTokenFromRequest(req);

//     if (!token) {
//       return NextResponse.json(
//         {
//           error: "LOGIN_REQUIRED",
//         },
//         {
//           status: 401,
//         },
//       );
//     }

//     let decoded: TokenPayload;

//     try {
//       decoded = jwt.verify(
//         token,
//         SECRET,
//       ) as TokenPayload;
//     } catch {
//       return NextResponse.json(
//         {
//           error: "LOGIN_REQUIRED",
//         },
//         {
//           status: 401,
//         },
//       );
//     }

//     await connectDB();

//     const user = await User.findById(
//       decoded.userId,
//     ).select(
//       "username proExpires activeDeviceId",
//     );

//     if (!user) {
//       return NextResponse.json(
//         {
//           error: "LOGIN_REQUIRED",
//         },
//         {
//           status: 401,
//         },
//       );
//     }

//     /*
//      * PRO CHECK
//      */
//     const isPro =
//       !!user.proExpires &&
//       new Date(
//         user.proExpires,
//       ).getTime() > Date.now();

//     if (!isPro) {
//       return NextResponse.json(
//         {
//           error: "PRO_REQUIRED",
//         },
//         {
//           status: 403,
//         },
//       );
//     }

//     const body = await req.json();

//     const matchId = String(
//       body.matchId || "",
//     );

//     const scoreA = Number(body.scoreA);
//     const scoreB = Number(body.scoreB);

//     if (!matchId) {
//       return NextResponse.json(
//         {
//           error: "MATCH_REQUIRED",
//         },
//         {
//           status: 400,
//         },
//       );
//     }

//     if (
//       !Number.isInteger(scoreA) ||
//       !Number.isInteger(scoreB)
//     ) {
//       return NextResponse.json(
//         {
//           error: "INVALID_SCORE",
//         },
//         {
//           status: 400,
//         },
//       );
//     }

//     if (!validScore(scoreA, scoreB)) {
//       return NextResponse.json(
//         {
//           error: "INVALID_SCORE",
//           message:
//             "Зөв score: 3-0, 3-1, 3-2, 0-3, 1-3, 2-3",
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
//           error: "MATCH_NOT_FOUND",
//         },
//         {
//           status: 404,
//         },
//       );
//     }

//     if (!match.predictionOpen) {
//       return NextResponse.json(
//         {
//           error: "PREDICTION_CLOSED",
//         },
//         {
//           status: 400,
//         },
//       );
//     }

//     if (match.finished || match.settled) {
//       return NextResponse.json(
//         {
//           error: "MATCH_FINISHED",
//         },
//         {
//           status: 400,
//         },
//       );
//     }

//     /*
//      * predictionOpen байгаа үед
//      * user таамгаа өөрчилж болно.
//      */
//     const prediction =
//       await Prediction.findOneAndUpdate(
//         {
//           userId: user._id,
//           matchId: match._id,
//         },
//         {
//           $set: {
//             username: user.username,
//             scoreA,
//             scoreB,

//             // өмнө settle болоогүй учраас reset
//             points: 0,
//             isCorrect: false,
//             settled: false,
//           },
//         },
//         {
//           upsert: true,
//           new: true,
//           setDefaultsOnInsert: true,
//         },
//       );

//     return NextResponse.json({
//       success: true,
//       prediction,
//     });
//   } catch (err) {
//     console.error(
//       "PREDICTION SUBMIT ERROR:",
//       err,
//     );

//     return NextResponse.json(
//       {
//         error: "SERVER_ERROR",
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

import jwt from "jsonwebtoken";

import { connectDB } from "@/src/lib/mongodb";

import User from "@/src/models/User";
import Prediction from "@/src/models/Prediction";
import PredictionMatch from "@/src/models/PredictionMatch";

import { getCorsHeaders } from "@/src/lib/cors";

interface TokenPayload {
  userId: string;
}

const SECRET =
  process.env.JWT_SECRET as string;

/* ================= TOKEN ================= */

function getTokenFromRequest(
  req: NextRequest,
) {
  const authorization =
    req.headers.get("authorization");

  if (
    authorization?.startsWith(
      "Bearer ",
    )
  ) {
    return authorization.slice(7);
  }

  return (
    req.cookies.get("token")?.value ||
    null
  );
}

/* ================= SCORE ================= */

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

/* ================= OPTIONS ================= */

export async function OPTIONS(
  req: NextRequest,
) {
  const origin =
    req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

/* ================= POST ================= */

export async function POST(
  req: NextRequest,
) {
  const origin =
    req.headers.get("origin");

  const corsHeaders =
    getCorsHeaders(origin);

  try {
    /* =========================
       TOKEN
    ========================= */

    const token =
      getTokenFromRequest(req);

    if (!token) {
      return NextResponse.json(
        {
          error:
            "LOGIN_REQUIRED",
        },
        {
          status: 401,
          headers:
            corsHeaders,
        },
      );
    }

    let decoded: TokenPayload;

    try {
      decoded =
        jwt.verify(
          token,
          SECRET,
        ) as TokenPayload;
    } catch {
      return NextResponse.json(
        {
          error:
            "LOGIN_REQUIRED",
        },
        {
          status: 401,
          headers:
            corsHeaders,
        },
      );
    }

    /* =========================
       DB
    ========================= */

    await connectDB();

    const user =
      await User.findById(
        decoded.userId,
      ).select(
        "username proExpires activeDeviceId",
      );

    if (!user) {
      return NextResponse.json(
        {
          error:
            "LOGIN_REQUIRED",
        },
        {
          status: 401,
          headers:
            corsHeaders,
        },
      );
    }

    /* =========================
       PRO CHECK
    ========================= */

    const isPro =
      !!user.proExpires &&
      new Date(
        user.proExpires,
      ).getTime() >
        Date.now();

    if (!isPro) {
      return NextResponse.json(
        {
          error:
            "PRO_REQUIRED",
        },
        {
          status: 403,
          headers:
            corsHeaders,
        },
      );
    }

    /* =========================
       BODY
    ========================= */

    const body =
      await req.json();

    const matchId =
      String(
        body.matchId ||
          "",
      );

    const scoreA =
      Number(
        body.scoreA,
      );

    const scoreB =
      Number(
        body.scoreB,
      );

    if (!matchId) {
      return NextResponse.json(
        {
          error:
            "MATCH_REQUIRED",
        },
        {
          status: 400,
          headers:
            corsHeaders,
        },
      );
    }

    if (
      !Number.isInteger(
        scoreA,
      ) ||
      !Number.isInteger(
        scoreB,
      )
    ) {
      return NextResponse.json(
        {
          error:
            "INVALID_SCORE",
        },
        {
          status: 400,
          headers:
            corsHeaders,
        },
      );
    }

    /* =========================
       VALID VOLLEYBALL SCORE
    ========================= */

    if (
      !validScore(
        scoreA,
        scoreB,
      )
    ) {
      return NextResponse.json(
        {
          error:
            "INVALID_SCORE",

          message:
            "Зөв score: 3-0, 3-1, 3-2, 0-3, 1-3, 2-3",
        },
        {
          status: 400,
          headers:
            corsHeaders,
        },
      );
    }

    /* =========================
       MATCH
    ========================= */

    const match =
      await PredictionMatch.findById(
        matchId,
      );

    if (!match) {
      return NextResponse.json(
        {
          error:
            "MATCH_NOT_FOUND",
        },
        {
          status: 404,
          headers:
            corsHeaders,
        },
      );
    }

    if (
      !match.predictionOpen
    ) {
      return NextResponse.json(
        {
          error:
            "PREDICTION_CLOSED",
        },
        {
          status: 400,
          headers:
            corsHeaders,
        },
      );
    }

    if (
      match.finished ||
      match.settled
    ) {
      return NextResponse.json(
        {
          error:
            "MATCH_FINISHED",
        },
        {
          status: 400,
          headers:
            corsHeaders,
        },
      );
    }

    /* =========================
       SAVE / UPDATE
    ========================= */

    const prediction =
      await Prediction.findOneAndUpdate(
        {
          userId:
            user._id,

          matchId:
            match._id,
        },
        {
          $set: {
            username:
              user.username,

            scoreA,
            scoreB,

            points: 0,

            isCorrect:
              false,

            settled:
              false,
          },
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert:
            true,
        },
      );

    return NextResponse.json(
      {
        success: true,
        prediction,
      },
      {
        headers:
          corsHeaders,
      },
    );
  } catch (err) {
    console.error(
      "PREDICTION SUBMIT ERROR:",
      err,
    );

    return NextResponse.json(
      {
        error:
          "SERVER_ERROR",
      },
      {
        status: 500,
        headers:
          corsHeaders,
      },
    );
  }
}