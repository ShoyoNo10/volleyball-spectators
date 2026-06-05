// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { nanoid } from "nanoid";
// import { useRouter } from "next/navigation";

// /* ================= TYPES ================= */

// interface GameMini {
//   _id: string;
//   teamA: { name: string };
//   teamB: { name: string };
// }

// interface Player {
//   id: string;
//   name: string;
//   number: number;
//   attack: number;
//   block: number;
//   serve: number;
//   defense: number; // ✅ NEW
//   set: number; // ✅ NEW
// }

// interface TeamBlock {
//   teamName: string;
//   stats: { attack: number; block: number; serve: number; error: number };
//   players: Player[];
// }

// interface GameStats {
//   teamA: TeamBlock;
//   teamB: TeamBlock;
// }

// /* ================= HELPERS ================= */

// function calcTotal(...nums: number[]): number {
//   return nums.reduce((acc, v) => acc + n(v), 0);
// }

// const n = (v: unknown) => {
//   const x = Number(v);
//   return Number.isFinite(x) ? x : 0;
// };

// const MN = {
//   attack: "Довт",
//   block: "Хаалт",
//   serve: "Сервис",
//   defense: "Хам", // ✅ NEW (богино)
//   set: "Set", // ✅ NEW
//   error: "Алдаа", // ✅ NEW
//   total: "Нийт",
// };

// /* ================= PAGE ================= */

// export default function AdminGameStats() {
//   const [games, setGames] = useState<GameMini[]>([]);
//   const [gameId, setGameId] = useState("");

//   const [teamA, setTeamA] = useState<TeamBlock | null>(null);
//   const [teamB, setTeamB] = useState<TeamBlock | null>(null);

//   const [saving, setSaving] = useState(false);

//     const router = useRouter();

//   useEffect(() => {
//     const auth = localStorage.getItem("adminAuth");
//     if (!auth) {
//       router.push("/admin/login");
//     }
//   }, [router]);

//   /* LOAD GAMES */
//   useEffect(() => {
//     fetch("/api/schedule")
//       .then((r) => r.json())
//       .then((d: GameMini[]) => setGames(Array.isArray(d) ? d : []));
//   }, []);

//   /* SELECT GAME */
//   const selectGame = async (id: string) => {
//     const g = games.find((x) => x._id === id);
//     if (!g) return;

//     setGameId(id);

//     const res = await fetch(`/api/game-stats?gameId=${id}`);
//     const data = (await res.json()) as GameStats | null;

//     if (data && data.teamA && data.teamB) {
//       const normPlayers = (arr: Player[] = []) =>
//         arr.map((p) => ({
//           ...p,
//           defense: n(p.defense),
//           set: n(p.set),
//         }));

//       setTeamA({ ...data.teamA, players: normPlayers(data.teamA.players) });
//       setTeamB({ ...data.teamB, players: normPlayers(data.teamB.players) });
//       return;
//     }

//     setTeamA({
//       teamName: g.teamA.name,
//       stats: { attack: 0, block: 0, serve: 0, error: 0 }, // ✅
//       players: [],
//     });

//     setTeamB({
//       teamName: g.teamB.name,
//       stats: { attack: 0, block: 0, serve: 0, error: 0 }, // ✅
//       players: [],
//     });
//   };

//   /* ADD PLAYER */
//   const addPlayer = (team: "A" | "B") => {
//     const p: Player = {
//       id: nanoid(),
//       name: "",
//       number: 0,
//       attack: 0,
//       block: 0,
//       serve: 0,
//       defense: 0, // ✅
//       set: 0, // ✅
//     };

//     if (team === "A" && teamA)
//       setTeamA({ ...teamA, players: [...teamA.players, p] });
//     if (team === "B" && teamB)
//       setTeamB({ ...teamB, players: [...teamB.players, p] });
//   };

//   /* SAVE / UPDATE */
//   const save = async () => {
//     if (!teamA || !teamB || !gameId) return alert("Эхлээд тоглолт сонгоно уу");

//     try {
//       setSaving(true);
//       await fetch("/api/game-stats", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ gameId, teamA, teamB }),
//       });
//       alert("Амжилттай хадгаллаа ✅");
//     } finally {
//       setSaving(false);
//     }
//   };

//   /* UI CLASSES */
//   const card = "bg-white rounded-2xl shadow-sm border border-black/10";
//   const label = "text-xs font-extrabold text-gray-700";
//   const input =
//     "w-full border border-black/20 bg-white text-black rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20";
//   const btn =
//     "w-full py-2.5 rounded-xl font-extrabold transition disabled:opacity-50";
//   const btnSoft =
//     "bg-gray-100 text-black border border-black/10 hover:bg-gray-200";
//   const btnPrimary = "bg-black text-white hover:opacity-90";
//   const pill =
//     "inline-flex items-center gap-2 px-3 py-1 rounded-full border border-black/10 bg-gray-50 text-sm font-bold text-black";

//   /* COMPUTED TOTALS */
//   const teamATotal = useMemo(
//     () =>
//       teamA
//         ? calcTotal(
//             teamA.stats.attack,
//             teamA.stats.block,
//             teamA.stats.serve,
//             teamA.stats.error,
//           )
//         : 0,
//     [teamA],
//   );

//   const teamBTotal = useMemo(
//     () =>
//       teamB
//         ? calcTotal(
//             teamB.stats.attack,
//             teamB.stats.block,
//             teamB.stats.serve,
//             teamB.stats.error,
//           )
//         : 0,
//     [teamB],
//   );

//   /* RENDER TEAM BLOCK */
//   const renderTeam = (team: TeamBlock, setTeam: (t: TeamBlock) => void) => {
//     const sum =
//       n(team.stats.attack) +
//       n(team.stats.block) +
//       n(team.stats.serve) +
//       n(team.stats.error);
//     return (
//       <div className={`${card} p-4 space-y-4`}>
//         {/* title */}
//         <div className="flex items-start justify-between gap-3">
//           <div className="min-w-0">
//             <div className="text-lg font-extrabold text-black truncate">
//               {team.teamName}
//             </div>
//             <div className="text-sm text-gray-600">
//               Багийн нийт оноо + тоглогчдын мөр
//             </div>
//           </div>
//           <div className={pill}>
//             {MN.total}: <span className="text-black">{sum}</span>
//           </div>
//         </div>

//         {/* TEAM TOTAL INPUTS */}
//         <div className="grid grid-cols-4 gap-2">
//           {(["attack", "block", "serve", "error"] as const).map((k) => (
//             <div key={k} className="space-y-1">
//               <div className={label}>{MN[k]}</div>
//               <input
//                 className={input}
//                 type="number"
//                 value={team.stats[k]}
//                 onChange={(e) =>
//                   setTeam({
//                     ...team,
//                     stats: { ...team.stats, [k]: Number(e.target.value) },
//                   })
//                 }
//               />
//             </div>
//           ))}
//         </div>

//         {/* PLAYERS TABLE */}
//         <div className="overflow-hidden rounded-2xl border border-black/10">
//           {/* header */}
//           <div className="grid grid-cols-[1.6fr_.9fr_.9fr_.9fr_.9fr_.9fr_.9fr_.9fr_.4fr] gap-2 px-3 py-2 bg-gray-50 text-xs font-extrabold text-gray-700 border-b border-black/10">
//             <span>Тоглогч</span>
//             <span className="text-center">{MN.attack}</span>
//             <span className="text-center">{MN.block}</span>
//             <span className="text-center">{MN.serve}</span>
//             <span className="text-center">{MN.defense}</span>
//             <span className="text-center">{MN.set}</span>
//             <span className="text-center">{MN.total}</span>
//             <span className="text-right"> </span>
//           </div>

//           {team.players.length === 0 ? (
//             <div className="px-3 py-4 text-sm text-gray-600">
//               Одоогоор тоглогч алга. “➕ Player Row” дарж нэмээрэй.
//             </div>
//           ) : (
//             team.players.map((p, i) => {
//               const t = calcTotal(p.attack, p.block, p.serve);

//               return (
//                 <div
//                   key={`${p.id}-${i}`}
//                   className="grid grid-cols-[1.6fr_.9fr_.9fr_.9fr_.9fr_.9fr_.9fr_.9fr_.4fr] gap-2 px-3 py-2 items-center border-b border-black/5 hover:bg-gray-50/60 transition"
//                 >
//                   {/* Name */}
//                   <div className="flex gap-2 items-center min-w-0">
//                     <input
//                       className={`${input} !py-2`}
//                       placeholder="Нэр"
//                       value={p.name}
//                       onChange={(e) => {
//                         const arr = [...team.players];
//                         arr[i] = { ...p, name: e.target.value };
//                         setTeam({ ...team, players: arr });
//                       }}
//                     />
//                     <input
//                       className={`${input} !py-2 w-20`}
//                       placeholder="#"
//                       type="number"
//                       value={p.number}
//                       onChange={(e) => {
//                         const arr = [...team.players];
//                         arr[i] = { ...p, number: Number(e.target.value) };
//                         setTeam({ ...team, players: arr });
//                       }}
//                     />
//                   </div>

//                   {/* attack */}
//                   <input
//                     className={`${input} text-center`}
//                     type="number"
//                     value={p.attack}
//                     onChange={(e) => {
//                       const arr = [...team.players];
//                       arr[i] = { ...p, attack: Number(e.target.value) };
//                       setTeam({ ...team, players: arr });
//                     }}
//                   />

//                   {/* block */}
//                   <input
//                     className={`${input} text-center`}
//                     type="number"
//                     value={p.block}
//                     onChange={(e) => {
//                       const arr = [...team.players];
//                       arr[i] = { ...p, block: Number(e.target.value) };
//                       setTeam({ ...team, players: arr });
//                     }}
//                   />

//                   {/* serve */}
//                   <input
//                     className={`${input} text-center`}
//                     type="number"
//                     value={p.serve}
//                     onChange={(e) => {
//                       const arr = [...team.players];
//                       arr[i] = { ...p, serve: Number(e.target.value) };
//                       setTeam({ ...team, players: arr });
//                     }}
//                   />
//                   {/* defense */}
//                   <input
//                     className={`${input} text-center`}
//                     type="number"
//                     value={p.defense}
//                     onChange={(e) => {
//                       const arr = [...team.players];
//                       arr[i] = { ...p, defense: Number(e.target.value) };
//                       setTeam({ ...team, players: arr });
//                     }}
//                   />

//                   {/* set */}
//                   <input
//                     className={`${input} text-center`}
//                     type="number"
//                     value={p.set}
//                     onChange={(e) => {
//                       const arr = [...team.players];
//                       arr[i] = { ...p, set: Number(e.target.value) };
//                       setTeam({ ...team, players: arr });
//                     }}
//                   />

//                   {/* total */}
//                   <div className="text-center font-extrabold text-black">
//                     {t}
//                   </div>

//                   {/* delete */}
//                   <div className="flex justify-end">
//                     <button
//                       onClick={() => {
//                         const arr = team.players.filter((x) => x.id !== p.id);
//                         setTeam({ ...team, players: arr });
//                       }}
//                       className="px-3 py-2 rounded-xl bg-red-600 text-white font-extrabold hover:opacity-90"
//                       aria-label="remove"
//                       title="Устгах"
//                     >
//                       ✕
//                     </button>
//                   </div>
//                 </div>
//               );
//             })
//           )}
//         </div>
//       </div>
//     );
//   };

//   return (
//     <div className="min-h-screen bg-gray-100">
//       <div className="p-6 max-w-4xl mx-auto space-y-6">
//         {/* Header */}
//         <div>
//           <h1 className="text-3xl font-extrabold text-black">
//             Админ — Game Stats
//           </h1>
//           <div className="text-sm text-gray-600">
//             Тоглолт сонгоод баг бүр дээр тоглогчдын оноог оруулна.
//           </div>
//         </div>

//         {/* GAME SELECT */}
//         <div className={`${card} p-4 space-y-2`}>
//           <div className="text-sm font-extrabold text-black">
//             Тоглолт сонгох
//           </div>
//           <select
//             className={input}
//             value={gameId}
//             onChange={(e) => selectGame(e.target.value)}
//           >
//             <option value="">Select Game...</option>
//             {games.map((g) => (
//               <option key={g._id} value={g._id}>
//                 {g.teamA.name} vs {g.teamB.name}
//               </option>
//             ))}
//           </select>
//         </div>

//         {/* Teams */}
//         <div className="grid grid-cols-1 gap-4">
//           {teamA && renderTeam(teamA, setTeamA)}
//           {teamB && renderTeam(teamB, setTeamB)}
//         </div>

//         {/* Actions */}
//         {teamA && teamB && (
//           <div className={`${card} p-4 space-y-3`}>
//             <div className="flex flex-wrap gap-2 justify-between items-center">
//               <div className="text-sm font-extrabold text-black">
//                 Нийт:{" "}
//                 <span className="text-gray-700">
//                   {teamATotal} - {teamBTotal}
//                 </span>
//               </div>
//               <div className="text-xs text-gray-600">
//                 “Player Row” дарвал 2 багт зэрэг мөр нэмнэ.
//               </div>
//             </div>

//             <button
//               onClick={() => {
//                 addPlayer("A");
//                 addPlayer("B");
//               }}
//               className={`${btn} ${btnSoft}`}
//             >
//               ➕ Player Row нэмэх
//             </button>

//             <button
//               onClick={save}
//               disabled={saving}
//               className={`${btn} ${btnPrimary}`}
//             >
//               {saving ? "Хадгалж байна..." : "💾 Save / Update Stats"}
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }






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

type Player = {
  _id: string;
  name: string;
  number: number;
  teamId: string;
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
  teamA: TeamBlock;
  teamB: TeamBlock;
};

function emptyStats(game?: Game): GameStats {
  return {
    gameId: game?._id ?? "",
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
      setStats(s ?? emptyStats(selectedGame));
      setPlayers(p);
    });
  }, [selectedGame]);

  const teamAPlayers = players.filter((p) => p.teamId === selectedGame?.teamAId);
  const teamBPlayers = players.filter((p) => p.teamId === selectedGame?.teamBId);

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
              <TeamEditor
                team="teamA"
                title={selectedGame.teamA.name}
                availablePlayers={teamAPlayers}
              />

              <TeamEditor
                team="teamB"
                title={selectedGame.teamB.name}
                availablePlayers={teamBPlayers}
              />
            </div>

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