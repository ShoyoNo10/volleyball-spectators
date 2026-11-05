


// import { NextResponse } from "next/server";

// import { connectDB } from "@/src/lib/mongodb";
// import PredictionMatch from "@/src/models/PredictionMatch";
// import { getCorsHeaders } from "@/src/lib/cors";

// export const dynamic = "force-dynamic";

// /* ================= OPTIONS ================= */

// export async function OPTIONS(req: Request) {
//   const origin = req.headers.get("origin");

//   return new NextResponse(null, {
//     status: 204,
//     headers: getCorsHeaders(origin),
//   });
// }

// /* ================= GET ================= */

// export async function GET(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders = getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const matches = await PredictionMatch.find({
//       hidden: { $ne: true },
//     })
//       .sort({
//         createdAt: -1,
//       })
//       .lean();

//     return NextResponse.json(matches, {
//       headers: {
//         ...corsHeaders,
//         "Cache-Control": "no-store",
//       },
//     });
//   } catch (err) {
//     console.error(
//       "PREDICTION MATCH GET ERROR:",
//       err,
//     );

//     return NextResponse.json(
//       {
//         error: "Failed to load prediction matches",
//       },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }





import { NextResponse } from "next/server";

import { connectDB } from "@/src/lib/mongodb";
import PredictionMatch from "@/src/models/PredictionMatch";
import PredictionSeason from "@/src/models/PredictionSeason";
import { getCorsHeaders } from "@/src/lib/cors";

export const dynamic = "force-dynamic";

/* ================= OPTIONS ================= */

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

/* ================= GET ================= */

export async function GET(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  const headers = {
    ...corsHeaders,
    "Cache-Control": "no-store",
  };

  try {
    await connectDB();

    /* =========================
       ACTIVE SEASON
    ========================= */

    const activeSeason =
      await PredictionSeason.findOne({
        active: true,
        finished: false,
      })
        .select("_id")
        .lean();

    /* =========================
       NO ACTIVE SEASON
    ========================= */

    if (!activeSeason) {
      return NextResponse.json([], {
        headers,
      });
    }

    /* =========================
       ACTIVE SEASON MATCHES
    ========================= */

    const matches = await PredictionMatch.find({
      seasonId: activeSeason._id,
      hidden: { $ne: true },
    })
      .sort({
        createdAt: -1,
      })
      .lean();

    return NextResponse.json(matches, {
      headers,
    });
  } catch (err) {
    console.error(
      "PREDICTION MATCH GET ERROR:",
      err,
    );

    return NextResponse.json(
      {
        error: "Failed to load prediction matches",
      },
      {
        status: 500,
        headers,
      },
    );
  }
}
