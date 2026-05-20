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

//     // NEW
//   handedness?: "right" | "left";
//   nationalTeamFromYear?: number;
//   nationalTeamToYear?: number;
//   spikeHeight?: number;
//   blockHeight?: number;
// achievements?: AchievementGroup[];
// }

// /* ================= HELPERS ================= */

// function normalizeStats(
//   raw?: Partial<PlayerStats>
// ): PlayerStats {
//   return {
//     totalPoints: Number(raw?.totalPoints ?? 0),
//     avgByMatch: Number(raw?.avgByMatch ?? 0),
//     attackPoints: Number(raw?.attackPoints ?? 0),
//     attackEfficiency: Number(
//       raw?.attackEfficiency ?? 0
//     ),
//     blockPoints: Number(raw?.blockPoints ?? 0),
//     blockSuccess: Number(
//       raw?.blockSuccess ?? 0
//     ),
//     servePoints: Number(raw?.servePoints ?? 0),
//   };
// }

// /* ================= ROUTES ================= */

// export async function GET(req: Request) {
//   await connectDB();
//   const { searchParams } = new URL(req.url);
//   const teamId = searchParams.get("teamId");
//   const playerId = searchParams.get("playerId");

//   if (playerId) {
//     const player = await Player.findById(playerId);
//     return NextResponse.json(player);
//   }

//   const query = teamId
//     ? { teamId: new mongoose.Types.ObjectId(teamId) }
//     : {};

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
// achievements: Array.isArray(body.achievements)
//   ? body.achievements.map((g: AchievementGroup) => ({
//       competition: g.competition || "",
//       entries: Array.isArray(g.entries)
//         ? g.entries.map((e: AchievementEntry) => ({
//             year: e.year,
//             medals: Array.isArray(e.medals) ? e.medals : [],
//             trophies: Array.isArray(e.trophies) ? e.trophies : [],
//             note: e.note || "",
//           }))
//         : [],
//     }))
//   : [],

//   });

//   return NextResponse.json(created);
// }

// export async function PATCH(req: Request) {
//   await connectDB();
//   const {
//     id,
//     ...body
//   }: { id: string } & PlayerPayload =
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

//       // NEW
//   handedness: body.handedness,
//   nationalTeamFromYear: body.nationalTeamFromYear,
//   nationalTeamToYear: body.nationalTeamToYear,
//   spikeHeight: body.spikeHeight,
//   blockHeight: body.blockHeight,
// achievements: Array.isArray(body.achievements)
//   ? body.achievements.map((g: AchievementGroup) => ({
//       competition: g.competition || "",
//       entries: Array.isArray(g.entries)
//         ? g.entries.map((e: AchievementEntry) => ({
//             year: e.year,
//             medals: Array.isArray(e.medals) ? e.medals : [],
//             trophies: Array.isArray(e.trophies) ? e.trophies : [],
//             note: e.note || "",
//           }))
//         : [],
//     }))
//   : [],
//   });

//   return NextResponse.json({ success: true });
// }

// export async function PUT(req: Request) {
//   await connectDB();
//   const { id, ...body }: { id: string } & PlayerPayload = (await req.json()) as {
//     id: string;
//   } & PlayerPayload;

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

//       // NEW
//   handedness: body.handedness,
//   nationalTeamFromYear: body.nationalTeamFromYear,
//   nationalTeamToYear: body.nationalTeamToYear,
//   spikeHeight: body.spikeHeight,
//   blockHeight: body.blockHeight,
// achievements: Array.isArray(body.achievements)
//   ? body.achievements.map((g: AchievementGroup) => ({
//       competition: g.competition || "",
//       entries: Array.isArray(g.entries)
//         ? g.entries.map((e: AchievementEntry) => ({
//             year: e.year,
//             medals: Array.isArray(e.medals) ? e.medals : [],
//             trophies: Array.isArray(e.trophies) ? e.trophies : [],
//             note: e.note || "",
//           }))
//         : [],
//     }))
//   : [],
//   });

//   return NextResponse.json({ success: true });
// }

// export async function DELETE(req: Request) {
//   await connectDB();
//   const body: { id: string } =
//     (await req.json()) as { id: string };

//   await Player.findByIdAndDelete(body.id);
//   return NextResponse.json({ success: true });
// }

import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "../../../lib/mongodb";
import Player from "../../../models/Player";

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

  // NEW
  handedness?: "right" | "left";
  nationalTeamFromYear?: number;
  nationalTeamToYear?: number;
  spikeHeight?: number;
  blockHeight?: number;
  achievements?: AchievementGroup[];
}

/* ================= HELPERS ================= */

function normalizeStats(raw?: Partial<PlayerStats>): PlayerStats {
  return {
    totalPoints: Number(raw?.totalPoints ?? 0),
    avgByMatch: Number(raw?.avgByMatch ?? 0),
    attackPoints: Number(raw?.attackPoints ?? 0),
    attackEfficiency: Number(raw?.attackEfficiency ?? 0),
    blockPoints: Number(raw?.blockPoints ?? 0),
    blockSuccess: Number(raw?.blockSuccess ?? 0),
    servePoints: Number(raw?.servePoints ?? 0),
  };
}

/* ================= ROUTES ================= */

export async function GET(req: Request) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const teamId = searchParams.get("teamId");
  const playerId = searchParams.get("playerId");

if (playerId) {
  const player = await Player.findOne({
    _id: playerId,
    isVisible: true,
  });

  return NextResponse.json(player);
}

  const query = teamId ? { teamId: new mongoose.Types.ObjectId(teamId) } : {};

  const players = await Player.find(query).sort({
    number: 1,
  });
  return NextResponse.json(players);
}

export async function POST(req: Request) {
  await connectDB();
  const body = await req.json();

  const stats = normalizeStats(body.stats);

  const created = await Player.create({
    teamId: body.teamId,
    number: Number(body.number),
    name: body.name,
    position: body.position,
    nationality: body.nationality || "",
    birthDate: body.birthDate || "",
    height: Number(body.height || 0),
    avatarUrl: body.avatarUrl || "",
    stats,

    // NEW
    handedness: body.handedness,
    nationalTeamFromYear: body.nationalTeamFromYear,
    nationalTeamToYear: body.nationalTeamToYear,
    spikeHeight: body.spikeHeight,
    blockHeight: body.blockHeight,
    isVisible: body.isVisible ?? true,
    achievements: Array.isArray(body.achievements)
      ? body.achievements.map((g: AchievementGroup) => ({
          competition: g.competition || "",
          entries: Array.isArray(g.entries)
            ? g.entries.map((e: AchievementEntry) => ({
                year: e.year,
                medals: Array.isArray(e.medals) ? e.medals : [],
                trophies: Array.isArray(e.trophies) ? e.trophies : [],
                note: e.note || "",
              }))
            : [],
        }))
      : [],
  });

  return NextResponse.json(created);
}

export async function PATCH(req: Request) {
  await connectDB();
  const { id, ...body }: { id: string } & PlayerPayload =
    (await req.json()) as {
      id: string;
    } & PlayerPayload;

  const stats = normalizeStats(body.stats);

  await Player.findByIdAndUpdate(id, {
    teamId: body.teamId,
    number: body.number,
    name: body.name,
    position: body.position,
    nationality: body.nationality,
    birthDate: body.birthDate,
    height: body.height,
    avatarUrl: body.avatarUrl,
    stats,

    // NEW
    handedness: body.handedness,
    nationalTeamFromYear: body.nationalTeamFromYear,
    nationalTeamToYear: body.nationalTeamToYear,
    spikeHeight: body.spikeHeight,
    blockHeight: body.blockHeight,
    isVisible: body.isVisible ?? true,
    achievements: Array.isArray(body.achievements)
      ? body.achievements.map((g: AchievementGroup) => ({
          competition: g.competition || "",
          entries: Array.isArray(g.entries)
            ? g.entries.map((e: AchievementEntry) => ({
                year: e.year,
                medals: Array.isArray(e.medals) ? e.medals : [],
                trophies: Array.isArray(e.trophies) ? e.trophies : [],
                note: e.note || "",
              }))
            : [],
        }))
      : [],
  });

  return NextResponse.json({ success: true });
}

export async function PUT(req: Request) {
  await connectDB();
  const { id, ...body }: { id: string } & PlayerPayload =
    (await req.json()) as {
      id: string;
    } & PlayerPayload;

  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  const stats = normalizeStats(body.stats);

  await Player.findByIdAndUpdate(id, {
    teamId: body.teamId,
    number: body.number,
    name: body.name,
    position: body.position,
    nationality: body.nationality,
    birthDate: body.birthDate,
    height: body.height,
    avatarUrl: body.avatarUrl,
    stats,

    // NEW
    handedness: body.handedness,
    nationalTeamFromYear: body.nationalTeamFromYear,
    nationalTeamToYear: body.nationalTeamToYear,
    spikeHeight: body.spikeHeight,
    blockHeight: body.blockHeight,
    isVisible: body.isVisible ?? true,
    achievements: Array.isArray(body.achievements)

      ? body.achievements.map((g: AchievementGroup) => ({
          competition: g.competition || "",
          entries: Array.isArray(g.entries)
            ? g.entries.map((e: AchievementEntry) => ({
                year: e.year,
                medals: Array.isArray(e.medals) ? e.medals : [],
                trophies: Array.isArray(e.trophies) ? e.trophies : [],
                note: e.note || "",
              }))
            : [],
        }))
      : [],
  });

  return NextResponse.json({ success: true });
}

export async function DELETE(req: Request) {
  await connectDB();
  const body: { id: string } = (await req.json()) as { id: string };

  await Player.findByIdAndDelete(body.id);
  return NextResponse.json({ success: true });
}
