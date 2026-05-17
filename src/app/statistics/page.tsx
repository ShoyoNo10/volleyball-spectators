// "use client";

// import Image from "next/image";
// import { useEffect, useMemo, useState } from "react";

// type Gender = "men" | "women";

// type GenericStat = {
//   _id: string;
//   gender: Gender;
//   playerNumber: number;
//   playerName: string;
//   avatar?: string;
//   teamCode: string;
//   score: number;
// };

// type CategoryKey = "points" | "block" | "serve" | "set" | "defense" | "receive";

// const CATEGORIES: { key: CategoryKey; label: string; api: string }[] = [
//   { key: "points", label: "ОНОО", api: "/api/statistics" },
//   { key: "receive", label: "ДОВТОЛГОО", api: "/api/stats-receive" },
//   { key: "block", label: "ХААЛТ", api: "/api/stats-block" },
//   { key: "serve", label: "ДАВУУЛАЛТ", api: "/api/stats-serve" },
//   { key: "set", label: "ХОЛБОЛТ", api: "/api/stats-set" },
//   { key: "defense", label: "ХАМГААЛАЛТ", api: "/api/stats-defense" },
// ];

// function isGender(x: unknown): x is Gender {
//   return x === "men" || x === "women";
// }

// export default function StatisticsPage() {
//   const [gender, setGender] = useState<Gender>("men");
//   const [cat, setCat] = useState<CategoryKey>("points");
//   const [genericData, setGenericData] = useState<GenericStat[]>([]);
//   const [loading, setLoading] = useState(false);

//   const current = useMemo(() => CATEGORIES.find((c) => c.key === cat)!, [cat]);

//   const cols =
//     "grid grid-cols-[0.5fr_3fr_1fr_1fr] lg:grid-cols-[0.7fr_4.5fr_1.4fr_1.4fr]";

//   const CATEGORY_IMG: Record<CategoryKey, string> = {
//     points: "/icons/ptslogo.png",
//     receive: "/icons/attack.png",
//     block: "/icons/block.png",
//     serve: "/icons/serve.png",
//     set: "/icons/set.png",
//     defense: "/icons/defense.png",
//   };

//   useEffect(() => {
//     const load = async () => {
//       setLoading(true);
//       try {
//         const res = await fetch(`${current.api}?gender=${gender}`);
//         const data: unknown = await res.json();

//         const safe = Array.isArray(data)
//           ? data.filter((x): x is GenericStat => {
//               if (!x || typeof x !== "object") return false;
//               const o = x as Record<string, unknown>;
//               return (
//                 typeof o._id === "string" &&
//                 isGender(o.gender) &&
//                 typeof o.playerNumber === "number" &&
//                 typeof o.playerName === "string" &&
//                 typeof o.teamCode === "string" &&
//                 typeof o.score === "number"
//               );
//             })
//           : [];

//         setGenericData(safe);
//       } finally {
//         setLoading(false);
//       }
//     };

//     load();
//   }, [cat, gender, current.api]);

//   const genericFiltered = useMemo(() => {
//     return genericData
//       .filter((p) => p.gender === gender)
//       .sort((a, b) => {
//         if (b.score !== a.score) return b.score - a.score;
//         return a.playerNumber - b.playerNumber;
//       });
//   }, [genericData, gender]);

//   return (
//     <div className="min-h-screen bg-black text-white mb-15">
//       {/* HEADER */}
//       <div className="sticky top-0 z-10 bg-black/80 backdrop-blur border-b border-white/10">
//         <div className="max-w-md mx-auto px-4 pt-4 pb-3 space-y-4 lg:max-w-5xl">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-3">
//               <div className="w-10 h-10 relative lg:w-12 lg:h-12">
//                 <Image
//                   src={CATEGORY_IMG[current.key]}
//                   alt="icon"
//                   fill
//                   className="object-contain"
//                 />
//               </div>

//               <div>
//                 <div className="text-xs text-gray-400 lg:text-sm">
//                   STATISTICS
//                 </div>
//                 <div className="text-lg font-extrabold tracking-wide lg:text-2xl">
//                   {current.label}
//                 </div>
//               </div>
//             </div>

//             {/* Gender Toggle */}
//             <div className="flex w-full max-w-[320px] bg-black border border-white/10 rounded-full p-1 lg:max-w-[420px]">
//               {(["men", "women"] as const).map((g) => {
//                 const active = gender === g;

//                 return (
//                   <button
//                     key={g}
//                     onClick={() => setGender(g)}
//                     className={`flex-1 py-2 rounded-full text-[10px] font-bold transition-all px-2 
//                       lg:py-3 lg:text-sm lg:px-4 ${
//                         active
//                           ? "text-white bg-gradient-to-r from-[#1e2a4a] via-[#2b3f74] to-[#3b4f9a] border border-white/20 shadow-[0_0_18px_rgba(80,120,255,0.25)]"
//                           : "text-gray-400"
//                       }`}
//                   >
//                     {g === "men" ? "ЭРЭГТЭЙ" : "ЭМЭГТЭЙ"}
//                   </button>
//                 );
//               })}
//             </div>
//           </div>

//           {/* Category Tabs */}
//           <div className="grid grid-cols-3 gap-2 lg:grid-cols-6 lg:gap-3">
//             {CATEGORIES.map((c) => (
//               <button
//                 key={c.key}
//                 onClick={() => setCat(c.key)}
//                 className={`py-2 rounded-xl text-xs font-bold border border-white/10
//                   lg:py-3 lg:text-sm lg:rounded-2xl ${
//                     cat === c.key ? "bg-white text-black" : "bg-gray-900"
//                   }`}
//               >
//                 {c.label}
//               </button>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* TABLE */}
//       <div className="p-4">
//         {loading ? (
//           <div className="max-w-md mx-auto bg-[#020617] border border-white/10 rounded-2xl p-6 text-center text-gray-400 lg:max-w-5xl">
//             Уншиж байна...
//           </div>
//         ) : (
//           <div className="max-w-md mx-auto bg-[#020617] rounded-2xl overflow-hidden border border-white/10 lg:max-w-5xl">
//             <div
//               className={`${cols} px-3 py-2 text-[11px] font-bold text-gray-400 border-b border-white/10 lg:px-6 lg:py-3 lg:text-sm`}
//             >
//               <span>#</span>
//               <span>Тоглогч</span>
//               <span>Баг</span>
//               <span>Оноо</span>
//             </div>

//             {genericFiltered.length === 0 ? (
//               <div className="p-6 text-center text-gray-400">
//                 Мэдээлэл алга
//               </div>
//             ) : (
//               genericFiltered.map((p, i) => (
//                 <div
//                   key={p._id}
//                   className={`${cols} px-3 py-2 text-sm border-b border-white/5 hover:bg-white/5 transition items-center bg-gradient-to-r from-[#020617] to-[#051a3a] lg:px-6 lg:py-4 lg:text-base`}
//                 >
//                   <span className="font-extrabold text-yellow-400 tabular-nums">
//                     {i + 1}
//                   </span>

//                   <div className="flex items-center gap-3 min-w-0">
//                     <div className="w-9 h-9 rounded-full overflow-hidden bg-white/5 border border-white/10 shrink-0 lg:w-12 lg:h-12">
//                       <Image
//                         src={p.avatar || "/user.png"}
//                         alt={p.playerName}
//                         width={48}
//                         height={48}
//                         className="object-cover"
//                       />
//                     </div>

//                     <div className="truncate font-semibold">
//                       {p.playerName}
//                     </div>
//                   </div>

//                   <span className="font-bold text-cyan-400 tabular-nums">
//                     {p.teamCode}
//                   </span>

//                   <span className="font-extrabold tabular-nums">
//                     {p.score}
//                   </span>
//                 </div>
//               ))
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }




"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type Gender = "men" | "women";

type CategoryKey =
  | "points"
  | "block"
  | "serve"
  | "set"
  | "defense"
  | "receive";

type Team = {
  _id: string;
  code: string;
  gender: Gender;
};

type Player = {
  _id: string;
  teamId?: string;
  number: number;
  name: string;
  avatarUrl?: string;
  stats?: {
    totalPoints?: number;
    attackPoints?: number;
    blockPoints?: number;
    servePoints?: number;
    attackEfficiency?: number;
    blockSuccess?: number;
  };
  team?: Team;
};

type GenericStat = {
  _id: string;
  gender: Gender;
  playerNumber: number;
  playerName: string;
  avatar?: string;
  teamCode: string;
  score: number;
};

const CATEGORIES: { key: CategoryKey; label: string }[] = [
  { key: "points", label: "ОНОО" },
  { key: "receive", label: "ДОВТОЛГОО" },
  { key: "block", label: "ХААЛТ" },
  { key: "serve", label: "ДАВУУЛАЛТ" },
  { key: "set", label: "ХОЛБОЛТ" },
  { key: "defense", label: "ХАМГААЛАЛТ" },
];

const CATEGORY_IMG: Record<CategoryKey, string> = {
  points: "/icons/ptslogo.png",
  receive: "/icons/attack.png",
  block: "/icons/block.png",
  serve: "/icons/serve.png",
  set: "/icons/set.png",
  defense: "/icons/defense.png",
};

const SCORE_FIELD: Record<CategoryKey, string> = {
  points: "totalPoints",
  receive: "attackPoints",
  block: "blockPoints",
  serve: "servePoints",
  set: "attackEfficiency",
  defense: "blockSuccess",
};

export default function StatisticsPage() {
  const router = useRouter();

  const [gender, setGender] = useState<Gender>("men");
  const [cat, setCat] = useState<CategoryKey>("points");

  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);

  const [loading, setLoading] = useState(false);

  const current = useMemo(
    () => CATEGORIES.find((c) => c.key === cat)!,
    [cat]
  );

  const cols =
    "grid grid-cols-[0.5fr_3fr_1fr_1fr] lg:grid-cols-[0.7fr_4.5fr_1.4fr_1.4fr]";

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      try {
        const [playersRes, teamsRes] = await Promise.all([
          fetch("/api/players"),
          fetch("/api/teams"),
        ]);

        const playersData = await playersRes.json();
        const teamsData = await teamsRes.json();

        setPlayers(Array.isArray(playersData) ? playersData : []);
        setTeams(Array.isArray(teamsData) ? teamsData : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const genericFiltered = useMemo(() => {
    const mapped: GenericStat[] = players
      .map((p) => {
        const team =
          teams.find((t) => t._id === p.teamId) || p.team;

        const playerGender: Gender =
          team?.gender === "women" ? "women" : "men";

        const field = SCORE_FIELD[cat];

        const score =
          Number(
            (p.stats as Record<string, number | undefined>)?.[field]
          ) || 0;

        return {
          _id: p._id,
          gender: playerGender,
          playerNumber: p.number,
          playerName: p.name,
          avatar: p.avatarUrl,
          teamCode: team?.code || "-",
          score,
        };
      })
      .filter((p) => p.gender === gender)
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }

        return a.playerNumber - b.playerNumber;
      })
      .slice(0, 10);

    return mapped;
  }, [players, teams, gender, cat]);

  return (
    <div className="min-h-screen bg-black text-white mb-15">
      {/* HEADER */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur border-b border-white/10">
        <div className="max-w-md mx-auto px-4 pt-4 pb-3 space-y-4 lg:max-w-5xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 relative lg:w-12 lg:h-12">
                <Image
                  src={CATEGORY_IMG[current.key]}
                  alt="icon"
                  fill
                  className="object-contain"
                />
              </div>

              <div>
                <div className="text-xs text-gray-400 lg:text-sm">
                  STATISTICS
                </div>

                <div className="text-lg font-extrabold tracking-wide lg:text-2xl">
                  {current.label}
                </div>
              </div>
            </div>

            {/* Gender Toggle */}
            <div className="flex w-full max-w-[320px] bg-black border border-white/10 rounded-full p-1 lg:max-w-[420px]">
              {(["men", "women"] as const).map((g) => {
                const active = gender === g;

                return (
                  <button
                    key={g}
                    onClick={() => setGender(g)}
                    className={`flex-1 py-2 rounded-full text-[10px] font-bold transition-all px-2 
                    lg:py-3 lg:text-sm lg:px-4 ${
                      active
                        ? "text-white bg-gradient-to-r from-[#1e2a4a] via-[#2b3f74] to-[#3b4f9a] border border-white/20 shadow-[0_0_18px_rgba(80,120,255,0.25)]"
                        : "text-gray-400"
                    }`}
                  >
                    {g === "men" ? "ЭРЭГТЭЙ" : "ЭМЭГТЭЙ"}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Tabs */}
          <div className="grid grid-cols-3 gap-2 lg:grid-cols-6 lg:gap-3">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                onClick={() => setCat(c.key)}
                className={`py-2 rounded-xl text-xs font-bold border border-white/10
                lg:py-3 lg:text-sm lg:rounded-2xl ${
                  cat === c.key
                    ? "bg-white text-black"
                    : "bg-gray-900"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="p-4">
        {loading ? (
          <div className="max-w-md mx-auto bg-[#020617] border border-white/10 rounded-2xl p-6 text-center text-gray-400 lg:max-w-5xl">
            Уншиж байна...
          </div>
        ) : (
          <div className="max-w-md mx-auto bg-[#020617] rounded-2xl overflow-hidden border border-white/10 lg:max-w-5xl">
            <div
              className={`${cols} px-3 py-2 text-[11px] font-bold text-gray-400 border-b border-white/10 lg:px-6 lg:py-3 lg:text-sm`}
            >
              <span>#</span>
              <span>Тоглогч</span>
              <span>Баг</span>
              <span>Оноо</span>
            </div>

            {genericFiltered.length === 0 ? (
              <div className="p-6 text-center text-gray-400">
                Мэдээлэл алга
              </div>
            ) : (
              genericFiltered.map((p, i) => (
                <div
                  key={p._id}
                  onClick={() => router.push(`/players/${p._id}`)}
                  className={`${cols} cursor-pointer px-3 py-2 text-sm border-b border-white/5 hover:bg-white/10 transition items-center bg-gradient-to-r from-[#020617] to-[#051a3a] lg:px-6 lg:py-4 lg:text-base`}
                >
                  <span className="font-extrabold text-yellow-400 tabular-nums">
                    {i + 1}
                  </span>

                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-white/5 border border-white/10 shrink-0 lg:w-12 lg:h-12">
                      <Image
                        src={p.avatar || "/user.png"}
                        alt={p.playerName}
                        width={48}
                        height={48}
                        className="object-cover"
                      />
                    </div>

                    <div className="truncate font-semibold">
                      {p.playerName}
                    </div>
                  </div>

                  <span className="font-bold text-cyan-400 tabular-nums">
                    {p.teamCode}
                  </span>

                  <span className="font-extrabold tabular-nums">
                    {p.score}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}