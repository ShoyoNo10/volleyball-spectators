// import { NextResponse } from "next/server";

// import { connectDB } from "@/src/lib/mongodb";
// import PredictionMatch from "@/src/models/PredictionMatch";

// export const dynamic = "force-dynamic";

// export async function GET() {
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
//         "Cache-Control": "no-store",
//       },
//     });
//   } catch (err) {
//     console.error("PREDICTION MATCH GET ERROR:", err);

//     return NextResponse.json(
//       {
//         error: "Failed to load prediction matches",
//       },
//       {
//         status: 500,
//       },
//     );
//   }
// }




import { NextResponse } from "next/server";

import { connectDB } from "@/src/lib/mongodb";
import PredictionMatch from "@/src/models/PredictionMatch";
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

  try {
    await connectDB();

    const matches = await PredictionMatch.find({
      hidden: { $ne: true },
    })
      .sort({
        createdAt: -1,
      })
      .lean();

    return NextResponse.json(matches, {
      headers: {
        ...corsHeaders,
        "Cache-Control": "no-store",
      },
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
        headers: corsHeaders,
      },
    );
  }
}