"use client";

import { useEffect, useMemo, useState } from "react";

type Game = {
  _id: string;
  week: string;
  gender: "men" | "women";
  teamAId: string;
  teamBId: string;
  teamA: { name: string; logo: string };
  teamB: { name: string; logo: string };
};

// type Player = {
//   _id: string;
//   name: string;
//   number: number;
//   teamId: string;
// };

type Player = {
  _id: string;
  name: string;
  number: number;
  teamId: string;
  isVisible?: boolean;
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

type TeamBlock = {
  teamName: string;
  stats: {
    all: number;
    attack: number;
    block: number;
    serve: number;
    error: number;
  };
  players: PlayerRow[];
};

type GameStats = {
  gameId: string;
  includeInPlayerStats?: boolean;
  teamA: TeamBlock;
  teamB: TeamBlock;
};

function emptyStats(game?: Game): GameStats {
  return {
    gameId: game?._id ?? "",
    includeInPlayerStats: true,
    teamA: {
      teamName: game?.teamA.name ?? "",
      stats: { all: 0, attack: 0, block: 0, serve: 0, error: 0 },
      players: [],
    },
    teamB: {
      teamName: game?.teamB.name ?? "",
      stats: { all: 0, attack: 0, block: 0, serve: 0, error: 0 },
      players: [],
    },
  };
}

function toPlayerRow(p: Player): PlayerRow {
  return {
    id: p._id,
    name: p.name,
    number: p.number,
    all: 0,
    attack: 0,
    block: 0,
    serve: 0,
    defense: 0,
    set: 0,
  };
}

export default function AdminGameStatsPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [gameId, setGameId] = useState("");
  const [stats, setStats] = useState<GameStats | null>(null);
  const [loading, setLoading] = useState(false);

  const selectedGame = useMemo(
    () => games.find((g) => g._id === gameId),
    [games, gameId],
  );

  useEffect(() => {
    fetch("/api/schedule")
      .then((r) => r.json())
      .then((d: Game[]) => setGames(d));
  }, []);

  useEffect(() => {
    if (!selectedGame) return;

    Promise.all([
      fetch(`/api/game-stats?gameId=${selectedGame._id}`).then((r) => r.json()),
      fetch("/api/players").then((r) => r.json()),
    ]).then(([s, p]: [GameStats | null, Player[]]) => {
const current = s ?? emptyStats(selectedGame);

const hasExistingPlayers =
  current.teamA.players.length > 0 ||
  current.teamB.players.length > 0;

setStats({
  ...current,
  includeInPlayerStats:
    current.includeInPlayerStats === true ||
    !hasExistingPlayers,
});
      setPlayers(p);
    });
  }, [selectedGame]);

  // const teamAPlayers = players.filter((p) => p.teamId === selectedGame?.teamAId);
  // const teamBPlayers = players.filter((p) => p.teamId === selectedGame?.teamBId);

  const teamAPlayers = players.filter(
    (p) => p.teamId === selectedGame?.teamAId && p.isVisible !== false,
  );

  const teamBPlayers = players.filter(
    (p) => p.teamId === selectedGame?.teamBId && p.isVisible !== false,
  );

  function addPlayer(team: "teamA" | "teamB", playerId: string) {
    const p = players.find((x) => x._id === playerId);
    if (!p || !stats) return;

    setStats((prev) => {
      if (!prev) return prev;
      const exists = prev[team].players.some((x) => x.id === p._id);
      if (exists) return prev;

      return {
        ...prev,
        [team]: {
          ...prev[team],
          players: [...prev[team].players, toPlayerRow(p)],
        },
      };
    });
  }

  function removePlayer(team: "teamA" | "teamB", id: string) {
    setStats((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        [team]: {
          ...prev[team],
          players: prev[team].players.filter((p) => p.id !== id),
        },
      };
    });
  }

  function updatePlayer(
    team: "teamA" | "teamB",
    id: string,
    key: keyof PlayerRow,
    value: number,
  ) {
    setStats((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        [team]: {
          ...prev[team],
          players: prev[team].players.map((p) =>
            p.id === id ? { ...p, [key]: value } : p,
          ),
        },
      };
    });
  }

  function updateError(team: "teamA" | "teamB", value: number) {
    setStats((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        [team]: {
          ...prev[team],
          stats: {
            ...prev[team].stats,
            error: value,
          },
        },
      };
    });
  }

  async function save() {
    if (!stats) return;

    setLoading(true);

    const res = await fetch("/api/game-stats", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(stats),
    });

    setLoading(false);

    if (!res.ok) {
      alert("Хадгалахад алдаа гарлаа");
      return;
    }

    alert("Амжилттай хадгаллаа");
  }

  function TeamEditor({
    team,
    title,
    availablePlayers,
  }: {
    team: "teamA" | "teamB";
    title: string;
    availablePlayers: Player[];
  }) {
    if (!stats) return null;

    return (
      <div className="rounded-2xl border border-white/10 bg-[#121726] p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-extrabold text-white">{title}</h2>

          <input
            type="number"
            value={stats[team].stats.error}
            onChange={(e) => updateError(team, Number(e.target.value))}
            className="w-24 rounded-lg border border-white/10 bg-black px-2 py-2 text-xs text-white"
            placeholder="Алдаа"
          />
        </div>

        <select
          onChange={(e) => {
            addPlayer(team, e.target.value);
            e.currentTarget.value = "";
          }}
          className="mb-3 w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-sm text-white"
          defaultValue=""
        >
          <option value="" disabled>
            Тоглогч сонгож нэмэх
          </option>

          {availablePlayers.map((p) => (
            <option key={p._id} value={p._id}>
              #{p.number} {p.name}
            </option>
          ))}
        </select>

        <div className="space-y-2">
          {stats[team].players.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-white/10 bg-black/40 p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <div className="text-xs font-bold text-white">
                  #{p.number} {p.name}
                </div>

                <button
                  onClick={() => removePlayer(team, p.id)}
                  className="rounded-lg bg-red-500/20 px-2 py-1 text-[11px] font-bold text-red-300"
                >
                  Хасах
                </button>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {[
                  ["attack", "ДОВ"],
                  ["block", "ХАА"],
                  ["serve", "ДАВ"],
                  ["defense", "ХАМ"],
                  ["set", "ХОЛ"],
                ].map(([key, label]) => (
                  <label key={key} className="text-[10px] text-gray-400">
                    {label}
                    <input
                      type="number"
                      value={p[key as keyof PlayerRow] as number}
                      onChange={(e) =>
                        updatePlayer(
                          team,
                          p.id,
                          key as keyof PlayerRow,
                          Number(e.target.value),
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-white/10 bg-black px-2 py-2 text-center text-xs font-bold text-white"
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black px-4 py-5 text-white">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-4 text-xl font-extrabold">Game Stats Admin</h1>

        <select
          value={gameId}
          onChange={(e) => setGameId(e.target.value)}
          className="mb-4 w-full rounded-xl border border-white/10 bg-[#121726] px-4 py-3 text-sm text-white"
        >
          <option value="">Schedule / Game сонгох</option>

          {games.map((g) => (
            <option key={g._id} value={g._id}>
              {g.week} • {g.teamA.name} vs {g.teamB.name}
            </option>
          ))}
        </select>

        {selectedGame && stats && (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              {TeamEditor({
                team: "teamA",
                title: selectedGame.teamA.name,
                availablePlayers: teamAPlayers,
              })}

              {TeamEditor({
                team: "teamB",
                title: selectedGame.teamB.name,
                availablePlayers: teamBPlayers,
              })}
            </div>
<label className="mt-5 flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#121726] p-4">
  <input
    type="checkbox"
    checked={stats.includeInPlayerStats === true}
    onChange={(e) => {
      const checked = e.target.checked;

      setStats((prev) =>
        prev
          ? {
              ...prev,
              includeInPlayerStats: checked,
            }
          : prev,
      );
    }}
    className="h-5 w-5 accent-green-500"
  />

  <div>
    <div className="text-sm font-bold text-white">
      Нийт статистикт нэмэх
    </div>

    <div className="mt-1 text-xs text-gray-400">
      Дууссан тоглолтын оноог тоглогчийн нийт статистикт нэмнэ.
    </div>
  </div>
</label>
            <button
              onClick={save}
              disabled={loading}
              className="mt-5 w-full rounded-xl bg-white px-4 py-3 text-sm font-extrabold text-black disabled:opacity-50"
            >
              {loading ? "Хадгалж байна..." : "Хадгалах"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
