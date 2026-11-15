// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { Info } from "lucide-react";
// import VolleyballLoader from "@/src/components/PremiumVolleyballLoader";

// type Gender = "men" | "women";

// interface StandingLeague {
//   _id: string;

//   name: string;

//   shortName?: string;

//   logo?: string;

//   type: "domestic" | "international";

//   order: number;
// }

// interface Standing {
//   _id: string;

//   leagueId?: string;

//   gender: Gender;

//   teamName: string;
//   teamCode: string;
//   logo: string;

//   played: number;
//   won: number;
//   lost: number;

//   points: number;

//   setText: string;
// }

// export default function StandingsPage() {
//   const COLS_MOBILE = "grid-cols-[0.55fr_2.7fr_0.8fr_0.8fr_0.8fr_1.5fr_0.9fr]";
//   const COLS_DESKTOP = "grid-cols-[0.5fr_3.2fr_0.8fr_0.8fr_0.8fr_1.4fr_0.9fr]";

//   const [showInfo, setShowInfo] = useState(false);
//   const [data, setData] = useState<Standing[]>([]);

//   const [leagues, setLeagues] = useState<StandingLeague[]>([]);

//   const [selectedLeagueId, setSelectedLeagueId] = useState("");

//   const [internationalOpen, setInternationalOpen] = useState(false);
//   const [domesticOpen, setDomesticOpen] = useState(false);

//   const [tab, setTab] = useState<Gender>("men");

//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const load = async () => {
//       setLoading(true);

//       try {
//         const [standingsRes, leaguesRes] = await Promise.all([
//           fetch("/api/standings", {
//             cache: "no-store",
//           }),

//           fetch("/api/standing-leagues", {
//             cache: "no-store",
//           }),
//         ]);

//         const standingsData = await standingsRes.json();

//         const leaguesData = await leaguesRes.json();

//         const standingsList: Standing[] = Array.isArray(standingsData)
//           ? standingsData
//           : [];

//         const leagueList: StandingLeague[] = Array.isArray(leaguesData)
//           ? leaguesData
//           : [];

//         setData(standingsList);
//         setLeagues(leagueList);

//         // Default = Үндэсний төрөл
//         const domestic =
//           leagueList.find((league) => league.type === "domestic") ||
//           leagueList[0];

//         if (domestic) {
//           setSelectedLeagueId(domestic._id);
//         }
//       } catch (err) {
//         console.error("Standings load error:", err);

//         setData([]);
//         setLeagues([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     load();
//   }, []);

//   const domesticLeagues = useMemo(
//     () => leagues.filter((league) => league.type === "domestic"),
//     [leagues],
//   );

//   const internationalLeagues = useMemo(
//     () => leagues.filter((league) => league.type === "international"),
//     [leagues],
//   );

//   const selectedLeague = useMemo(
//     () => leagues.find((league) => league._id === selectedLeagueId),
//     [leagues, selectedLeagueId],
//   );

//   const internationalSelected = selectedLeague?.type === "international";
//   const domesticSelected = selectedLeague?.type === "domestic";

//   const parseSet = (setText?: string) => {
//     if (!setText) return { won: 0, lost: 0, diff: 0 };

//     const [won, lost] = setText.split("-").map((x) => Number(x.trim()));

//     return {
//       won: won || 0,
//       lost: lost || 0,
//       diff: (won || 0) - (lost || 0),
//     };
//   };

//   const filtered = useMemo(() => {
//     const arr = data.filter(
//       (t) => t.gender === tab && t.leagueId === selectedLeagueId,
//     );

//     const allZero = arr.length > 0 && arr.every((x) => (x.points ?? 0) === 0);
//     if (allZero) return arr;

//     return [...arr].sort((a, b) => {
//       // 1. PTS
//       if (b.points !== a.points) {
//         return b.points - a.points;
//       }

//       // 2. W (их нь дээр)
//       if (b.won !== a.won) {
//         return b.won - a.won;
//       }

//       // 3. L (бага нь дээр)
//       if (a.lost !== b.lost) {
//         return a.lost - b.lost;
//       }

//       // 4. SET
//       const setA = parseSet(a.setText);
//       const setB = parseSet(b.setText);

//       if (setB.diff !== setA.diff) {
//         return setB.diff - setA.diff;
//       }

//       if (setB.won !== setA.won) {
//         return setB.won - setA.won;
//       }

//       // 5. бүгд адил бол
//       return a.played - b.played;
//     });
//   }, [data, tab, selectedLeagueId]);

//   const leader = filtered[0];
//   const avgPts =
//     filtered.length > 0
//       ? Math.round(
//           (filtered.reduce((s, x) => s + (x.points || 0), 0) /
//             filtered.length) *
//             10,
//         ) / 10
//       : 0;

//   return (
//     <div className="min-h-screen bg-black text-white">
//       {/* TOP */}
//       <div className="sticky top-0 z-10 bg-black/80 backdrop-blur border-b border-white/10">
//         <div className="max-w-md lg:max-w-6xl mx-auto px-4 py-4 space-y-3">
//           <div className="flex items-end justify-between gap-4">
//             <div>
//               <div className="text-xs text-gray-400 tracking-widest">
//                 STANDINGS
//               </div>
//               <div className="text-lg font-extrabold">Хүснэгт</div>
//             </div>

//             {/* Segmented toggle */}
//             <div className="flex bg-black border border-white/10 rounded-full p-1 w-[220px] shrink-0">
//               {(["men", "women"] as const).map((g) => {
//                 const active = tab === g;
//                 return (
//                   <button
//                     key={g}
//                     onClick={() => setTab(g)}
//                     className={`
//                       flex-1 py-2 rounded-full text-xs font-extrabold transition-all
//                       ${active ? "bg-white text-black" : "bg-transparent text-gray-400 hover:text-white"}
//                     `}
//                   >
//                     {g === "men" ? "ЭРЭГТЭЙ" : "ЭМЭГТЭЙ"}
//                   </button>
//                 );
//               })}
//             </div>
//           </div>

//           {/* mobile: info btn under header (your original) */}
//           <div className="flex items-center gap-3 lg:hidden">
//             <button
//               onClick={() => setShowInfo(true)}
//               className="flex items-center justify-center gap-1 text-xs text-purple-400 font-bold"
//             >
//               <Info size={14} /> Тайлбар
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* CONTENT WRAP */}
//       <div className="px-4 pb-16 pt-4">
//         <div className="max-w-md lg:max-w-6xl mx-auto">
//           {/* LEAGUE SELECTOR */}

//           {/* LEAGUE SELECTOR */}
//           <div className="relative grid grid-cols-2 gap-3 mb-4">
//             {/* ҮНДЭСНИЙ ЛИГ */}
//             <div className="relative">
//               <button
//                 type="button"
//                 onClick={() => {
//                   setDomesticOpen((prev) => !prev);
//                   setInternationalOpen(false);
//                 }}
//                 className={`
//         w-full h-12 px-3 rounded-xl
//         border flex items-center justify-center gap-2
//         text-xs font-extrabold transition-all
//         ${
//           domesticSelected
//             ? "bg-white text-black border-white"
//             : "bg-black text-gray-300 border-white/10"
//         }
//       `}
//               >
//                 <span>🇲🇳</span>

//                 <span className="truncate">
//                   {domesticSelected ? selectedLeague?.name : "Үндэсний"}
//                 </span>

//                 <span className="ml-auto">{domesticOpen ? "⌃" : "⌄"}</span>
//               </button>

//               {domesticOpen && (
//                 <div
//                   className="
//           absolute top-[56px] left-0 z-50
//           w-[300px] max-w-[calc(100vw-32px)]
//           overflow-hidden rounded-xl
//           border border-purple-500/50
//           bg-[#08090d]
//           shadow-[0_20px_60px_rgba(0,0,0,0.7)]
//         "
//                 >
//                   {domesticLeagues.length === 0 ? (
//                     <div className="px-4 py-4 text-sm text-gray-400">
//                       Үндэсний лиг алга
//                     </div>
//                   ) : (
//                     domesticLeagues.map((league) => (
//                       <button
//                         key={league._id}
//                         type="button"
//                         onClick={() => {
//                           setSelectedLeagueId(league._id);
//                           setDomesticOpen(false);
//                         }}
//                         className="
//                 w-full flex items-center gap-3
//                 px-4 py-3 text-left text-sm
//                 border-b border-white/10
//                 last:border-b-0
//                 hover:bg-white/10 transition
//               "
//                       >
//                         {league.logo ? (
//                           <img
//                             src={league.logo}
//                             alt={league.name}
//                             className="w-6 h-6 object-contain shrink-0"
//                           />
//                         ) : (
//                           <span className="w-6 text-center">🏆</span>
//                         )}

//                         <span className="flex-1 truncate font-semibold text-white">
//                           {league.name}
//                         </span>

//                         <span className="text-gray-500">›</span>
//                       </button>
//                     ))
//                   )}
//                 </div>
//               )}
//             </div>

//             {/* ОЛОН УЛС */}
//             <div className="relative">
//               <button
//                 type="button"
//                 onClick={() => {
//                   setInternationalOpen((prev) => !prev);
//                   setDomesticOpen(false);
//                 }}
//                 className={`
//         w-full h-12 px-3 rounded-xl
//         border flex items-center justify-center gap-2
//         text-xs font-extrabold transition-all
//         ${
//           internationalSelected
//             ? "border-purple-500 text-purple-300 bg-purple-500/10"
//             : "border-white/10 text-gray-300 bg-black"
//         }
//       `}
//               >
//                 <span>🌐</span>

//                 <span className="truncate">
//                   {internationalSelected ? selectedLeague?.name : "Олон улс"}
//                 </span>

//                 <span className="ml-auto">{internationalOpen ? "⌃" : "⌄"}</span>
//               </button>

//               {internationalOpen && (
//                 <div
//                   className="
//           absolute top-[56px] right-0 z-50
//           w-[300px] max-w-[calc(100vw-32px)]
//           overflow-hidden rounded-xl
//           border border-purple-500/50
//           bg-[#08090d]
//           shadow-[0_20px_60px_rgba(0,0,0,0.7)]
//         "
//                 >
//                   {internationalLeagues.length === 0 ? (
//                     <div className="px-4 py-4 text-sm text-gray-400">
//                       Олон улсын лиг алга
//                     </div>
//                   ) : (
//                     internationalLeagues.map((league) => (
//                       <button
//                         key={league._id}
//                         type="button"
//                         onClick={() => {
//                           setSelectedLeagueId(league._id);
//                           setInternationalOpen(false);
//                         }}
//                         className="
//                 w-full flex items-center gap-3
//                 px-4 py-3 text-left text-sm
//                 border-b border-white/10
//                 last:border-b-0
//                 hover:bg-white/10 transition
//               "
//                       >
//                         {league.logo ? (
//                           <img
//                             src={league.logo}
//                             alt={league.name}
//                             className="w-6 h-6 object-contain shrink-0"
//                           />
//                         ) : (
//                           <span className="w-6 text-center">🌐</span>
//                         )}

//                         <span className="flex-1 truncate font-semibold text-white">
//                           {league.name}
//                         </span>

//                         <span className="text-gray-500">›</span>
//                       </button>
//                     ))
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Desktop layout: 2 columns */}
//           <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6">
//             {/* LEFT: TABLE */}

//             {/* LEFT: TABLE */}
//             <div className="overflow-hidden bg-[#17181e] lg:rounded-xl">
//               {/* HEADER ROW */}
//               <div
//                 className={`
//       grid ${COLS_MOBILE} lg:${COLS_DESKTOP}
//       items-center
//       bg-[#17181e]
//       px-3 lg:px-5 py-3
//       text-[11px] font-semibold text-[#858692]
//     `}
//               >
//                 <span className="text-center">#</span>
//                 <span>Баг</span>
//                 <span className="text-center">P</span>
//                 <span className="text-center">W</span>
//                 <span className="text-center">L</span>
//                 <span className="text-center">SET</span>
//                 <span className="text-center">PTS</span>
//               </div>

//               {loading ? (
//                 <div className="py-20">
//                   <VolleyballLoader />
//                 </div>
//               ) : filtered.length === 0 ? (
//                 <div className="p-6 text-center text-gray-400">
//                   Мэдээлэл алга
//                 </div>
//               ) : (
//                 <div>
//                   {filtered.map((t, i) => {
//                     const isTop = i < 3;

//                     return (
//                       <div
//                         key={t._id}
//                         className="
//               bg-[#17181e]
//               transition-colors duration-200
//               hover:bg-[#202128]
//             "
//                       >
//                         <div
//                           className={`
//                 grid ${COLS_MOBILE} lg:${COLS_DESKTOP}
//                 items-center
//                 px-3 lg:px-5
//                 py-3.5
//                 min-h-[54px]
//                 text-[12px] sm:text-sm
//               `}
//                         >
//                           {/* RANK */}
//                           <div className="flex justify-center">
//                             <span
//                               className={`
//                     flex h-7 w-7
//                     items-center justify-center
//                     rounded-full
//                     text-[12px] font-bold
//                     ${
//                       i === 0
//                         ? "bg-[#3a3020] text-[#d4b06c]"
//                         : i === 1
//                           ? "bg-[#303139] text-[#a6a8b4]"
//                           : i === 2
//                             ? "bg-[#392b24] text-[#cb9569]"
//                             : "bg-transparent text-[#9697a5]"
//                     }
//                   `}
//                             >
//                               {i + 1}
//                             </span>
//                           </div>

//                           {/* TEAM */}
//                           <div className="flex min-w-0 items-center gap-2.5">
//                             {t.logo && (
//                               <div
//                                 className="
//                       flex h-8 w-8
//                       shrink-0 items-center justify-center
//                       overflow-hidden rounded-full
//                       bg-[#252630]
//                     "
//                               >
//                                 <img
//                                   src={t.logo}
//                                   alt={t.teamName}
//                                   className="h-7 w-7 object-contain"
//                                 />
//                               </div>
//                             )}

//                             <div className="min-w-0">
//                               <div
//                                 className="
//                       line-clamp-2
//                       font-medium leading-tight
//                       text-[#e4e4ea]
//                     "
//                               >
//                                 {t.teamName}
//                               </div>

//                               <div className="hidden lg:block truncate text-xs text-[#858692]">
//                                 {t.teamCode ? t.teamCode : " "}
//                               </div>
//                             </div>
//                           </div>

//                           {/* PLAYED */}
//                           <span className="text-center font-medium tabular-nums text-[#a0a1ad]">
//                             {t.played}
//                           </span>

//                           {/* WON */}
//                           <span className="text-center font-bold tabular-nums text-[#32d583]">
//                             {t.won}
//                           </span>

//                           {/* LOST */}
//                           <span className="text-center font-bold tabular-nums text-[#ff5266]">
//                             {t.lost}
//                           </span>

//                           {/* SET */}
//                           <span className="text-center font-medium tabular-nums text-[#c9c9d2]">
//                             {t.setText || "-"}
//                           </span>

//                           {/* POINTS */}
//                           <span className="text-center font-bold tabular-nums text-[#e4e4ea]">
//                             {t.points}
//                           </span>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               )}
//             </div>

//             {/* RIGHT: DESKTOP SIDE PANEL */}
//             <aside className="hidden lg:block">
//               <div className="bg-[#1c2028] rounded-2xl border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.45)] overflow-hidden">
//                 <div className="px-5 py-4 border-b border-white/[0.06] bg-[#222832]">
//                   <div className="text-sm font-extrabold">Тайлбар</div>
//                   <div className="text-xs text-gray-400">Баганын утгууд</div>
//                 </div>

//                 <div className="p-5 space-y-3 text-sm">
//                   <div className="flex justify-between gap-3 text-gray-200">
//                     <span className="text-gray-400">P</span>
//                     <span>Тоглолт</span>
//                   </div>
//                   <div className="flex justify-between gap-3 text-gray-200">
//                     <span className="text-gray-400">W</span>
//                     <span>Хожил</span>
//                   </div>
//                   <div className="flex justify-between gap-3 text-gray-200">
//                     <span className="text-gray-400">L</span>
//                     <span>Хожигдол</span>
//                   </div>
//                   <div className="flex justify-between gap-3 text-gray-200">
//                     <span className="text-gray-400">SET</span>
//                     <span>Сетийн харьцаа</span>
//                   </div>
//                   <div className="flex justify-between gap-3 text-gray-200">
//                     <span className="text-gray-400">PTS</span>
//                     <span>Оноо</span>
//                   </div>

//                   <div className="h-px bg-white/10 my-2" />
//                 </div>
//               </div>
//             </aside>
//           </div>
//         </div>
//       </div>

//       {/* MOBILE INFO MODAL (unchanged) */}
//       {showInfo && (
//         <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur flex items-end justify-center pb-[60px]">
//           <div className="w-full max-w-md bg-[#020617] rounded-t-2xl p-5 border border-white/10">
//             <div className="text-lg font-extrabold mb-3">Тайлбар</div>

//             <div className="text-sm text-gray-300 space-y-1">
//               <div>P - Тоглолт</div>
//               <div>W - Хожил</div>
//               <div>L - Хожигдол</div>
//               <div>Set - Сетийн харьцаа</div>
//               <div>PTS - Оноо</div>
//             </div>

//             <button
//               onClick={() => setShowInfo(false)}
//               className="mt-4 text-sm text-purple-400 font-bold"
//             >
//               Хаах
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

"use client";

import { useEffect, useMemo, useState } from "react";
import { Info } from "lucide-react";
import VolleyballLoader from "@/src/components/PremiumVolleyballLoader";

type Gender = "men" | "women";

interface StandingLeague {
  _id: string;

  name: string;

  shortName?: string;

  logo?: string;

  type: "domestic" | "international";

  order: number;
}

interface Standing {
  _id: string;

  leagueId?: string;

  gender: Gender;

  teamName: string;
  teamCode: string;
  logo: string;

  played: number;
  won: number;
  lost: number;

  points: number;

  setText: string;
}

export default function StandingsPage() {
  const COLS_MOBILE = "grid-cols-[0.55fr_2.7fr_0.8fr_0.8fr_0.8fr_1.5fr_0.9fr]";
  const COLS_DESKTOP = "grid-cols-[0.5fr_3.2fr_0.8fr_0.8fr_0.8fr_1.4fr_0.9fr]";

  const [showInfo, setShowInfo] = useState(false);
  const [data, setData] = useState<Standing[]>([]);

  const [leagues, setLeagues] = useState<StandingLeague[]>([]);

  const [selectedLeagueId, setSelectedLeagueId] = useState("");

  const [internationalOpen, setInternationalOpen] = useState(false);
  const [domesticOpen, setDomesticOpen] = useState(false);

  const [tab, setTab] = useState<Gender>("men");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      try {
        const [standingsRes, leaguesRes] = await Promise.all([
          fetch("/api/standings", {
            cache: "no-store",
          }),

          fetch("/api/standing-leagues", {
            cache: "no-store",
          }),
        ]);

        const standingsData = await standingsRes.json();

        const leaguesData = await leaguesRes.json();

        const standingsList: Standing[] = Array.isArray(standingsData)
          ? standingsData
          : [];

        const leagueList: StandingLeague[] = Array.isArray(leaguesData)
          ? leaguesData
          : [];

        setData(standingsList);
        setLeagues(leagueList);

        // Default = Үндэсний төрөл
        const domestic =
          leagueList.find((league) => league.type === "domestic") ||
          leagueList[0];

        if (domestic) {
          setSelectedLeagueId(domestic._id);
        }
      } catch (err) {
        console.error("Standings load error:", err);

        setData([]);
        setLeagues([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const domesticLeagues = useMemo(
    () => leagues.filter((league) => league.type === "domestic"),
    [leagues],
  );

  const internationalLeagues = useMemo(
    () => leagues.filter((league) => league.type === "international"),
    [leagues],
  );

  const selectedLeague = useMemo(
    () => leagues.find((league) => league._id === selectedLeagueId),
    [leagues, selectedLeagueId],
  );

  const internationalSelected = selectedLeague?.type === "international";
  const domesticSelected = selectedLeague?.type === "domestic";

  const parseSet = (setText?: string) => {
    if (!setText) return { won: 0, lost: 0, diff: 0 };

    const [won, lost] = setText.split("-").map((x) => Number(x.trim()));

    return {
      won: won || 0,
      lost: lost || 0,
      diff: (won || 0) - (lost || 0),
    };
  };

  const filtered = useMemo(() => {
    const arr = data.filter(
      (t) => t.gender === tab && t.leagueId === selectedLeagueId,
    );

    const allZero = arr.length > 0 && arr.every((x) => (x.points ?? 0) === 0);
    if (allZero) return arr;

    return [...arr].sort((a, b) => {
      // 1. PTS
      if (b.points !== a.points) {
        return b.points - a.points;
      }

      // 2. W (их нь дээр)
      if (b.won !== a.won) {
        return b.won - a.won;
      }

      // 3. L (бага нь дээр)
      if (a.lost !== b.lost) {
        return a.lost - b.lost;
      }

      // 4. SET
      const setA = parseSet(a.setText);
      const setB = parseSet(b.setText);

      if (setB.diff !== setA.diff) {
        return setB.diff - setA.diff;
      }

      if (setB.won !== setA.won) {
        return setB.won - setA.won;
      }

      // 5. бүгд адил бол
      return a.played - b.played;
    });
  }, [data, tab, selectedLeagueId]);

  const leader = filtered[0];
  const avgPts =
    filtered.length > 0
      ? Math.round(
          (filtered.reduce((s, x) => s + (x.points || 0), 0) /
            filtered.length) *
            10,
        ) / 10
      : 0;

  return (
    <div className="min-h-screen bg-black text-white">
      {/* TOP */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur border-b border-white/10">
        <div className="max-w-md lg:max-w-6xl mx-auto px-4 py-4 space-y-3">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="text-xs text-gray-400 tracking-widest">
                STANDINGS
              </div>
              <div className="text-lg font-extrabold">Хүснэгт</div>
            </div>

            {/* Segmented toggle */}
            <div className="flex bg-black border border-white/10 rounded-full p-1 w-[220px] shrink-0">
              {(["men", "women"] as const).map((g) => {
                const active = tab === g;
                return (
                  <button
                    key={g}
                    onClick={() => setTab(g)}
                    className={`
                      flex-1 py-2 rounded-full text-xs font-extrabold transition-all
                      ${active ? "bg-white text-black" : "bg-transparent text-gray-400 hover:text-white"}
                    `}
                  >
                    {g === "men" ? "ЭРЭГТЭЙ" : "ЭМЭГТЭЙ"}
                  </button>
                );
              })}
            </div>
          </div>

          {/* mobile: info btn under header (your original) */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              onClick={() => setShowInfo(true)}
              className="flex items-center justify-center gap-1 text-xs text-purple-400 font-bold"
            >
              <Info size={14} /> Тайлбар
            </button>
          </div>
        </div>
      </div>

      {/* CONTENT WRAP */}
      <div className="px-4 pb-16 pt-4">
        <div className="max-w-md lg:max-w-6xl mx-auto">
          {/* LEAGUE SELECTOR */}

          {/* LEAGUE SELECTOR */}
          <div className="relative grid grid-cols-2 gap-3 mb-4">
            {/* ҮНДЭСНИЙ ЛИГ */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setDomesticOpen((prev) => !prev);
                  setInternationalOpen(false);
                }}
                className={`
        w-full h-12 px-3 rounded-xl
        border flex items-center justify-center gap-2
        text-xs font-extrabold transition-all
        ${
          domesticSelected
            ? "bg-white text-black border-white"
            : "bg-black text-gray-300 border-white/10"
        }
      `}
              >
                <span>🇲🇳</span>

                <span className="truncate">
                  {domesticSelected ? selectedLeague?.name : "Үндэсний"}
                </span>

                <span className="ml-auto">{domesticOpen ? "⌃" : "⌄"}</span>
              </button>

              {domesticOpen && (
                <div
                  className="
          absolute top-[56px] left-0 z-50
          w-[300px] max-w-[calc(100vw-32px)]
          overflow-hidden rounded-xl
          border border-purple-500/50
          bg-[#08090d]
          shadow-[0_20px_60px_rgba(0,0,0,0.7)]
        "
                >
                  {domesticLeagues.length === 0 ? (
                    <div className="px-4 py-4 text-sm text-gray-400">
                      Үндэсний лиг алга
                    </div>
                  ) : (
                    domesticLeagues.map((league) => (
                      <button
                        key={league._id}
                        type="button"
                        onClick={() => {
                          setSelectedLeagueId(league._id);
                          setDomesticOpen(false);
                        }}
                        className="
                w-full flex items-center gap-3
                px-4 py-3 text-left text-sm
                border-b border-white/10
                last:border-b-0
                hover:bg-white/10 transition
              "
                      >
                        {league.logo ? (
                          <img
                            src={league.logo}
                            alt={league.name}
                            className="w-6 h-6 object-contain shrink-0"
                          />
                        ) : (
                          <span className="w-6 text-center">🏆</span>
                        )}

                        <span className="flex-1 truncate font-semibold text-white">
                          {league.name}
                        </span>

                        <span className="text-gray-500">›</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* ОЛОН УЛС */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setInternationalOpen((prev) => !prev);
                  setDomesticOpen(false);
                }}
                className={`
        w-full h-12 px-3 rounded-xl
        border flex items-center justify-center gap-2
        text-xs font-extrabold transition-all
        ${
          internationalSelected
            ? "border-purple-500 text-purple-300 bg-purple-500/10"
            : "border-white/10 text-gray-300 bg-black"
        }
      `}
              >
                <span>🌐</span>

                <span className="truncate">
                  {internationalSelected ? selectedLeague?.name : "Олон улс"}
                </span>

                <span className="ml-auto">{internationalOpen ? "⌃" : "⌄"}</span>
              </button>

              {internationalOpen && (
                <div
                  className="
          absolute top-[56px] right-0 z-50
          w-[300px] max-w-[calc(100vw-32px)]
          overflow-hidden rounded-xl
          border border-purple-500/50
          bg-[#08090d]
          shadow-[0_20px_60px_rgba(0,0,0,0.7)]
        "
                >
                  {internationalLeagues.length === 0 ? (
                    <div className="px-4 py-4 text-sm text-gray-400">
                      Олон улсын лиг алга
                    </div>
                  ) : (
                    internationalLeagues.map((league) => (
                      <button
                        key={league._id}
                        type="button"
                        onClick={() => {
                          setSelectedLeagueId(league._id);
                          setInternationalOpen(false);
                        }}
                        className="
                w-full flex items-center gap-3
                px-4 py-3 text-left text-sm
                border-b border-white/10
                last:border-b-0
                hover:bg-white/10 transition
              "
                      >
                        {league.logo ? (
                          <img
                            src={league.logo}
                            alt={league.name}
                            className="w-6 h-6 object-contain shrink-0"
                          />
                        ) : (
                          <span className="w-6 text-center">🌐</span>
                        )}

                        <span className="flex-1 truncate font-semibold text-white">
                          {league.name}
                        </span>

                        <span className="text-gray-500">›</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Desktop layout: 2 columns */}
          <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6">
            {/* LEFT: TABLE */}

            {/* LEFT: TABLE */}
            <div className="overflow-hidden rounded-lg bg-[#1c2028] border border-white/[0.04]">
              {/* HEADER ROW */}
              <div
                className={`
      grid ${COLS_MOBILE} lg:${COLS_DESKTOP}
      items-center
      bg-[#1c2028]
      px-2 sm:px-3 lg:px-5 py-3.5
      text-[10px] sm:text-[11px] font-semibold text-[#858d9b] tracking-wide
    `}
              >
                <span className="text-center">#</span>
                <span>Баг</span>
                <span className="text-center">P</span>
                <span className="text-center">W</span>
                <span className="text-center">L</span>
                <span className="text-center">SET</span>
                <span className="text-center">PTS</span>
              </div>

              {loading ? (
                <div className="py-20">
                  <VolleyballLoader />
                </div>
              ) : filtered.length === 0 ? (
                <div className="p-6 text-center text-gray-400">
                  Мэдээлэл алга
                </div>
              ) : (
                <div>
                  {filtered.map((t, i) => {
                    const isTop = i < 3;

                    return (
                      <div
                        key={t._id}
                        className="
              bg-[#1c2028] border-t border-white/[0.055]
              transition-colors duration-200
              hover:bg-[#252b35]
            "
                      >
                        <div
                          className={`
                grid ${COLS_MOBILE} lg:${COLS_DESKTOP}
                items-center
                px-2 sm:px-3 lg:px-5
                py-3.5
                min-h-[62px]
                text-[12px] sm:text-sm
              `}
                        >
                          {/* RANK */}
                          <div className="flex justify-center">
                            <span
                              className={`
                    flex h-6 w-6
                    items-center justify-center
                    rounded-md
                    text-[11px] font-semibold
                    ${
                      i === 0
                        ? "bg-transparent text-[#c9d2df]"
                        : i === 1
                          ? "bg-transparent text-[#aeb8c7]"
                          : i === 2
                            ? "bg-transparent text-[#aeb8c7]"
                            : "bg-transparent text-[#8993a2]"
                    }
                  `}
                            >
                              {i + 1}
                            </span>
                          </div>

                          {/* TEAM */}
                          <div className="flex min-w-0 items-center gap-2">
                            {t.logo && (
                              <div
                                className="
                      flex h-9 w-9
                      shrink-0 items-center justify-center
                      overflow-hidden rounded-full
                      bg-[#2b323d] ring-1 ring-white/10
                    "
                              >
                                <img
                                  src={t.logo}
                                  alt={t.teamName}
                                  className="h-8 w-8 object-contain"
                                />
                              </div>
                            )}

                            <div className="min-w-0">
                              <div
                                className="
                      line-clamp-2
                      font-semibold leading-tight
                      text-[#eef1f5]
                    "
                              >
                                {t.teamName}
                              </div>

                              <div className="hidden lg:block truncate text-xs text-[#858692]">
                                {t.teamCode ? t.teamCode : " "}
                              </div>
                            </div>
                          </div>

                          {/* PLAYED */}
                          <span className="text-center font-medium tabular-nums text-[#b7c0cd]">
                            {t.played}
                          </span>

                          {/* WON */}
                          <span className="text-center font-semibold tabular-nums text-[#d5dce6]">
                            {t.won}
                          </span>

                          {/* LOST */}
                          <span className="text-center font-semibold tabular-nums text-[#aab4c2]">
                            {t.lost}
                          </span>

                          {/* SET */}
                          <span className="text-center font-medium tabular-nums text-[#b7c0cd]">
                            {t.setText || "-"}
                          </span>

                          {/* POINTS */}
                          <span className="text-center font-bold tabular-nums text-[#eef1f5]">
                            {t.points}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* RIGHT: DESKTOP SIDE PANEL */}
            <aside className="hidden lg:block">
              <div className="bg-[#020617] rounded-2xl border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.45)] overflow-hidden">
                <div className="px-5 py-4 border-b border-white/10 bg-[#030817]">
                  <div className="text-sm font-extrabold">Тайлбар</div>
                  <div className="text-xs text-gray-400">Баганын утгууд</div>
                </div>

                <div className="p-5 space-y-3 text-sm">
                  <div className="flex justify-between gap-3 text-gray-200">
                    <span className="text-gray-400">P</span>
                    <span>Тоглолт</span>
                  </div>
                  <div className="flex justify-between gap-3 text-gray-200">
                    <span className="text-gray-400">W</span>
                    <span>Хожил</span>
                  </div>
                  <div className="flex justify-between gap-3 text-gray-200">
                    <span className="text-gray-400">L</span>
                    <span>Хожигдол</span>
                  </div>
                  <div className="flex justify-between gap-3 text-gray-200">
                    <span className="text-gray-400">SET</span>
                    <span>Сетийн харьцаа</span>
                  </div>
                  <div className="flex justify-between gap-3 text-gray-200">
                    <span className="text-gray-400">PTS</span>
                    <span>Оноо</span>
                  </div>

                  <div className="h-px bg-white/10 my-2" />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* MOBILE INFO MODAL (unchanged) */}
      {showInfo && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur flex items-end justify-center pb-[60px]">
          <div className="w-full max-w-md bg-[#020617] rounded-t-2xl p-5 border border-white/10">
            <div className="text-lg font-extrabold mb-3">Тайлбар</div>

            <div className="text-sm text-gray-300 space-y-1">
              <div>P - Тоглолт</div>
              <div>W - Хожил</div>
              <div>L - Хожигдол</div>
              <div>Set - Сетийн харьцаа</div>
              <div>PTS - Оноо</div>
            </div>

            <button
              onClick={() => setShowInfo(false)}
              className="mt-4 text-sm text-purple-400 font-bold"
            >
              Хаах
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
