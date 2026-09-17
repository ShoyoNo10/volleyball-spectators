// import { NextResponse } from "next/server";
// import mongoose from "mongoose";
// import { connectDB } from "../../../lib/mongodb";
// import Player from "../../../models/Player";

// /* ================= TYPES ================= */

// interface AchievementEntry {
//   year?: number | string;
//   medals?: string[];
//   trophies?: string[];
//   note?: string;
// }

// interface AchievementGroup {
//   competition?: string;
//   entries?: AchievementEntry[];
// }

// interface PlayerStats {
//   totalPoints: number;
//   avgByMatch: number;
//   attackPoints: number;
//   attackEfficiency: number;
//   blockPoints: number;
//   blockSuccess: number;
//   servePoints: number;
// }

// interface PlayerPayload {
//   teamId: string;
//   number: number;
//   name: string;
//   position: string;
//   nationality?: string;
//   birthDate?: string;
//   height?: number;
//   avatarUrl?: string;
//   stats?: Partial<PlayerStats>;
//   isVisible?: boolean;

//   // NEW
//   handedness?: "right" | "left";
//   nationalTeamFromYear?: number;
//   nationalTeamToYear?: number;
//   spikeHeight?: number;
//   blockHeight?: number;
//   achievements?: AchievementGroup[];
// }

// /* ================= HELPERS ================= */

// function normalizeStats(raw?: Partial<PlayerStats>): PlayerStats {
//   return {
//     totalPoints: Number(raw?.totalPoints ?? 0),
//     avgByMatch: Number(raw?.avgByMatch ?? 0),
//     attackPoints: Number(raw?.attackPoints ?? 0),
//     attackEfficiency: Number(raw?.attackEfficiency ?? 0),
//     blockPoints: Number(raw?.blockPoints ?? 0),
//     blockSuccess: Number(raw?.blockSuccess ?? 0),
//     servePoints: Number(raw?.servePoints ?? 0),
//   };
// }

// /* ================= ROUTES ================= */

// export async function GET(req: Request) {
//   await connectDB();
//   const { searchParams } = new URL(req.url);
//   const teamId = searchParams.get("teamId");
//   const playerId = searchParams.get("playerId");

// if (playerId) {
//   const player = await Player.findOne({
//     _id: playerId,
//     isVisible: true,
//   });

//   return NextResponse.json(player);
// }

//   const query = teamId ? { teamId: new mongoose.Types.ObjectId(teamId) } : {};

//   const players = await Player.find(query).sort({
//     number: 1,
//   });
//   return NextResponse.json(players);
// }

// export async function POST(req: Request) {
//   await connectDB();
//   const body = await req.json();

//   const stats = normalizeStats(body.stats);

//   const created = await Player.create({
//     teamId: body.teamId,
//     number: Number(body.number),
//     name: body.name,
//     position: body.position,
//     nationality: body.nationality || "",
//     birthDate: body.birthDate || "",
//     height: Number(body.height || 0),
//     avatarUrl: body.avatarUrl || "",
//     stats,

//     // NEW
//     handedness: body.handedness,
//     nationalTeamFromYear: body.nationalTeamFromYear,
//     nationalTeamToYear: body.nationalTeamToYear,
//     spikeHeight: body.spikeHeight,
//     blockHeight: body.blockHeight,
//     isVisible: body.isVisible ?? true,
//     achievements: Array.isArray(body.achievements)
//       ? body.achievements.map((g: AchievementGroup) => ({
//           competition: g.competition || "",
//           entries: Array.isArray(g.entries)
//             ? g.entries.map((e: AchievementEntry) => ({
//                 year: e.year,
//                 medals: Array.isArray(e.medals) ? e.medals : [],
//                 trophies: Array.isArray(e.trophies) ? e.trophies : [],
//                 note: e.note || "",
//               }))
//             : [],
//         }))
//       : [],
//   });

//   return NextResponse.json(created);
// }

// export async function PATCH(req: Request) {
//   await connectDB();
//   const { id, ...body }: { id: string } & PlayerPayload =
//     (await req.json()) as {
//       id: string;
//     } & PlayerPayload;

//   const stats = normalizeStats(body.stats);

//   await Player.findByIdAndUpdate(id, {
//     teamId: body.teamId,
//     number: body.number,
//     name: body.name,
//     position: body.position,
//     nationality: body.nationality,
//     birthDate: body.birthDate,
//     height: body.height,
//     avatarUrl: body.avatarUrl,
//     stats,

//     // NEW
//     handedness: body.handedness,
//     nationalTeamFromYear: body.nationalTeamFromYear,
//     nationalTeamToYear: body.nationalTeamToYear,
//     spikeHeight: body.spikeHeight,
//     blockHeight: body.blockHeight,
//     isVisible: body.isVisible ?? true,
//     achievements: Array.isArray(body.achievements)
//       ? body.achievements.map((g: AchievementGroup) => ({
//           competition: g.competition || "",
//           entries: Array.isArray(g.entries)
//             ? g.entries.map((e: AchievementEntry) => ({
//                 year: e.year,
//                 medals: Array.isArray(e.medals) ? e.medals : [],
//                 trophies: Array.isArray(e.trophies) ? e.trophies : [],
//                 note: e.note || "",
//               }))
//             : [],
//         }))
//       : [],
//   });

//   return NextResponse.json({ success: true });
// }

// export async function PUT(req: Request) {
//   await connectDB();
//   const { id, ...body }: { id: string } & PlayerPayload =
//     (await req.json()) as {
//       id: string;
//     } & PlayerPayload;

//   if (!id) {
//     return NextResponse.json({ error: "id required" }, { status: 400 });
//   }

//   const stats = normalizeStats(body.stats);

//   await Player.findByIdAndUpdate(id, {
//     teamId: body.teamId,
//     number: body.number,
//     name: body.name,
//     position: body.position,
//     nationality: body.nationality,
//     birthDate: body.birthDate,
//     height: body.height,
//     avatarUrl: body.avatarUrl,
//     stats,

//     // NEW
//     handedness: body.handedness,
//     nationalTeamFromYear: body.nationalTeamFromYear,
//     nationalTeamToYear: body.nationalTeamToYear,
//     spikeHeight: body.spikeHeight,
//     blockHeight: body.blockHeight,
//     isVisible: body.isVisible ?? true,
//     achievements: Array.isArray(body.achievements)

//       ? body.achievements.map((g: AchievementGroup) => ({
//           competition: g.competition || "",
//           entries: Array.isArray(g.entries)
//             ? g.entries.map((e: AchievementEntry) => ({
//                 year: e.year,
//                 medals: Array.isArray(e.medals) ? e.medals : [],
//                 trophies: Array.isArray(e.trophies) ? e.trophies : [],
//                 note: e.note || "",
//               }))
//             : [],
//         }))
//       : [],
//   });

//   return NextResponse.json({ success: true });
// }

// export async function DELETE(req: Request) {
//   await connectDB();
//   const body: { id: string } = (await req.json()) as { id: string };

//   await Player.findByIdAndDelete(body.id);
//   return NextResponse.json({ success: true });
// }






import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "../../../lib/mongodb";
import Player from "../../../models/Player";
import { getCorsHeaders } from "@/src/lib/cors";

/* ================= TYPES ================= */

interface AchievementEntry {
  year?: number | string;
  medals?: string[];
  trophies?: string[];
  note?: string;
}

interface AchievementGroup {
  competition?: string;
  entries?: AchievementEntry[];
}

interface PlayerStats {
  totalPoints: number;
  avgByMatch: number;
  attackPoints: number;
  attackEfficiency: number;
  blockPoints: number;
  blockSuccess: number;
  servePoints: number;
}

interface PlayerPayload {
  teamId: string;
  number: number;
  name: string;
  position: string;
  nationality?: string;
  birthDate?: string;
  height?: number;
  avatarUrl?: string;
  stats?: Partial<PlayerStats>;
  isVisible?: boolean;

  handedness?: "right" | "left";
  nationalTeamFromYear?: number;
  nationalTeamToYear?: number;
  spikeHeight?: number;
  blockHeight?: number;
  achievements?: AchievementGroup[];
}

/* ================= HELPERS ================= */

function normalizeStats(
  raw?: Partial<PlayerStats>,
): PlayerStats {
  return {
    totalPoints: Number(
      raw?.totalPoints ?? 0,
    ),

    avgByMatch: Number(
      raw?.avgByMatch ?? 0,
    ),

    attackPoints: Number(
      raw?.attackPoints ?? 0,
    ),

    attackEfficiency: Number(
      raw?.attackEfficiency ?? 0,
    ),

    blockPoints: Number(
      raw?.blockPoints ?? 0,
    ),

    blockSuccess: Number(
      raw?.blockSuccess ?? 0,
    ),

    servePoints: Number(
      raw?.servePoints ?? 0,
    ),
  };
}

/* ================= OPTIONS ================= */

export async function OPTIONS(
  req: Request,
) {
  const origin =
    req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

/* ================= GET ================= */

export async function GET(
  req: Request,
) {
  const origin =
    req.headers.get("origin");

  const corsHeaders =
    getCorsHeaders(origin);

  try {
    await connectDB();

    const { searchParams } =
      new URL(req.url);

    const teamId =
      searchParams.get("teamId");

    const playerId =
      searchParams.get("playerId");

    /* SINGLE PLAYER */

    if (playerId) {
      if (
        !mongoose.Types.ObjectId.isValid(
          playerId,
        )
      ) {
        return NextResponse.json(
          {
            error:
              "Invalid playerId",
          },
          {
            status: 400,
            headers: corsHeaders,
          },
        );
      }

      const player =
        await Player.findOne({
          _id: playerId,
          isVisible: true,
        });

      return NextResponse.json(
        player,
        {
          status: 200,
          headers: corsHeaders,
        },
      );
    }

    /* PLAYERS LIST */

    let query: {
      teamId?: mongoose.Types.ObjectId;
    } = {};

    if (teamId) {
      if (
        !mongoose.Types.ObjectId.isValid(
          teamId,
        )
      ) {
        return NextResponse.json(
          {
            error:
              "Invalid teamId",
          },
          {
            status: 400,
            headers: corsHeaders,
          },
        );
      }

      query = {
        teamId:
          new mongoose.Types.ObjectId(
            teamId,
          ),
      };
    }

    const players =
      await Player.find(query).sort({
        number: 1,
      });

    return NextResponse.json(
      players,
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "GET PLAYERS ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error: "Server error",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* ================= POST ================= */

export async function POST(
  req: Request,
) {
  const origin =
    req.headers.get("origin");

  const corsHeaders =
    getCorsHeaders(origin);

  try {
    await connectDB();

    const body =
      await req.json();

    const stats =
      normalizeStats(body.stats);

    const created =
      await Player.create({
        teamId: body.teamId,

        number: Number(
          body.number,
        ),

        name: body.name,
        position: body.position,

        nationality:
          body.nationality || "",

        birthDate:
          body.birthDate || "",

        height: Number(
          body.height || 0,
        ),

        avatarUrl:
          body.avatarUrl || "",

        stats,

        handedness:
          body.handedness,

        nationalTeamFromYear:
          body.nationalTeamFromYear,

        nationalTeamToYear:
          body.nationalTeamToYear,

        spikeHeight:
          body.spikeHeight,

        blockHeight:
          body.blockHeight,

        isVisible:
          body.isVisible ?? true,

        achievements:
          Array.isArray(
            body.achievements,
          )
            ? body.achievements.map(
                (
                  g: AchievementGroup,
                ) => ({
                  competition:
                    g.competition ||
                    "",

                  entries:
                    Array.isArray(
                      g.entries,
                    )
                      ? g.entries.map(
                          (
                            e: AchievementEntry,
                          ) => ({
                            year:
                              e.year,

                            medals:
                              Array.isArray(
                                e.medals,
                              )
                                ? e.medals
                                : [],

                            trophies:
                              Array.isArray(
                                e.trophies,
                              )
                                ? e.trophies
                                : [],

                            note:
                              e.note ||
                              "",
                          }),
                        )
                      : [],
                }),
              )
            : [],
      });

    return NextResponse.json(
      created,
      {
        status: 201,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "CREATE PLAYER ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error: "Server error",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* ================= PATCH ================= */

export async function PATCH(
  req: Request,
) {
  const origin =
    req.headers.get("origin");

  const corsHeaders =
    getCorsHeaders(origin);

  try {
    await connectDB();

    const {
      id,
      ...body
    }: {
      id: string;
    } & PlayerPayload =
      (await req.json()) as {
        id: string;
      } & PlayerPayload;

    if (
      !id ||
      !mongoose.Types.ObjectId.isValid(
        id,
      )
    ) {
      return NextResponse.json(
        {
          error: "Invalid id",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const stats =
      normalizeStats(body.stats);

    await Player.findByIdAndUpdate(
      id,
      {
        teamId: body.teamId,
        number: body.number,
        name: body.name,
        position: body.position,

        nationality:
          body.nationality,

        birthDate:
          body.birthDate,

        height: body.height,

        avatarUrl:
          body.avatarUrl,

        stats,

        handedness:
          body.handedness,

        nationalTeamFromYear:
          body.nationalTeamFromYear,

        nationalTeamToYear:
          body.nationalTeamToYear,

        spikeHeight:
          body.spikeHeight,

        blockHeight:
          body.blockHeight,

        isVisible:
          body.isVisible ?? true,

        achievements:
          Array.isArray(
            body.achievements,
          )
            ? body.achievements.map(
                (
                  g: AchievementGroup,
                ) => ({
                  competition:
                    g.competition ||
                    "",

                  entries:
                    Array.isArray(
                      g.entries,
                    )
                      ? g.entries.map(
                          (
                            e: AchievementEntry,
                          ) => ({
                            year:
                              e.year,

                            medals:
                              Array.isArray(
                                e.medals,
                              )
                                ? e.medals
                                : [],

                            trophies:
                              Array.isArray(
                                e.trophies,
                              )
                                ? e.trophies
                                : [],

                            note:
                              e.note ||
                              "",
                          }),
                        )
                      : [],
                }),
              )
            : [],
      },
    );

    return NextResponse.json(
      {
        success: true,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "PATCH PLAYER ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error: "Server error",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* ================= PUT ================= */

export async function PUT(
  req: Request,
) {
  const origin =
    req.headers.get("origin");

  const corsHeaders =
    getCorsHeaders(origin);

  try {
    await connectDB();

    const {
      id,
      ...body
    }: {
      id: string;
    } & PlayerPayload =
      (await req.json()) as {
        id: string;
      } & PlayerPayload;

    if (
      !id ||
      !mongoose.Types.ObjectId.isValid(
        id,
      )
    ) {
      return NextResponse.json(
        {
          error: "id required",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const stats =
      normalizeStats(body.stats);

    await Player.findByIdAndUpdate(
      id,
      {
        teamId: body.teamId,
        number: body.number,
        name: body.name,
        position: body.position,

        nationality:
          body.nationality,

        birthDate:
          body.birthDate,

        height: body.height,

        avatarUrl:
          body.avatarUrl,

        stats,

        handedness:
          body.handedness,

        nationalTeamFromYear:
          body.nationalTeamFromYear,

        nationalTeamToYear:
          body.nationalTeamToYear,

        spikeHeight:
          body.spikeHeight,

        blockHeight:
          body.blockHeight,

        isVisible:
          body.isVisible ?? true,

        achievements:
          Array.isArray(
            body.achievements,
          )
            ? body.achievements.map(
                (
                  g: AchievementGroup,
                ) => ({
                  competition:
                    g.competition ||
                    "",

                  entries:
                    Array.isArray(
                      g.entries,
                    )
                      ? g.entries.map(
                          (
                            e: AchievementEntry,
                          ) => ({
                            year:
                              e.year,

                            medals:
                              Array.isArray(
                                e.medals,
                              )
                                ? e.medals
                                : [],

                            trophies:
                              Array.isArray(
                                e.trophies,
                              )
                                ? e.trophies
                                : [],

                            note:
                              e.note ||
                              "",
                          }),
                        )
                      : [],
                }),
              )
            : [],
      },
    );

    return NextResponse.json(
      {
        success: true,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "PUT PLAYER ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error: "Server error",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* ================= DELETE ================= */

export async function DELETE(
  req: Request,
) {
  const origin =
    req.headers.get("origin");

  const corsHeaders =
    getCorsHeaders(origin);

  try {
    await connectDB();

    const body: {
      id: string;
    } = (await req.json()) as {
      id: string;
    };

    if (
      !body.id ||
      !mongoose.Types.ObjectId.isValid(
        body.id,
      )
    ) {
      return NextResponse.json(
        {
          error: "Invalid id",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    await Player.findByIdAndDelete(
      body.id,
    );

    return NextResponse.json(
      {
        success: true,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "DELETE PLAYER ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error: "Server error",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}