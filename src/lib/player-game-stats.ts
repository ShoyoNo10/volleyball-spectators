import GameStats from "@/src/models/GameStats";
import Game from "@/src/models/Game";
import Team from "@/src/models/Team";

type Totals = {
  totalPoints: number;
  attackPoints: number;
  blockPoints: number;
  servePoints: number;
  attackEfficiency: number;
  blockSuccess: number;
};

type PlayerInput = {
  _id: unknown;
  teamId?: unknown;
  stats?: Partial<Totals> & {
    avgByMatch?: number;
  };
};

function emptyTotals(): Totals {
  return {
    totalPoints: 0,
    attackPoints: 0,
    blockPoints: 0,
    servePoints: 0,
    attackEfficiency: 0,
    blockSuccess: 0,
  };
}

export async function mergePlayerGameStats<
  T extends PlayerInput,
>(players: T[]) {
  if (!players.length) return players;

  const ids = players.map((p) => String(p._id));

  const playerMap = new Map(
    players.map((p) => [String(p._id), p]),
  );

  const teams = await Team.find({
    _id: {
      $in: players.map((p) => p.teamId),
    },
  }).lean();

  const teamMap = new Map(
    teams.map((t) => [String(t._id), t]),
  );

  const matches = await GameStats.find({
    includeInPlayerStats: true,

    $or: [
      { "teamA.players.id": { $in: ids } },
      { "teamB.players.id": { $in: ids } },
    ],
  }).lean();

  const games = await Game.find({
    _id: {
      $in: matches.map((m) => m.gameId),
    },
    finished: true,
  }).lean();

  const gameMap = new Map(
    games.map((g) => [String(g._id), g]),
  );

  const totals = new Map<string, Totals>();

  for (const match of matches) {
    const game = gameMap.get(
      String(match.gameId),
    );

    if (!game) continue;

    const rows = [
      ...(match.teamA?.players ?? []),
      ...(match.teamB?.players ?? []),
    ];

    const seen = new Set<string>();

    for (const row of rows) {
      const id = String(row.id);
      const player = playerMap.get(id);

      if (!player || seen.has(id)) continue;

      const team = teamMap.get(
        String(player.teamId),
      );

      if (!team) continue;

      if (team.gender !== game.gender) continue;

      if (
        (team.competition || "vnl") !==
        (game.competition || "vnl")
      ) {
        continue;
      }

      seen.add(id);

      const t = totals.get(id) ?? emptyTotals();

      const attack = Number(row.attack ?? 0);
      const block = Number(row.block ?? 0);
      const serve = Number(row.serve ?? 0);

      t.attackPoints += attack;
      t.blockPoints += block;
      t.servePoints += serve;

      t.totalPoints += attack + block + serve;

      t.attackEfficiency += Number(row.set ?? 0);
      t.blockSuccess += Number(row.defense ?? 0);

      totals.set(id, t);
    }
  }

  return players.map((player) => {
    const base = player.stats ?? {};
    const extra =
      totals.get(String(player._id)) ??
      emptyTotals();

    return {
      ...player,

      stats: {
        ...base,

        totalPoints:
          Number(base.totalPoints ?? 0) +
          extra.totalPoints,

        attackPoints:
          Number(base.attackPoints ?? 0) +
          extra.attackPoints,

        blockPoints:
          Number(base.blockPoints ?? 0) +
          extra.blockPoints,

        servePoints:
          Number(base.servePoints ?? 0) +
          extra.servePoints,

        attackEfficiency:
          Number(base.attackEfficiency ?? 0) +
          extra.attackEfficiency,

        blockSuccess:
          Number(base.blockSuccess ?? 0) +
          extra.blockSuccess,
      },
    };
  });
}