// import {
//   NextRequest,
//   NextResponse,
// } from "next/server";

// import { connectDB } from "@/src/lib/mongodb";

// import PredictionMatch from "@/src/models/PredictionMatch";

// export const dynamic = "force-dynamic";

// /* ================= GET ================= */

// export async function GET() {
//   try {
//     await connectDB();

//     const matches =
//       await PredictionMatch.find()
//         .sort({
//           createdAt: -1,
//         })
//         .lean();

//     return NextResponse.json(matches, {
//       headers: {
//         "Cache-Control": "no-store",
//       },
//     });
//   } catch (err) {
//     console.error(
//       "ADMIN PREDICTION GET ERROR:",
//       err,
//     );

//     return NextResponse.json(
//       {
//         error: "Failed to load",
//       },
//       {
//         status: 500,
//       },
//     );
//   }
// }

// /* ================= POST ================= */

// export async function POST(
//   req: NextRequest,
// ) {
//   try {
//     await connectDB();

//     const body = await req.json();

//     if (
//       !body.teamA ||
//       !body.teamB ||
//       !body.date ||
//       !body.time
//     ) {
//       return NextResponse.json(
//         {
//           error:
//             "teamA, teamB, date, time required",
//         },
//         {
//           status: 400,
//         },
//       );
//     }

//     const created =
//       await PredictionMatch.create({
//         teamA: String(
//           body.teamA,
//         ).trim(),

//         teamB: String(
//           body.teamB,
//         ).trim(),

//         logoA:
//           body.logoA || "",

//         logoB:
//           body.logoB || "",

//         competition:
//           body.competition || "",

//         date: body.date,

//         time: body.time,

//         predictionOpen:
//           body.predictionOpen !== false,

//         hidden: false,
//       });

//     return NextResponse.json(created);
//   } catch (err) {
//     console.error(
//       "ADMIN PREDICTION POST ERROR:",
//       err,
//     );

//     return NextResponse.json(
//       {
//         error: "Failed",
//         message:
//           err instanceof Error
//             ? err.message
//             : String(err),
//       },
//       {
//         status: 500,
//       },
//     );
//   }
// }

// /* ================= PATCH ================= */

// export async function PATCH(
//   req: NextRequest,
// ) {
//   try {
//     await connectDB();

//     const body = await req.json();

//     if (!body.id) {
//       return NextResponse.json(
//         {
//           error: "id required",
//         },
//         {
//           status: 400,
//         },
//       );
//     }

//     const update: Record<
//       string,
//       unknown
//     > = {};

//     if (
//       typeof body.predictionOpen ===
//       "boolean"
//     ) {
//       update.predictionOpen =
//         body.predictionOpen;
//     }

//     if (
//       typeof body.hidden === "boolean"
//     ) {
//       update.hidden =
//         body.hidden;
//     }

//     if (
//       typeof body.teamA === "string"
//     ) {
//       update.teamA =
//         body.teamA;
//     }

//     if (
//       typeof body.teamB === "string"
//     ) {
//       update.teamB =
//         body.teamB;
//     }

//     if (
//       typeof body.logoA === "string"
//     ) {
//       update.logoA =
//         body.logoA;
//     }

//     if (
//       typeof body.logoB === "string"
//     ) {
//       update.logoB =
//         body.logoB;
//     }

//     if (
//       typeof body.competition ===
//       "string"
//     ) {
//       update.competition =
//         body.competition;
//     }

//     if (
//       typeof body.date === "string"
//     ) {
//       update.date =
//         body.date;
//     }

//     if (
//       typeof body.time === "string"
//     ) {
//       update.time =
//         body.time;
//     }

//     const updated =
//       await PredictionMatch.findByIdAndUpdate(
//         body.id,
//         update,
//         {
//           new: true,
//         },
//       );

//     if (!updated) {
//       return NextResponse.json(
//         {
//           error:
//             "Match not found",
//         },
//         {
//           status: 404,
//         },
//       );
//     }

//     return NextResponse.json(updated);
//   } catch (err) {
//     console.error(
//       "ADMIN PREDICTION PATCH ERROR:",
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

// /* ================= DELETE ================= */

// export async function DELETE(
//   req: NextRequest,
// ) {
//   try {
//     await connectDB();

//     const { id } =
//       await req.json();

//     if (!id) {
//       return NextResponse.json(
//         {
//           error: "id required",
//         },
//         {
//           status: 400,
//         },
//       );
//     }

//     await PredictionMatch.findByIdAndDelete(
//       id,
//     );

//     return NextResponse.json({
//       success: true,
//     });
//   } catch (err) {
//     console.error(
//       "ADMIN PREDICTION DELETE ERROR:",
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
import PredictionSeason from "@/src/models/PredictionSeason";

export const dynamic = "force-dynamic";

/* ================= GET ================= */

export async function GET() {
  try {
    await connectDB();

    const matches = await PredictionMatch.find()
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(matches, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("ADMIN PREDICTION GET ERROR:", err);

    return NextResponse.json(
      { error: "Failed to load" },
      { status: 500 },
    );
  }
}

/* ================= POST ================= */

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();

    if (
      !body.teamA ||
      !body.teamB ||
      !body.date ||
      !body.time
    ) {
      return NextResponse.json(
        {
          error: "teamA, teamB, date, time required",
        },
        { status: 400 },
      );
    }

    const activeSeason = await PredictionSeason.findOne({
      active: true,
      finished: false,
    });

    if (!activeSeason) {
      return NextResponse.json(
        {
          error: "NO_ACTIVE_SEASON",
          message:
            "Эхлээд шинэ улирал үүсгэж идэвхжүүлнэ үү.",
        },
        { status: 400 },
      );
    }

    const created = await PredictionMatch.create({
      teamA: String(body.teamA).trim(),
      teamB: String(body.teamB).trim(),

      logoA: body.logoA || "",
      logoB: body.logoB || "",

      competition: body.competition || "",

      seasonId: activeSeason._id,

      date: body.date,
      time: body.time,

      predictionOpen: body.predictionOpen !== false,
      hidden: false,
    });

    return NextResponse.json(created);
  } catch (err) {
    console.error("ADMIN PREDICTION POST ERROR:", err);

    return NextResponse.json(
      {
        error: "Failed",
        message:
          err instanceof Error ? err.message : String(err),
      },
      { status: 500 },
    );
  }
}

/* ================= PATCH ================= */

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();

    if (!mongoose.isValidObjectId(body.id)) {
      return NextResponse.json(
        { error: "Valid id required" },
        { status: 400 },
      );
    }

    const match = await PredictionMatch.findById(body.id);

    if (!match) {
      return NextResponse.json(
        { error: "Match not found" },
        { status: 404 },
      );
    }

    const update: Record<string, unknown> = {};

    const fields = [
      "predictionOpen",
      "hidden",
      "teamA",
      "teamB",
      "logoA",
      "logoB",
      "competition",
      "date",
      "time",
    ] as const;

    for (const field of fields) {
      if (typeof body[field] === "boolean" &&
          (field === "predictionOpen" || field === "hidden")) {
        update[field] = body[field];
      } else if (
        typeof body[field] === "string" &&
        field !== "predictionOpen" &&
        field !== "hidden"
      ) {
        update[field] = body[field];
      }
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json(
        { error: "Nothing to update" },
        { status: 400 },
      );
    }

    if (match.settled && update.predictionOpen === true) {
      return NextResponse.json(
        {
          error: "SETTLED_MATCH",
          message: "Үр дүн батлагдсан тоглолтыг нээх боломжгүй.",
        },
        { status: 400 },
      );
    }

    if (update.predictionOpen === true) {
      const activeSeason = await PredictionSeason.findOne({
        active: true,
        finished: false,
      }).select("_id");

      if (
        !activeSeason ||
        String(match.seasonId || "") !==
          String(activeSeason._id)
      ) {
        return NextResponse.json(
          {
            error: "SEASON_NOT_ACTIVE",
            message:
              "Зөвхөн идэвхтэй улирлын тоглолтыг нээж болно.",
          },
          { status: 400 },
        );
      }
    }

    const updated = await PredictionMatch.findByIdAndUpdate(
      body.id,
      { $set: update },
      { new: true, runValidators: true },
    );

    return NextResponse.json(updated);
  } catch (err) {
    console.error("ADMIN PREDICTION PATCH ERROR:", err);

    return NextResponse.json(
      { error: "Failed" },
      { status: 500 },
    );
  }
}

/* ================= DELETE ================= */

export async function DELETE(req: NextRequest) {
  try {
    await connectDB();

    const { id } = await req.json();

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { error: "Valid id required" },
        { status: 400 },
      );
    }

    const match = await PredictionMatch.findById(id);

    if (!match) {
      return NextResponse.json(
        { error: "Match not found" },
        { status: 404 },
      );
    }

    if (match.settled) {
      return NextResponse.json(
        {
          error: "SETTLED_MATCH",
          message:
            "Оноо бодогдсон тоглолтыг устгах боломжгүй.",
        },
        { status: 400 },
      );
    }

    const activeSeason = await PredictionSeason.findOne({
      active: true,
      finished: false,
    }).select("_id");

    if (
      !activeSeason ||
      String(match.seasonId || "") !==
        String(activeSeason._id)
    ) {
      return NextResponse.json(
        {
          error: "SEASON_NOT_ACTIVE",
          message:
            "Зөвхөн идэвхтэй улирлын тоглолтыг устгаж болно.",
        },
        { status: 400 },
      );
    }

    await PredictionMatch.findByIdAndDelete(id);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("ADMIN PREDICTION DELETE ERROR:", err);

    return NextResponse.json(
      { error: "Failed" },
      { status: 500 },
    );
  }
}
