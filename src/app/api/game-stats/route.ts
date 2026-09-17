// import { NextResponse } from "next/server";
// import mongoose from "mongoose";
// import { connectDB } from "@/src/lib/mongodb";
// import Game from "@/src/models/Game";
// import Player from "@/src/models/Player";
// import GameStats from "@/src/models/GameStats";
// import "@/src/models/Team";

// type PlayerLean = {
//   _id: mongoose.Types.ObjectId;
//   name: string;
//   number: number;
// };

// type TeamPopulated = {
//   _id: mongoose.Types.ObjectId;
//   name?: string;
// };

// type GameLean = {
//   _id: mongoose.Types.ObjectId;
//   teamAId: TeamPopulated;
//   teamBId: TeamPopulated;
// };

// type PlayerRow = {
//   id: string;
//   name: string;
//   number: number;
//   all: number;
//   attack: number;
//   block: number;
//   serve: number;
//   defense: number;
//   set: number;
// };

// function isValidId(v: unknown): v is string {
//   return typeof v === "string" && mongoose.Types.ObjectId.isValid(v);
// }

// function num(v: unknown) {
//   const n = Number(v ?? 0);
//   return Number.isFinite(n) ? n : 0;
// }

// function calcPlayers(players: PlayerRow[]) {
//   const attack = players.reduce((s, p) => s + num(p.attack), 0);
//   const block = players.reduce((s, p) => s + num(p.block), 0);
//   const serve = players.reduce((s, p) => s + num(p.serve), 0);
//   const all = attack + block + serve;

//   return { all, attack, block, serve };
// }

// function normalizePlayers(v: unknown): PlayerRow[] {
//   if (!Array.isArray(v)) return [];

//   return v.map((x) => {
//     const p = x as Record<string, unknown>;

//     return {
//       id: String(p.id ?? ""),
//       name: String(p.name ?? ""),
//       number: num(p.number),
//       all: num(p.attack) + num(p.block) + num(p.serve),
//       attack: num(p.attack),
//       block: num(p.block),
//       serve: num(p.serve),
//       defense: num(p.defense),
//       set: num(p.set),
//     };
//   });
// }

// async function createEmptyStats(gameId: string) {
//   const game = await Game.findById(gameId)
//     .populate("teamAId")
//     .populate("teamBId")
//     .lean<GameLean | null>();

//   if (!game) return null;

//   return GameStats.findOneAndUpdate(
//     { gameId },
//     {
//       $setOnInsert: {
//         gameId,
//         teamA: {
//           teamName: game.teamAId.name ?? "",
//           stats: { all: 0, attack: 0, block: 0, serve: 0, error: 0 },
//           players: [],
//         },
//         teamB: {
//           teamName: game.teamBId.name ?? "",
//           stats: { all: 0, attack: 0, block: 0, serve: 0, error: 0 },
//           players: [],
//         },
//       },
//     },
//     { upsert: true, new: true },
//   ).lean();
// }

// export async function GET(req: Request) {
//   await connectDB();

//   const { searchParams } = new URL(req.url);
//   const gameId = searchParams.get("gameId");

//   if (!isValidId(gameId)) {
//     return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });
//   }

//   let stats = await GameStats.findOne({ gameId }).lean();

//   if (!stats) {
//     stats = await createEmptyStats(gameId);
//   }

//   return NextResponse.json(stats);
// }

// export async function PUT(req: Request) {
//   await connectDB();

//   const body: unknown = await req.json();

//   if (!body || typeof body !== "object") {
//     return NextResponse.json({ error: "Invalid body" }, { status: 400 });
//   }

//   const o = body as Record<string, unknown>;
//   const gameId = o.gameId;

//   if (!isValidId(gameId)) {
//     return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });
//   }

//   const teamA = o.teamA as Record<string, unknown>;
//   const teamB = o.teamB as Record<string, unknown>;

//   const teamAPlayers = normalizePlayers(teamA.players);
//   const teamBPlayers = normalizePlayers(teamB.players);

//   const teamAStats = calcPlayers(teamAPlayers);
//   const teamBStats = calcPlayers(teamBPlayers);

//   await GameStats.findOneAndUpdate(
//     { gameId },
//     {
//       gameId,
//       teamA: {
//         teamName: String(teamA.teamName ?? ""),
//         stats: {
//           ...teamAStats,
//           error: num((teamA.stats as Record<string, unknown>)?.error),
//         },
//         players: teamAPlayers,
//       },
//       teamB: {
//         teamName: String(teamB.teamName ?? ""),
//         stats: {
//           ...teamBStats,
//           error: num((teamB.stats as Record<string, unknown>)?.error),
//         },
//         players: teamBPlayers,
//       },
//     },
//     { upsert: true, new: true },
//   );

//   return NextResponse.json({ ok: true });
// }








import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";
import Game from "@/src/models/Game";
import GameStats from "@/src/models/GameStats";
import "@/src/models/Team";

import { getCorsHeaders } from "@/src/lib/cors";

type PlayerLean = {
  _id: mongoose.Types.ObjectId;
  name: string;
  number: number;
};

type TeamPopulated = {
  _id: mongoose.Types.ObjectId;
  name?: string;
};

type GameLean = {
  _id: mongoose.Types.ObjectId;
  teamAId: TeamPopulated;
  teamBId: TeamPopulated;
};

type PlayerRow = {
  id: string;
  name: string;
  number: number;

  all: number;

  attack: number;
  block: number;
  serve: number;

  defense: number;
  set: number;
};

/* =========================================================
   HELPERS
========================================================= */

function isValidId(
  v: unknown,
): v is string {
  return (
    typeof v === "string" &&
    mongoose.Types.ObjectId.isValid(v)
  );
}

function num(v: unknown) {
  const n = Number(v ?? 0);

  return Number.isFinite(n)
    ? n
    : 0;
}

function calcPlayers(
  players: PlayerRow[],
) {
  const attack = players.reduce(
    (sum, player) =>
      sum + num(player.attack),
    0,
  );

  const block = players.reduce(
    (sum, player) =>
      sum + num(player.block),
    0,
  );

  const serve = players.reduce(
    (sum, player) =>
      sum + num(player.serve),
    0,
  );

  const all =
    attack +
    block +
    serve;

  return {
    all,
    attack,
    block,
    serve,
  };
}

function normalizePlayers(
  v: unknown,
): PlayerRow[] {
  if (!Array.isArray(v)) {
    return [];
  }

  return v.map((x) => {
    const p =
      x as Record<
        string,
        unknown
      >;

    return {
      id: String(
        p.id ?? "",
      ),

      name: String(
        p.name ?? "",
      ),

      number: num(
        p.number,
      ),

      all:
        num(p.attack) +
        num(p.block) +
        num(p.serve),

      attack: num(
        p.attack,
      ),

      block: num(
        p.block,
      ),

      serve: num(
        p.serve,
      ),

      defense: num(
        p.defense,
      ),

      set: num(
        p.set,
      ),
    };
  });
}

/* =========================================================
   CREATE EMPTY STATS
========================================================= */

async function createEmptyStats(
  gameId: string,
) {
  const game =
    await Game.findById(
      gameId,
    )
      .populate("teamAId")
      .populate("teamBId")
      .lean<GameLean | null>();

  if (!game) {
    return null;
  }

  return GameStats.findOneAndUpdate(
    {
      gameId,
    },
    {
      $setOnInsert: {
        gameId,

        teamA: {
          teamName:
            game.teamAId?.name ??
            "",

          stats: {
            all: 0,
            attack: 0,
            block: 0,
            serve: 0,
            error: 0,
          },

          players: [],
        },

        teamB: {
          teamName:
            game.teamBId?.name ??
            "",

          stats: {
            all: 0,
            attack: 0,
            block: 0,
            serve: 0,
            error: 0,
          },

          players: [],
        },
      },
    },
    {
      upsert: true,
      new: true,
    },
  ).lean();
}

/* =========================================================
   OPTIONS — CORS
========================================================= */

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

/* =========================================================
   GET
========================================================= */

export async function GET(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const { searchParams } =
      new URL(req.url);

    const gameId =
      searchParams.get("gameId");

    if (!isValidId(gameId)) {
      return NextResponse.json(
        {
          error: "Invalid gameId",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    let stats =
      await GameStats.findOne({
        gameId,
      }).lean();

    if (!stats) {
      stats =
        await createEmptyStats(
          gameId,
        );
    }

    if (!stats) {
      return NextResponse.json(
        {
          error: "Game not found",
        },
        {
          status: 404,
          headers: corsHeaders,
        },
      );
    }

    return NextResponse.json(
      stats,
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (err) {
    console.error(
      "GET GAME STATS ERROR:",
      err,
    );

    return NextResponse.json(
      {
        error:
          "Game stats авахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   PUT
========================================================= */

export async function PUT(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body: unknown =
      await req.json();

    if (
      !body ||
      typeof body !==
        "object"
    ) {
      return NextResponse.json(
        {
          error: "Invalid body",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const o =
      body as Record<
        string,
        unknown
      >;

    const gameId =
      o.gameId;

    if (!isValidId(gameId)) {
      return NextResponse.json(
        {
          error: "Invalid gameId",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const teamA =
      o.teamA &&
      typeof o.teamA ===
        "object"
        ? (o.teamA as Record<
            string,
            unknown
          >)
        : {};

    const teamB =
      o.teamB &&
      typeof o.teamB ===
        "object"
        ? (o.teamB as Record<
            string,
            unknown
          >)
        : {};

    const teamAPlayers =
      normalizePlayers(
        teamA.players,
      );

    const teamBPlayers =
      normalizePlayers(
        teamB.players,
      );

    const teamAStats =
      calcPlayers(
        teamAPlayers,
      );

    const teamBStats =
      calcPlayers(
        teamBPlayers,
      );

    const teamAStatsInput =
      teamA.stats &&
      typeof teamA.stats ===
        "object"
        ? (teamA.stats as Record<
            string,
            unknown
          >)
        : {};

    const teamBStatsInput =
      teamB.stats &&
      typeof teamB.stats ===
        "object"
        ? (teamB.stats as Record<
            string,
            unknown
          >)
        : {};

    await GameStats.findOneAndUpdate(
      {
        gameId,
      },
      {
        gameId,

        teamA: {
          teamName: String(
            teamA.teamName ??
              "",
          ),

          stats: {
            ...teamAStats,

            error: num(
              teamAStatsInput.error,
            ),
          },

          players:
            teamAPlayers,
        },

        teamB: {
          teamName: String(
            teamB.teamName ??
              "",
          ),

          stats: {
            ...teamBStats,

            error: num(
              teamBStatsInput.error,
            ),
          },

          players:
            teamBPlayers,
        },
      },
      {
        upsert: true,
        new: true,
      },
    );

    return NextResponse.json(
      {
        ok: true,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (err) {
    console.error(
      "PUT GAME STATS ERROR:",
      err,
    );

    return NextResponse.json(
      {
        error:
          "Game stats хадгалахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}