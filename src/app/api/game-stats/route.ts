// import { NextResponse } from "next/server";
// import mongoose from "mongoose";
// import { connectDB } from "../../../lib/mongodb";
// import Game from "../../../models/Game";
// import Player from "../../../models/Player";

// type StatNumber = number | undefined;

// type PlayerLean = {
//   name?: string;
//   number?: number;
//   stats?: {
//     attackPoints?: StatNumber;
//     blockPoints?: StatNumber;
//     servePoints?: StatNumber;
//     blockSuccess?: StatNumber;
//     attackEfficiency?: StatNumber;
//   };
// };

// type PopulatedTeam = {
//   _id: mongoose.Types.ObjectId;
//   name?: string;
// };

// type GameLean = {
//   _id: mongoose.Types.ObjectId;
//   teamAId: PopulatedTeam;
//   teamBId: PopulatedTeam;
//   errors?: {
//     a?: number;
//     b?: number;
//   };
// };

// type PlayerRow = {
//   name: string;
//   number: number;
//   attack: number;
//   block: number;
//   serve: number;
//   defense: number;
//   set: number;
// };

// function isValidId(v: unknown): v is string {
//   return typeof v === "string" && mongoose.Types.ObjectId.isValid(v);
// }

// function makePlayer(p: PlayerLean): PlayerRow {
//   return {
//     name: p.name ?? "",
//     number: Number(p.number ?? 0),
//     attack: Number(p.stats?.attackPoints ?? 0),
//     block: Number(p.stats?.blockPoints ?? 0),
//     serve: Number(p.stats?.servePoints ?? 0),
//     defense: Number(p.stats?.blockSuccess ?? 0),
//     set: Number(p.stats?.attackEfficiency ?? 0),
//   };
// }

// function makeStats(players: PlayerRow[], error: number) {
//   return {
//     attack: players.reduce((sum, p) => sum + p.attack, 0),
//     block: players.reduce((sum, p) => sum + p.block, 0),
//     serve: players.reduce((sum, p) => sum + p.serve, 0),
//     error,
//   };
// }

// function isGameLean(x: unknown): x is GameLean {
//   if (!x || typeof x !== "object") return false;

//   const o = x as Partial<GameLean>;

//   return Boolean(
//     o._id &&
//       o.teamAId &&
//       o.teamBId &&
//       o.teamAId._id &&
//       o.teamBId._id,
//   );
// }

// export async function GET(req: Request) {
//   await connectDB();

//   const { searchParams } = new URL(req.url);
//   const gameId = searchParams.get("gameId");

//   if (!isValidId(gameId)) {
//     return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });
//   }

//   const gameRaw: unknown = await Game.findById(gameId)
//     .populate("teamAId")
//     .populate("teamBId")
//     .lean();

//   if (!isGameLean(gameRaw)) {
//     return NextResponse.json(null);
//   }

//   const [teamAPlayersRaw, teamBPlayersRaw] = await Promise.all([
//     Player.find({
//       teamId: gameRaw.teamAId._id,
//       isVisible: { $ne: false },
//     })
//       .sort({ number: 1 })
//       .lean<PlayerLean[]>(),

//     Player.find({
//       teamId: gameRaw.teamBId._id,
//       isVisible: { $ne: false },
//     })
//       .sort({ number: 1 })
//       .lean<PlayerLean[]>(),
//   ]);

//   const teamAPlayers = teamAPlayersRaw.map(makePlayer);
//   const teamBPlayers = teamBPlayersRaw.map(makePlayer);

//   return NextResponse.json({
//     teamA: {
//       teamName: gameRaw.teamAId.name ?? "",
//       stats: makeStats(teamAPlayers, Number(gameRaw.errors?.a ?? 0)),
//       players: teamAPlayers,
//     },
//     teamB: {
//       teamName: gameRaw.teamBId.name ?? "",
//       stats: makeStats(teamBPlayers, Number(gameRaw.errors?.b ?? 0)),
//       players: teamBPlayers,
//     },
//   });
// }




import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import Game from "@/src/models/Game";
import Player from "@/src/models/Player";
import GameStats from "@/src/models/GameStats";
import "@/src/models/Team";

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

function isValidId(v: unknown): v is string {
  return typeof v === "string" && mongoose.Types.ObjectId.isValid(v);
}

function num(v: unknown) {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function calcPlayers(players: PlayerRow[]) {
  const attack = players.reduce((s, p) => s + num(p.attack), 0);
  const block = players.reduce((s, p) => s + num(p.block), 0);
  const serve = players.reduce((s, p) => s + num(p.serve), 0);
  const all = attack + block + serve;

  return { all, attack, block, serve };
}

function normalizePlayers(v: unknown): PlayerRow[] {
  if (!Array.isArray(v)) return [];

  return v.map((x) => {
    const p = x as Record<string, unknown>;

    return {
      id: String(p.id ?? ""),
      name: String(p.name ?? ""),
      number: num(p.number),
      all: num(p.attack) + num(p.block) + num(p.serve),
      attack: num(p.attack),
      block: num(p.block),
      serve: num(p.serve),
      defense: num(p.defense),
      set: num(p.set),
    };
  });
}

async function createEmptyStats(gameId: string) {
  const game = await Game.findById(gameId)
    .populate("teamAId")
    .populate("teamBId")
    .lean<GameLean | null>();

  if (!game) return null;

  return GameStats.findOneAndUpdate(
    { gameId },
    {
      $setOnInsert: {
        gameId,
        teamA: {
          teamName: game.teamAId.name ?? "",
          stats: { all: 0, attack: 0, block: 0, serve: 0, error: 0 },
          players: [],
        },
        teamB: {
          teamName: game.teamBId.name ?? "",
          stats: { all: 0, attack: 0, block: 0, serve: 0, error: 0 },
          players: [],
        },
      },
    },
    { upsert: true, new: true },
  ).lean();
}

export async function GET(req: Request) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const gameId = searchParams.get("gameId");

  if (!isValidId(gameId)) {
    return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });
  }

  let stats = await GameStats.findOne({ gameId }).lean();

  if (!stats) {
    stats = await createEmptyStats(gameId);
  }

  return NextResponse.json(stats);
}

export async function PUT(req: Request) {
  await connectDB();

  const body: unknown = await req.json();

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const o = body as Record<string, unknown>;
  const gameId = o.gameId;

  if (!isValidId(gameId)) {
    return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });
  }

  const teamA = o.teamA as Record<string, unknown>;
  const teamB = o.teamB as Record<string, unknown>;

  const teamAPlayers = normalizePlayers(teamA.players);
  const teamBPlayers = normalizePlayers(teamB.players);

  const teamAStats = calcPlayers(teamAPlayers);
  const teamBStats = calcPlayers(teamBPlayers);

  await GameStats.findOneAndUpdate(
    { gameId },
    {
      gameId,
      teamA: {
        teamName: String(teamA.teamName ?? ""),
        stats: {
          ...teamAStats,
          error: num((teamA.stats as Record<string, unknown>)?.error),
        },
        players: teamAPlayers,
      },
      teamB: {
        teamName: String(teamB.teamName ?? ""),
        stats: {
          ...teamBStats,
          error: num((teamB.stats as Record<string, unknown>)?.error),
        },
        players: teamBPlayers,
      },
    },
    { upsert: true, new: true },
  );

  return NextResponse.json({ ok: true });
}