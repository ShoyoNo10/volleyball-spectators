// import { NextResponse } from "next/server";
// import mongoose from "mongoose";


// import { connectDB } from "@/src/lib/mongodb";
// import TeamSchedule from "@/src/models/TeamSchedule";
// import { getCorsHeaders } from "@/src/lib/cors";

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

//     const { searchParams } = new URL(req.url);
//     const teamId = searchParams.get("teamId");

//     const filter: {
//       teamId?: mongoose.Types.ObjectId;
//     } = {};

//     if (teamId) {
//       if (
//         !mongoose.Types.ObjectId.isValid(teamId)
//       ) {
//         return NextResponse.json(
//           { error: "Invalid teamId" },
//           {
//             status: 400,
//             headers: corsHeaders,
//           },
//         );
//       }

//       filter.teamId =
//         new mongoose.Types.ObjectId(teamId);
//     }

//     const data =
//       await TeamSchedule.find(filter).sort({
//         matchDate: 1,
//         matchTime: 1,
//       });

//     return NextResponse.json(data, {
//       status: 200,
//       headers: corsHeaders,
//     });
//   } catch (error) {
//     console.error(
//       "GET TEAM SCHEDULE ERROR:",
//       error,
//     );

//     return NextResponse.json(
//       { error: "Server error" },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }

// /* ================= POST ================= */

// export async function POST(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders = getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const body = await req.json();

//     if (
//       !body.teamId ||
//       !mongoose.Types.ObjectId.isValid(
//         body.teamId,
//       )
//     ) {
//       return NextResponse.json(
//         { error: "Invalid teamId" },
//         {
//           status: 400,
//           headers: corsHeaders,
//         },
//       );
//     }

//     const created =
//       await TeamSchedule.create({
//         teamId:
//           new mongoose.Types.ObjectId(
//             body.teamId,
//           ),

//         teamA: body.teamA,
//         teamB: body.teamB,

//         logoA: body.logoA,
//         logoB: body.logoB,

//         gender: body.gender,
//         week: body.week,

//         matchDate: body.matchDate,
//         matchTime: body.matchTime,

//         finished: false,

//         finalA: 0,
//         finalB: 0,

//         sets: [],
//       });

//     return NextResponse.json(created, {
//       status: 201,
//       headers: corsHeaders,
//     });
//   } catch (error) {
//     console.error(
//       "CREATE TEAM SCHEDULE ERROR:",
//       error,
//     );

//     return NextResponse.json(
//       { error: "Server error" },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }

// /* ================= PATCH ================= */

// export async function PATCH(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders = getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const body = await req.json();

//     const { id, ...update } = body;

//     if (
//       !id ||
//       !mongoose.Types.ObjectId.isValid(id)
//     ) {
//       return NextResponse.json(
//         { error: "Invalid id" },
//         {
//           status: 400,
//           headers: corsHeaders,
//         },
//       );
//     }

//     await TeamSchedule.findByIdAndUpdate(
//       id,
//       update,
//     );

//     return NextResponse.json(
//       { success: true },
//       {
//         status: 200,
//         headers: corsHeaders,
//       },
//     );
//   } catch (error) {
//     console.error(
//       "UPDATE TEAM SCHEDULE ERROR:",
//       error,
//     );

//     return NextResponse.json(
//       { error: "Server error" },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }

// /* ================= DELETE ================= */

// export async function DELETE(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders = getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const { id } = await req.json();

//     if (
//       !id ||
//       !mongoose.Types.ObjectId.isValid(id)
//     ) {
//       return NextResponse.json(
//         { error: "Invalid id" },
//         {
//           status: 400,
//           headers: corsHeaders,
//         },
//       );
//     }

//     await TeamSchedule.findByIdAndDelete(id);

//     return NextResponse.json(
//       { success: true },
//       {
//         status: 200,
//         headers: corsHeaders,
//       },
//     );
//   } catch (error) {
//     console.error(
//       "DELETE TEAM SCHEDULE ERROR:",
//       error,
//     );

//     return NextResponse.json(
//       { error: "Server error" },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }




import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Game from "@/src/models/Game";
import Team from "@/src/models/Team";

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
    const includeGames =
      searchParams.get("includeGames") === "true";

    const filter: {
      teamId?: mongoose.Types.ObjectId;
    } = {};

    if (teamId) {
      if (!mongoose.Types.ObjectId.isValid(teamId)) {
        return NextResponse.json(
          { error: "Invalid teamId" },
          {
            status: 400,
            headers: corsHeaders,
          },
        );
      }

      filter.teamId = new mongoose.Types.ObjectId(teamId);
    }

    // Хуучин гараар нэмсэн хуваариуд
    const oldSchedules = await TeamSchedule.find(filter)
      .sort({
        matchDate: 1,
        matchTime: 1,
      })
      .lean();

    // Хуучин admin ажиллагааг хэвээр үлдээнэ
    if (!teamId || !includeGames) {
      return NextResponse.json(oldSchedules, {
        status: 200,
        headers: corsHeaders,
      });
    }

    const objectId = new mongoose.Types.ObjectId(teamId);

    type LinkedTeam = {
      _id: mongoose.Types.ObjectId;
      name?: string;
      flagUrl?: string;
    };

    type LinkedGame = {
      _id: mongoose.Types.ObjectId;
      teamAId?: LinkedTeam | null;
      teamBId?: LinkedTeam | null;
      teamA?: {
        name?: string;
        logo?: string;
      };
      teamB?: {
        name?: string;
        logo?: string;
      };
      gender?: "men" | "women";
      week?: string;
      date?: string;
      time?: string;
      finished?: boolean;
      score?: {
        a?: number;
        b?: number;
      };
      sets?: string[];
    };

    // Үндсэн Schedule-ээс тухайн багийн тоглолтуудыг авах
    const games = await Game.find({
      $or: [
        { teamAId: objectId },
        { teamBId: objectId },
      ],
    })
      .populate({
        path: "teamAId",
        model: Team,
        select: "name flagUrl",
      })
      .populate({
        path: "teamBId",
        model: Team,
        select: "name flagUrl",
      })
      .sort({
        date: 1,
        time: 1,
      })
      .lean<LinkedGame[]>();

    // Game-ийн мэдээллийг TeamSchedule формат руу хөрвүүлэх
    const autoSchedules = games.map((g) => {
      const sets = (g.sets || []).flatMap((set) => {
        const match = String(set).match(
          /^\s*(\d+)\s*[:\-–—]\s*(\d+)\s*$/,
        );

        if (!match) return [];

        return [
          {
            teamA: Number(match[1]),
            teamB: Number(match[2]),
          },
        ];
      });

      return {
        _id: g._id.toString(),
        teamId,

        teamA:
          g.teamAId?.name ||
          g.teamA?.name ||
          "",

        teamB:
          g.teamBId?.name ||
          g.teamB?.name ||
          "",

        logoA:
          g.teamAId?.flagUrl ||
          g.teamA?.logo ||
          "",

        logoB:
          g.teamBId?.flagUrl ||
          g.teamB?.logo ||
          "",

        gender: g.gender || "men",
        week: g.week || "",

        matchDate: g.date || "",
        matchTime: g.time || "",

        finished: g.finished === true,

        finalA: g.score?.a ?? 0,
        finalB: g.score?.b ?? 0,

        sets,

        source: "game",
      };
    });

    // Ижил тоглолт давхар харагдахаас хамгаалах
    const normalize = (value: unknown) =>
      String(value ?? "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");

    type MatchKeyData = {
      teamA?: unknown;
      teamB?: unknown;
      matchDate?: unknown;
      matchTime?: unknown;
      gender?: unknown;
    };

    const matchKey = (m: MatchKeyData) => {
      const teams = [
        normalize(m.teamA),
        normalize(m.teamB),
      ].sort();

      return [
        normalize(m.gender),
        normalize(m.matchDate),
        normalize(m.matchTime),
        ...teams,
      ].join("|");
    };

    const autoKeys = new Set(
      autoSchedules.map(matchKey),
    );

    // Давхардсан хуучин тоглолтыг зөвхөн харагдах
    // жагсаалтаас хасна. Database-ээс устгахгүй.
    const preservedSchedules = oldSchedules.filter(
      (m) => !autoKeys.has(matchKey(m)),
    );

    // Хуучин болон автомат хуваарийг нэгтгэх
    const mergedSchedules = [
      ...preservedSchedules,
      ...autoSchedules,
    ].sort((a, b) => {
      const first = `${a.matchDate} ${a.matchTime}`;
      const second = `${b.matchDate} ${b.matchTime}`;

      return first.localeCompare(second);
    });

    return NextResponse.json(mergedSchedules, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET TEAM SCHEDULE ERROR:", error);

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