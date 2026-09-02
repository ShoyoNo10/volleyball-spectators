// import { NextResponse } from "next/server";

// import { connectDB } from "@/src/lib/mongodb";

// import PredictionMatch from "@/src/models/PredictionMatch";

// export const dynamic = "force-dynamic";

// export async function GET() {
//   try {
//     await connectDB();

//     const matches = await PredictionMatch.find()
//       .sort({
//         date: 1,
//         time: 1,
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

export const dynamic = "force-dynamic";

export async function GET() {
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
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("PREDICTION MATCH GET ERROR:", err);

    return NextResponse.json(
      {
        error: "Failed to load prediction matches",
      },
      {
        status: 500,
      },
    );
  }
}