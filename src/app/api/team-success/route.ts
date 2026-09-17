// import { NextResponse } from "next/server";
// import mongoose from "mongoose";
// import { connectDB } from "@/src/lib/mongodb";
// import TeamSuccess from "@/src/models/TeamSuccess";

// /* ================= GET ================= */
// export async function GET(req: Request) {
//   await connectDB();
//   const { searchParams } = new URL(req.url);
//   const teamId = searchParams.get("teamId");

//   if (!teamId) {
//     return NextResponse.json([], { status: 200 });
//   }

//   const doc = await TeamSuccess.findOne({
//     teamId: new mongoose.Types.ObjectId(teamId),
//   });

//   return NextResponse.json(doc);
// }

// /* ================= POST (ADD COMPETITION) ================= */
// export async function POST(req: Request) {
//   await connectDB();
//   const body = await req.json();

//   const teamId = new mongoose.Types.ObjectId(body.teamId);

//   const competitionBlock = {
//     competitionName: String(body.competitionName),
//     appearances: Number(body.appearances || 0),
//     firstYear: Number(body.firstYear || 0),
//     bestResults: Array.isArray(body.bestResults)
//       ? body.bestResults.map((r: { title: string; year: number }) => ({
//           title: r.title,
//           year: Number(r.year),
//         }))
//       : [],
//   };

//   const doc = await TeamSuccess.findOneAndUpdate(
//     { teamId },
//     {
//       $push: { competitions: competitionBlock },
//     },
//     { upsert: true, new: true }
//   );

//   return NextResponse.json(doc);
// }

// /* ================= PATCH (UPDATE COMPETITION) ================= */
// export async function PATCH(req: Request) {
//   await connectDB();
//   const body = await req.json();

//   const { teamId, competitionId, competitionName, appearances, firstYear, bestResults } = body;

//   const updated = await TeamSuccess.findOneAndUpdate(
//     {
//       teamId: new mongoose.Types.ObjectId(teamId),
//       "competitions._id": new mongoose.Types.ObjectId(competitionId),
//     },
//     {
//       $set: {
//         "competitions.$.competitionName": competitionName,
//         "competitions.$.appearances": Number(appearances),
//         "competitions.$.firstYear": Number(firstYear),
//         "competitions.$.bestResults": Array.isArray(bestResults)
//           ? bestResults.map((r: { title: string; year: number }) => ({
//               title: r.title,
//               year: Number(r.year),
//             }))
//           : [],
//       },
//     },
//     { new: true }
//   );

//   return NextResponse.json(updated);
// }

// /* ================= DELETE (REMOVE COMPETITION) ================= */
// export async function DELETE(req: Request) {
//   await connectDB();
//   const body = await req.json();

//   const { teamId, competitionId } = body;

//   const updated = await TeamSuccess.findOneAndUpdate(
//     { teamId: new mongoose.Types.ObjectId(teamId) },
//     {
//       $pull: {
//         competitions: { _id: new mongoose.Types.ObjectId(competitionId) },
//       },
//     },
//     { new: true }
//   );

//   return NextResponse.json(updated);
// }




import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";
import TeamSuccess from "@/src/models/TeamSuccess";
import { getCorsHeaders } from "@/src/lib/cors";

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

    const { searchParams } = new URL(req.url);
    const teamId = searchParams.get("teamId");

    if (!teamId) {
      return NextResponse.json([], {
        status: 200,
        headers: corsHeaders,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return NextResponse.json(
        { error: "Invalid teamId" },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const doc = await TeamSuccess.findOne({
      teamId: new mongoose.Types.ObjectId(teamId),
    });

    return NextResponse.json(doc, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error("GET TEAM SUCCESS ERROR:", error);

    return NextResponse.json(
      { error: "Server error" },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* ================= POST ================= */

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    if (
      !body.teamId ||
      !mongoose.Types.ObjectId.isValid(body.teamId)
    ) {
      return NextResponse.json(
        { error: "Invalid teamId" },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const teamId = new mongoose.Types.ObjectId(
      body.teamId,
    );

    const competitionBlock = {
      competitionName: String(
        body.competitionName,
      ),

      appearances: Number(
        body.appearances || 0,
      ),

      firstYear: Number(
        body.firstYear || 0,
      ),

      bestResults: Array.isArray(
        body.bestResults,
      )
        ? body.bestResults.map(
            (r: {
              title: string;
              year: number;
            }) => ({
              title: r.title,
              year: Number(r.year),
            }),
          )
        : [],
    };

    const doc =
      await TeamSuccess.findOneAndUpdate(
        { teamId },
        {
          $push: {
            competitions: competitionBlock,
          },
        },
        {
          upsert: true,
          new: true,
        },
      );

    return NextResponse.json(doc, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error("POST TEAM SUCCESS ERROR:", error);

    return NextResponse.json(
      { error: "Server error" },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* ================= PATCH ================= */

export async function PATCH(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    const {
      teamId,
      competitionId,
      competitionName,
      appearances,
      firstYear,
      bestResults,
    } = body;

    if (
      !teamId ||
      !mongoose.Types.ObjectId.isValid(teamId) ||
      !competitionId ||
      !mongoose.Types.ObjectId.isValid(
        competitionId,
      )
    ) {
      return NextResponse.json(
        { error: "Invalid ID" },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const updated =
      await TeamSuccess.findOneAndUpdate(
        {
          teamId:
            new mongoose.Types.ObjectId(
              teamId,
            ),

          "competitions._id":
            new mongoose.Types.ObjectId(
              competitionId,
            ),
        },
        {
          $set: {
            "competitions.$.competitionName":
              competitionName,

            "competitions.$.appearances":
              Number(appearances),

            "competitions.$.firstYear":
              Number(firstYear),

            "competitions.$.bestResults":
              Array.isArray(bestResults)
                ? bestResults.map(
                    (r: {
                      title: string;
                      year: number;
                    }) => ({
                      title: r.title,
                      year: Number(
                        r.year,
                      ),
                    }),
                  )
                : [],
          },
        },
        {
          new: true,
        },
      );

    return NextResponse.json(updated, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error("PATCH TEAM SUCCESS ERROR:", error);

    return NextResponse.json(
      { error: "Server error" },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* ================= DELETE ================= */

export async function DELETE(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    const {
      teamId,
      competitionId,
    } = body;

    if (
      !teamId ||
      !mongoose.Types.ObjectId.isValid(teamId) ||
      !competitionId ||
      !mongoose.Types.ObjectId.isValid(
        competitionId,
      )
    ) {
      return NextResponse.json(
        { error: "Invalid ID" },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const updated =
      await TeamSuccess.findOneAndUpdate(
        {
          teamId:
            new mongoose.Types.ObjectId(
              teamId,
            ),
        },
        {
          $pull: {
            competitions: {
              _id:
                new mongoose.Types.ObjectId(
                  competitionId,
                ),
            },
          },
        },
        {
          new: true,
        },
      );

    return NextResponse.json(updated, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error(
      "DELETE TEAM SUCCESS ERROR:",
      error,
    );

    return NextResponse.json(
      { error: "Server error" },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}