// import { NextResponse } from "next/server";
// import mongoose from "mongoose";
// import { connectDB } from "../../../lib/mongodb";
// import GameStats from "../../../models/GameStats";

// function isValidId(v: unknown): v is string {
//   return typeof v === "string" && mongoose.Types.ObjectId.isValid(v);
// }

// /* GET */
// export async function GET(req: Request) {
//   await connectDB();
//   const { searchParams } = new URL(req.url);
//   const gameId = searchParams.get("gameId");

//   if (!isValidId(gameId)) {
//     return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });
//   }

//   const stats = await GameStats.findOne({
//     gameId: new mongoose.Types.ObjectId(gameId),
//   });

//   return NextResponse.json(stats);
// }

// /* UPSERT */
// export async function POST(req: Request) {
//   await connectDB();
//   const body = await req.json();

//   if (!isValidId(body.gameId)) {
//     return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });
//   }

//   const payload = {
//     gameId: new mongoose.Types.ObjectId(body.gameId),
//     teamA: body.teamA,
//     teamB: body.teamB,
//   };

//   const existing = await GameStats.findOne({
//     gameId: payload.gameId,
//   });

//   if (existing) {
//     await GameStats.findByIdAndUpdate(existing._id, payload);
//     return NextResponse.json({ success: true, updated: true });
//   }

//   const created = await GameStats.create(payload);
//   return NextResponse.json(created, { status: 201 });
// }





// import { NextResponse } from "next/server";
// import mongoose from "mongoose";
// import { connectDB } from "../../../lib/mongodb";
// import Game from "../../../models/Game";
// import Player from "../../../models/Player";

// function isValidId(v: unknown): v is string {
//   return typeof v === "string" && mongoose.Types.ObjectId.isValid(v);
// }

// function makePlayer(p: any) {
//   return {
//     name: p.name,
//     number: Number(p.number ?? 0),
//     attack: Number(p.stats?.attackPoints ?? 0),
//     block: Number(p.stats?.blockPoints ?? 0),
//     serve: Number(p.stats?.servePoints ?? 0),
//     defense: Number(p.stats?.blockSuccess ?? 0),
//     set: Number(p.stats?.attackEfficiency ?? 0),
//   };
// }

// function makeStats(players: ReturnType<typeof makePlayer>[]) {
//   return {
//     attack: players.reduce((sum, p) => sum + p.attack, 0),
//     block: players.reduce((sum, p) => sum + p.block, 0),
//     serve: players.reduce((sum, p) => sum + p.serve, 0),
//     error: 0,
//   };
// }

// export async function GET(req: Request) {
//   await connectDB();

//   const { searchParams } = new URL(req.url);
//   const gameId = searchParams.get("gameId");

//   if (!isValidId(gameId)) {
//     return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });
//   }

//   const game = await Game.findById(gameId)
//     .populate("teamAId")
//     .populate("teamBId")
//     .lean();

//   if (!game) {
//     return NextResponse.json(null);
//   }

//   const [teamAPlayersRaw, teamBPlayersRaw] = await Promise.all([
//     Player.find({
//       teamId: game.teamAId._id,
//       isVisible: { $ne: false },
//     })
//       .sort({ number: 1 })
//       .lean(),

//     Player.find({
//       teamId: game.teamBId._id,
//       isVisible: { $ne: false },
//     })
//       .sort({ number: 1 })
//       .lean(),
//   ]);

//   const teamAPlayers = teamAPlayersRaw.map(makePlayer);
//   const teamBPlayers = teamBPlayersRaw.map(makePlayer);

//   return NextResponse.json({
//     teamA: {
//       teamName: game.teamAId.name,
//       stats: makeStats(teamAPlayers),
//       players: teamAPlayers,
//     },
//     teamB: {
//       teamName: game.teamBId.name,
//       stats: makeStats(teamBPlayers),
//       players: teamBPlayers,
//     },
//   });
// }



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

// function makeStats(players: PlayerRow[]) {
//   return {
//     attack: players.reduce((sum, p) => sum + p.attack, 0),
//     block: players.reduce((sum, p) => sum + p.block, 0),
//     serve: players.reduce((sum, p) => sum + p.serve, 0),
//     error: 0,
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
//       stats: makeStats(teamAPlayers),
//       players: teamAPlayers,
//     },
//     teamB: {
//       teamName: gameRaw.teamBId.name ?? "",
//       stats: makeStats(teamBPlayers),
//       players: teamBPlayers,
//     },
//   });
// }





import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "../../../lib/mongodb";
import Game from "../../../models/Game";
import Player from "../../../models/Player";

type StatNumber = number | undefined;

type PlayerLean = {
  name?: string;
  number?: number;
  stats?: {
    attackPoints?: StatNumber;
    blockPoints?: StatNumber;
    servePoints?: StatNumber;
    blockSuccess?: StatNumber;
    attackEfficiency?: StatNumber;
  };
};

type PopulatedTeam = {
  _id: mongoose.Types.ObjectId;
  name?: string;
};

type GameLean = {
  _id: mongoose.Types.ObjectId;
  teamAId: PopulatedTeam;
  teamBId: PopulatedTeam;
  errors?: {
    a?: number;
    b?: number;
  };
};

type PlayerRow = {
  name: string;
  number: number;
  attack: number;
  block: number;
  serve: number;
  defense: number;
  set: number;
};

function isValidId(v: unknown): v is string {
  return typeof v === "string" && mongoose.Types.ObjectId.isValid(v);
}

function makePlayer(p: PlayerLean): PlayerRow {
  return {
    name: p.name ?? "",
    number: Number(p.number ?? 0),
    attack: Number(p.stats?.attackPoints ?? 0),
    block: Number(p.stats?.blockPoints ?? 0),
    serve: Number(p.stats?.servePoints ?? 0),
    defense: Number(p.stats?.blockSuccess ?? 0),
    set: Number(p.stats?.attackEfficiency ?? 0),
  };
}

function makeStats(players: PlayerRow[], error: number) {
  return {
    attack: players.reduce((sum, p) => sum + p.attack, 0),
    block: players.reduce((sum, p) => sum + p.block, 0),
    serve: players.reduce((sum, p) => sum + p.serve, 0),
    error,
  };
}

function isGameLean(x: unknown): x is GameLean {
  if (!x || typeof x !== "object") return false;

  const o = x as Partial<GameLean>;

  return Boolean(
    o._id &&
      o.teamAId &&
      o.teamBId &&
      o.teamAId._id &&
      o.teamBId._id,
  );
}

export async function GET(req: Request) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const gameId = searchParams.get("gameId");

  if (!isValidId(gameId)) {
    return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });
  }

  const gameRaw: unknown = await Game.findById(gameId)
    .populate("teamAId")
    .populate("teamBId")
    .lean();

  if (!isGameLean(gameRaw)) {
    return NextResponse.json(null);
  }

  const [teamAPlayersRaw, teamBPlayersRaw] = await Promise.all([
    Player.find({
      teamId: gameRaw.teamAId._id,
      isVisible: { $ne: false },
    })
      .sort({ number: 1 })
      .lean<PlayerLean[]>(),

    Player.find({
      teamId: gameRaw.teamBId._id,
      isVisible: { $ne: false },
    })
      .sort({ number: 1 })
      .lean<PlayerLean[]>(),
  ]);

  const teamAPlayers = teamAPlayersRaw.map(makePlayer);
  const teamBPlayers = teamBPlayersRaw.map(makePlayer);

  return NextResponse.json({
    teamA: {
      teamName: gameRaw.teamAId.name ?? "",
      stats: makeStats(teamAPlayers, Number(gameRaw.errors?.a ?? 0)),
      players: teamAPlayers,
    },
    teamB: {
      teamName: gameRaw.teamBId.name ?? "",
      stats: makeStats(teamBPlayers, Number(gameRaw.errors?.b ?? 0)),
      players: teamBPlayers,
    },
  });
}