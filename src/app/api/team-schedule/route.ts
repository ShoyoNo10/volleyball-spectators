// import { NextResponse } from "next/server";
// import mongoose from "mongoose";
// import { connectDB } from "@/src/lib/mongodb";
// import TeamSchedule from "@/src/models/TeamSchedule";

// /* GET */
// export async function GET(req: Request) {
//   await connectDB();

//   const { searchParams } = new URL(req.url);
//   const teamId = searchParams.get("teamId");

//   const filter: { teamId?: mongoose.Types.ObjectId } = {};
//   if (teamId) {
//     filter.teamId = new mongoose.Types.ObjectId(teamId);
//   }

//   const data = await TeamSchedule.find(filter).sort({
//     matchDate: 1,
//     matchTime: 1,
//   });

//   return NextResponse.json(data);
// }

// /* POST */
// export async function POST(req: Request) {
//   await connectDB();
//   const body = await req.json();

//   const created = await TeamSchedule.create({
//     teamId: new mongoose.Types.ObjectId(body.teamId),
//     teamA: body.teamA,
//     teamB: body.teamB,
//     logoA: body.logoA,
//     logoB: body.logoB,
//     gender: body.gender,
//     week: body.week,
//     matchDate: body.matchDate,
//     matchTime: body.matchTime,
//     finished: false,
//     finalA: 0,
//     finalB: 0,
//     sets: [],
//   });

//   return NextResponse.json(created);
// }

// /* PATCH */
// export async function PATCH(req: Request) {
//   await connectDB();
//   const body = await req.json();

//   const { id, ...update } = body;

//   await TeamSchedule.findByIdAndUpdate(id, update);
//   return NextResponse.json({ success: true });
// }

// /* DELETE */
// export async function DELETE(req: Request) {
//   await connectDB();
//   const { id } = await req.json();

//   await TeamSchedule.findByIdAndDelete(id);
//   return NextResponse.json({ success: true });
// }




import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";
import TeamSchedule from "@/src/models/TeamSchedule";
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

    const filter: {
      teamId?: mongoose.Types.ObjectId;
    } = {};

    if (teamId) {
      if (
        !mongoose.Types.ObjectId.isValid(teamId)
      ) {
        return NextResponse.json(
          { error: "Invalid teamId" },
          {
            status: 400,
            headers: corsHeaders,
          },
        );
      }

      filter.teamId =
        new mongoose.Types.ObjectId(teamId);
    }

    const data =
      await TeamSchedule.find(filter).sort({
        matchDate: 1,
        matchTime: 1,
      });

    return NextResponse.json(data, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error(
      "GET TEAM SCHEDULE ERROR:",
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

/* ================= POST ================= */

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    if (
      !body.teamId ||
      !mongoose.Types.ObjectId.isValid(
        body.teamId,
      )
    ) {
      return NextResponse.json(
        { error: "Invalid teamId" },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const created =
      await TeamSchedule.create({
        teamId:
          new mongoose.Types.ObjectId(
            body.teamId,
          ),

        teamA: body.teamA,
        teamB: body.teamB,

        logoA: body.logoA,
        logoB: body.logoB,

        gender: body.gender,
        week: body.week,

        matchDate: body.matchDate,
        matchTime: body.matchTime,

        finished: false,

        finalA: 0,
        finalB: 0,

        sets: [],
      });

    return NextResponse.json(created, {
      status: 201,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error(
      "CREATE TEAM SCHEDULE ERROR:",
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

/* ================= PATCH ================= */

export async function PATCH(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    const { id, ...update } = body;

    if (
      !id ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return NextResponse.json(
        { error: "Invalid id" },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    await TeamSchedule.findByIdAndUpdate(
      id,
      update,
    );

    return NextResponse.json(
      { success: true },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "UPDATE TEAM SCHEDULE ERROR:",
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

/* ================= DELETE ================= */

export async function DELETE(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const { id } = await req.json();

    if (
      !id ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return NextResponse.json(
        { error: "Invalid id" },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    await TeamSchedule.findByIdAndDelete(id);

    return NextResponse.json(
      { success: true },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "DELETE TEAM SCHEDULE ERROR:",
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