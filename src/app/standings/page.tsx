// "use client";

// import { useEffect, useMemo, useState } from "react";
// import {
//   Info,
//   Trophy,
//   Globe2,
//   ChevronDown,
//   Check,
//   ChevronRight,
// } from "lucide-react";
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
//   const COLS_MOBILE =
//     "grid-cols-[0.45fr_3.2fr_0.65fr_0.65fr_0.65fr_1.2fr_0.8fr]";

//   const COLS_DESKTOP =
//     "lg:grid-cols-[0.5fr_3.5fr_0.8fr_0.8fr_0.8fr_1.4fr_0.9fr]";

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

//     return [...arr].sort((a, b) => {
//       // 1. Хожил ихтэй баг дээр
//       if (b.won !== a.won) {
//         return b.won - a.won;
//       }

//       // 2. Хожил тэнцвэл оноо харна
//       if (b.points !== a.points) {
//         return b.points - a.points;
//       }

//       // 3. Оноо тэнцвэл хожигдол харна
//       if (a.lost !== b.lost) {
//         return a.lost - b.lost;
//       }

//       // 4. Бүгд тэнцвэл сет харна
//       const setA = parseSet(a.setText);
//       const setB = parseSet(b.setText);

//       // Сетийн зөрүү ихтэй баг дээр
//       if (setB.diff !== setA.diff) {
//         return setB.diff - setA.diff;
//       }

//       // Сетийн зөрүү тэнцвэл хожсон сет харна
//       if (setB.won !== setA.won) {
//         return setB.won - setA.won;
//       }

//       // Бүх үзүүлэлт тэнцвэл дараалал хэвээр
//       return 0;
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
//           <div className="relative z-20 mb-5 grid grid-cols-2 gap-2.5 sm:gap-3">
//             {(["domestic", "international"] as const).map((type) => {
//               const isDomestic = type === "domestic";

//               const active = isDomestic
//                 ? domesticSelected
//                 : internationalSelected;

//               const open = isDomestic ? domesticOpen : internationalOpen;

//               const items = isDomestic ? domesticLeagues : internationalLeagues;

//               const Icon = isDomestic ? Trophy : Globe2;

//               return (
//                 <div key={type} className="relative min-w-0">
//                   <button
//                     type="button"
//                     aria-expanded={open}
//                     onClick={() => {
//                       if (isDomestic) {
//                         setDomesticOpen((prev) => !prev);
//                         setInternationalOpen(false);
//                       } else {
//                         setInternationalOpen((prev) => !prev);
//                         setDomesticOpen(false);
//                       }
//                     }}
//                     className={`
//             group relative flex w-full min-w-0
//             items-center gap-2.5 overflow-hidden
//             rounded-[16px] border px-3 py-3
//             text-left
//             transition-all duration-300 ease-out
//             active:scale-[0.96]
//             ${
//               active
//                 ? `
//                   border-[#9673d3]/70
//                   bg-gradient-to-br
//                   from-[#38264f]
//                   via-[#261d38]
//                   to-[#18131f]
//                   shadow-[0_0_22px_rgba(133,85,210,0.22)]
//                 `
//                 : `
//                   border-white/10
//                   bg-[#131318]
//                   hover:border-purple-400/40
//                   hover:bg-[#1d1925]
//                 `
//             }
//           `}
//                   >
//                     {/* Moving light effect */}
//                     <span
//                       className="
//               pointer-events-none absolute inset-y-0
//               -left-full w-1/2 skew-x-[-25deg]
//               bg-gradient-to-r
//               from-transparent via-white/[0.09]
//               to-transparent
//               transition-all duration-700
//               group-hover:left-[150%]
//               motion-reduce:hidden
//             "
//                     />

//                     {/* Active glow */}
//                     {active && (
//                       <span
//                         className="
//                 pointer-events-none absolute
//                 -left-8 -top-10 h-24 w-24
//                 rounded-full bg-purple-500/20
//                 blur-2xl
//               "
//                       />
//                     )}

//                     {/* Icon */}
//                     <span
//                       className={`
//     relative min-w-0 flex-1
//     text-center text-[11px] sm:text-xs
//     font-bold leading-tight
//     whitespace-normal break-words
//     transition-colors duration-300
//     ${active ? "text-purple-100" : "text-gray-400 group-hover:text-white"}
//   `}
//                     >
//                       {active
//                         ? selectedLeague?.name
//                         : isDomestic
//                           ? "Үндэсний"
//                           : "Олон улс"}
//                     </span>

//                     {/* Animated arrow */}
//                     <ChevronDown
//                       size={15}
//                       className={`
//               relative shrink-0
//               transition-transform duration-300
//               ${open ? "rotate-180" : "rotate-0"}
//               ${active ? "text-purple-300" : "text-gray-500"}
//             `}
//                     />

//                     {/* Bottom highlight */}
//                     {active && (
//                       <span
//                         className="
//                 absolute bottom-0 left-[15%]
//                 h-px w-[70%]
//                 bg-gradient-to-r
//                 from-transparent
//                 via-purple-300/70
//                 to-transparent
//               "
//                       />
//                     )}
//                   </button>

//                   {/* Animated dropdown */}
//                   <div
//                     aria-hidden={!open}
//                     className={`
//             absolute top-[calc(100%+8px)] z-50
//             w-[300px] max-w-[calc(100vw-32px)]
//             origin-top
//             transition-all duration-300 ease-out
//             motion-reduce:transition-none
//             ${isDomestic ? "left-0" : "right-0"}
//             ${
//               open
//                 ? `
//                   visible translate-y-0
//                   scale-100 opacity-100
//                 `
//                 : `
//                   invisible -translate-y-2
//                   scale-95 opacity-0
//                   pointer-events-none
//                 `
//             }
//           `}
//                   >
//                     <div
//                       className="
//               max-h-[320px] overflow-y-auto
//               rounded-[18px]
//               border border-purple-400/20
//               bg-[#121018]/95
//               p-1.5 backdrop-blur-xl
//               shadow-[0_15px_50px_rgba(0,0,0,0.8)]
//             "
//                     >
//                       {/* Dropdown header */}
//                       <div
//                         className="
//                 px-3 py-2.5
//                 text-[9px] font-bold
//                 tracking-[0.16em]
//                 text-purple-300/60
//               "
//                       >
//                         {isDomestic
//                           ? "ҮНДЭСНИЙ ЛИГҮҮД"
//                           : "ОЛОН УЛСЫН ТЭМЦЭЭНҮҮД"}
//                       </div>

//                       {items.length === 0 ? (
//                         <div className="px-3 py-4 text-xs text-gray-500">
//                           {isDomestic
//                             ? "Үндэсний лиг алга"
//                             : "Олон улсын лиг алга"}
//                         </div>
//                       ) : (
//                         items.map((league) => {
//                           const isSelected = selectedLeagueId === league._id;

//                           return (
//                             <button
//                               key={league._id}
//                               type="button"
//                               onClick={() => {
//                                 setSelectedLeagueId(league._id);
//                                 setDomesticOpen(false);
//                                 setInternationalOpen(false);
//                               }}
//                               className={`
//                       group/item flex w-full
//                       items-center gap-3
//                       rounded-xl border px-3 py-3
//                       text-left
//                       transition-all duration-200
//                       active:scale-[0.98]
//                       ${
//                         isSelected
//                           ? `
//                             border-purple-400/20
//                             bg-purple-500/15
//                           `
//                           : `
//                             border-transparent
//                             hover:bg-white/[0.06]
//                           `
//                       }
//                     `}
//                             >
//                               {league.logo ? (
//                                 <img
//                                   src={league.logo}
//                                   alt={league.name}
//                                   className="
//                           h-7 w-7 shrink-0
//                           object-contain
//                         "
//                                 />
//                               ) : (
//                                 <Icon
//                                   size={17}
//                                   className="
//                           shrink-0 text-purple-300/60
//                         "
//                                 />
//                               )}

//                               <span
//                                 className={`
//                         min-w-0 flex-1 truncate
//                         text-xs font-semibold
//                         ${isSelected ? "text-purple-200" : "text-gray-300"}
//                       `}
//                               >
//                                 {league.name}
//                               </span>

//                               {isSelected ? (
//                                 <Check
//                                   size={16}
//                                   className="shrink-0 text-purple-300"
//                                 />
//                               ) : (
//                                 <ChevronRight
//                                   size={14}
//                                   className="
//                           shrink-0 text-gray-600
//                           transition-transform
//                           group-hover/item:translate-x-1
//                         "
//                                 />
//                               )}
//                             </button>
//                           );
//                         })
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>

//           {/* Desktop layout: 2 columns */}
//           <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6">
//             {/* LEFT: TABLE */}
//             {/* LEFT: TABLE */}
//             <div className="overflow-hidden rounded-[16px] border border-white/[0.07] bg-[#131315]">
//               {/* HEADER ROW */}
//               <div
//                 className={`
//       grid ${COLS_MOBILE} ${COLS_DESKTOP}
//       items-center
//       border-b border-white/[0.07]
//       bg-[#171719]
//       px-2.5 py-3 lg:px-5
//       text-[9px] sm:text-[10px]
//       font-bold tracking-wide
//       text-[#85858e]
//     `}
//               >
//                 <span className="text-center">#</span>
//                 <span className="pl-1">Баг</span>
//                 <span className="text-center">Т</span>
//                 <span className="text-center">Х</span>
//                 <span className="text-center">Х/дол</span>
//                 <span className="text-center">Сет</span>
//                 <span className="text-center">Оноо</span>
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
//                   {filtered.map((t, i) => (
//                     <div
//                       key={t._id}
//                       className={`
//             group grid
//             ${COLS_MOBILE} ${COLS_DESKTOP}
//             min-h-[49px] lg:min-h-[58px]
//             items-center
//             border-b border-white/[0.055]
//             last:border-b-0
//             bg-[#131315]
//             px-2.5 py-2 lg:px-5
//             text-[11px] sm:text-xs
//             transition-colors duration-200
//             hover:bg-[#1e1e22]
//           `}
//                     >
//                       {/* RANK */}
//                       <span
//                         className={`
//               text-center text-[11px]
//               font-extrabold tabular-nums
//               ${i === 0 ? "text-[#ef7770]" : "text-[#929299]"}
//             `}
//                       >
//                         {i + 1}
//                       </span>

//                       {/* TEAM */}
//                       <div className="flex min-w-0 items-center gap-2 pl-1">
//                         {t.logo && (
//                           <div
//                             className="
//                   flex h-8 w-8
//                   lg:h-9 lg:w-9
//                   shrink-0 items-center
//                   justify-center
//                   overflow-hidden rounded-full
//                   bg-white/[0.04]
//                   transition-transform duration-300
//                   group-hover:scale-110
//                 "
//                           >
//                             <img
//                               src={t.logo}
//                               alt={t.teamName}
//                               className="h-full w-full object-contain"
//                             />
//                           </div>
//                         )}

//                         <span
//                           title={t.teamName}
//                           className="
//                 min-w-0 truncate
//                 text-[11px] sm:text-xs lg:text-sm
//                 font-bold tracking-[-0.2px]
//                 text-[#e7e7eb]
//               "
//                         >
//                           {t.teamName}
//                         </span>
//                       </div>

//                       {/* PLAYED */}
//                       <span className="text-center font-semibold tabular-nums text-[#b7b7bf]">
//                         {t.played}
//                       </span>

//                       {/* WON */}
//                       <span className="text-center font-bold tabular-nums text-[#ededf0]">
//                         {t.won}
//                       </span>

//                       {/* LOST */}
//                       <span className="text-center font-semibold tabular-nums text-[#85858e]">
//                         {t.lost}
//                       </span>

//                       {/* SET */}
//                       <span className="text-center font-semibold tabular-nums text-[#b7b7bf]">
//                         {t.setText || "-"}
//                       </span>

//                       {/* POINTS */}
//                       <span className="text-center text-[12px] font-extrabold tabular-nums text-[#f0f0f3]">
//                         {t.points}
//                       </span>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>

//             {/* RIGHT: DESKTOP SIDE PANEL */}
//             <aside className="hidden lg:block">
//               <div className="bg-[#020617] rounded-2xl border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.45)] overflow-hidden">
//                 <div className="px-5 py-4 border-b border-white/10 bg-[#030817]">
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
import {
  Info,
  Trophy,
  Globe2,
  ChevronDown,
  Check,
  ChevronRight,
} from "lucide-react";
import VolleyballLoader from "@/src/components/PremiumVolleyballLoader";

type Gender = "men" | "women";

interface StandingLeague {
  groups?: string[];
  _id: string;

  name: string;

  shortName?: string;

  logo?: string;

  type: "domestic" | "international";

  order: number;
}

interface Standing {
  group?: string;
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
  const COLS_MOBILE =
    "grid-cols-[0.45fr_3.2fr_0.65fr_0.65fr_0.65fr_1.2fr_0.8fr]";

  const COLS_DESKTOP =
    "lg:grid-cols-[0.5fr_3.5fr_0.8fr_0.8fr_0.8fr_1.4fr_0.9fr]";

  const [showInfo, setShowInfo] = useState(false);
  const [data, setData] = useState<Standing[]>([]);

  const [leagues, setLeagues] = useState<StandingLeague[]>([]);

  const [selectedLeagueId, setSelectedLeagueId] = useState("");

  const [internationalOpen, setInternationalOpen] = useState(false);
  const [domesticOpen, setDomesticOpen] = useState(false);

  const [tab, setTab] = useState<Gender>("men");
  const [selectedGroup, setSelectedGroup] = useState("");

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

  const groups = useMemo(() => selectedLeague?.groups ?? [], [selectedLeague]);
  const activeGroup = groups.includes(selectedGroup) ? selectedGroup : groups[0] || "";
  useEffect(() => { setSelectedGroup(groups[0] || ""); }, [groups, tab, selectedLeagueId]);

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
    (t) => t.gender === tab && t.leagueId === selectedLeagueId && (!groups.length || (t.group || "") === activeGroup),
  );

  return [...arr].sort((a, b) => {
    // 1. Хожил ихтэй баг дээр
    if (b.won !== a.won) {
      return b.won - a.won;
    }

    // 2. Хожил тэнцвэл оноо харна
    if (b.points !== a.points) {
      return b.points - a.points;
    }

    // 3. Оноо тэнцвэл хожигдол харна
    if (a.lost !== b.lost) {
      return a.lost - b.lost;
    }

    // 4. Бүгд тэнцвэл сет харна
    const setA = parseSet(a.setText);
    const setB = parseSet(b.setText);

    // Сетийн зөрүү ихтэй баг дээр
    if (setB.diff !== setA.diff) {
      return setB.diff - setA.diff;
    }

    // Сетийн зөрүү тэнцвэл хожсон сет харна
    if (setB.won !== setA.won) {
      return setB.won - setA.won;
    }

    // Бүх үзүүлэлт тэнцвэл дараалал хэвээр
    return 0;
  });
}, [data, tab, selectedLeagueId, groups, activeGroup]);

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
          <div className="relative z-20 mb-5 grid grid-cols-2 gap-2.5 sm:gap-3">
            {(["domestic", "international"] as const).map((type) => {
              const isDomestic = type === "domestic";

              const active = isDomestic
                ? domesticSelected
                : internationalSelected;

              const open = isDomestic ? domesticOpen : internationalOpen;

              const items = isDomestic ? domesticLeagues : internationalLeagues;

              const Icon = isDomestic ? Trophy : Globe2;

              return (
                <div key={type} className="relative min-w-0">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => {
                      if (isDomestic) {
                        setDomesticOpen((prev) => !prev);
                        setInternationalOpen(false);
                      } else {
                        setInternationalOpen((prev) => !prev);
                        setDomesticOpen(false);
                      }
                    }}
                    className={`
            group relative flex w-full min-w-0
            items-center gap-2.5 overflow-hidden
            rounded-[16px] border px-3 py-3
            text-left
            transition-all duration-300 ease-out
            active:scale-[0.96]
            ${
              active
                ? `
                  border-[#9673d3]/70
                  bg-gradient-to-br
                  from-[#38264f]
                  via-[#261d38]
                  to-[#18131f]
                  shadow-[0_0_22px_rgba(133,85,210,0.22)]
                `
                : `
                  border-white/10
                  bg-[#131318]
                  hover:border-purple-400/40
                  hover:bg-[#1d1925]
                `
            }
          `}
                  >
                    {/* Moving light effect */}
                    <span
                      className="
              pointer-events-none absolute inset-y-0
              -left-full w-1/2 skew-x-[-25deg]
              bg-gradient-to-r
              from-transparent via-white/[0.09]
              to-transparent
              transition-all duration-700
              group-hover:left-[150%]
              motion-reduce:hidden
            "
                    />

                    {/* Active glow */}
                    {active && (
                      <span
                        className="
                pointer-events-none absolute
                -left-8 -top-10 h-24 w-24
                rounded-full bg-purple-500/20
                blur-2xl
              "
                      />
                    )}

                    {/* Icon */}
                    <span
                      className={`
    relative min-w-0 flex-1
    text-center text-[11px] sm:text-xs
    font-bold leading-tight
    whitespace-normal break-words
    transition-colors duration-300
    ${active ? "text-purple-100" : "text-gray-400 group-hover:text-white"}
  `}
                    >
                      {active
                        ? selectedLeague?.name
                        : isDomestic
                          ? "Үндэсний"
                          : "Олон улс"}
                    </span>

                    {/* Animated arrow */}
                    <ChevronDown
                      size={15}
                      className={`
              relative shrink-0
              transition-transform duration-300
              ${open ? "rotate-180" : "rotate-0"}
              ${active ? "text-purple-300" : "text-gray-500"}
            `}
                    />

                    {/* Bottom highlight */}
                    {active && (
                      <span
                        className="
                absolute bottom-0 left-[15%]
                h-px w-[70%]
                bg-gradient-to-r
                from-transparent
                via-purple-300/70
                to-transparent
              "
                      />
                    )}
                  </button>

                  {/* Animated dropdown */}
                  <div
                    aria-hidden={!open}
                    className={`
            absolute top-[calc(100%+8px)] z-50
            w-[300px] max-w-[calc(100vw-32px)]
            origin-top
            transition-all duration-300 ease-out
            motion-reduce:transition-none
            ${isDomestic ? "left-0" : "right-0"}
            ${
              open
                ? `
                  visible translate-y-0
                  scale-100 opacity-100
                `
                : `
                  invisible -translate-y-2
                  scale-95 opacity-0
                  pointer-events-none
                `
            }
          `}
                  >
                    <div
                      className="
              max-h-[320px] overflow-y-auto
              rounded-[18px]
              border border-purple-400/20
              bg-[#121018]/95
              p-1.5 backdrop-blur-xl
              shadow-[0_15px_50px_rgba(0,0,0,0.8)]
            "
                    >
                      {/* Dropdown header */}
                      <div
                        className="
                px-3 py-2.5
                text-[9px] font-bold
                tracking-[0.16em]
                text-purple-300/60
              "
                      >
                        {isDomestic
                          ? "ҮНДЭСНИЙ ЛИГҮҮД"
                          : "ОЛОН УЛСЫН ТЭМЦЭЭНҮҮД"}
                      </div>

                      {items.length === 0 ? (
                        <div className="px-3 py-4 text-xs text-gray-500">
                          {isDomestic
                            ? "Үндэсний лиг алга"
                            : "Олон улсын лиг алга"}
                        </div>
                      ) : (
                        items.map((league) => {
                          const isSelected = selectedLeagueId === league._id;

                          return (
                            <button
                              key={league._id}
                              type="button"
                              onClick={() => {
                                setSelectedLeagueId(league._id);
                                setDomesticOpen(false);
                                setInternationalOpen(false);
                              }}
                              className={`
                      group/item flex w-full
                      items-center gap-3
                      rounded-xl border px-3 py-3
                      text-left
                      transition-all duration-200
                      active:scale-[0.98]
                      ${
                        isSelected
                          ? `
                            border-purple-400/20
                            bg-purple-500/15
                          `
                          : `
                            border-transparent
                            hover:bg-white/[0.06]
                          `
                      }
                    `}
                            >
                              {league.logo ? (
                                <img
                                  src={league.logo}
                                  alt={league.name}
                                  className="
                          h-7 w-7 shrink-0
                          object-contain
                        "
                                />
                              ) : (
                                <Icon
                                  size={17}
                                  className="
                          shrink-0 text-purple-300/60
                        "
                                />
                              )}

                              <span
                                className={`
                        min-w-0 flex-1 truncate
                        text-xs font-semibold
                        ${isSelected ? "text-purple-200" : "text-gray-300"}
                      `}
                              >
                                {league.name}
                              </span>

                              {isSelected ? (
                                <Check
                                  size={16}
                                  className="shrink-0 text-purple-300"
                                />
                              ) : (
                                <ChevronRight
                                  size={14}
                                  className="
                          shrink-0 text-gray-600
                          transition-transform
                          group-hover/item:translate-x-1
                        "
                                />
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {groups.length > 0 && (
            <div className="mb-4 flex gap-2 overflow-x-auto">
              {groups.map(group => (
                <button key={group} type="button" onClick={() => setSelectedGroup(group)}
                  aria-pressed={activeGroup === group}
                  className={`flex-1 shrink-0 min-w-[80px] rounded-xl border px-4 py-2.5 text-[11px] font-extrabold transition-all ${activeGroup === group ? "border-[#9673d3]/60 bg-[#30223f] text-purple-200" : "border-white/10 bg-[#131318] text-gray-400 hover:text-white"}`}>
                  {group} ХЭСЭГ
                </button>
              ))}
            </div>
          )}
          {/* Desktop layout: 2 columns */}
          <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6">
            {/* LEFT: TABLE */}
{/* LEFT: TABLE */}
<div className="overflow-hidden rounded-[16px] border border-white/[0.07] bg-[#131315]">

  {/* HEADER ROW */}
  <div
    className={`
      grid ${COLS_MOBILE} ${COLS_DESKTOP}
      items-center
      border-b border-white/[0.07]
      bg-[#171719]
      px-2.5 py-3 lg:px-5
      text-[9px] sm:text-[10px]
      font-bold tracking-wide
      text-[#85858e]
    `}
  >
    <span className="text-center">#</span>
    <span className="pl-1">Баг</span>
    <span className="text-center">Т</span>
    <span className="text-center">Х</span>
    <span className="text-center">Х/дол</span>
    <span className="text-center">Сет</span>
    <span className="text-center">Оноо</span>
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
      {filtered.map((t, i) => (
        <div
          key={t._id}
          className={`
            group grid
            ${COLS_MOBILE} ${COLS_DESKTOP}
            min-h-[49px] lg:min-h-[58px]
            items-center
            border-b border-white/[0.055]
            last:border-b-0
            bg-[#131315]
            px-2.5 py-2 lg:px-5
            text-[11px] sm:text-xs
            transition-colors duration-200
            hover:bg-[#1e1e22]
          `}
        >
          {/* RANK */}
          <span
            className={`
              text-center text-[11px]
              font-extrabold tabular-nums
              ${
                i === 0
                  ? "text-[#ef7770]"
                  : "text-[#929299]"
              }
            `}
          >
            {i + 1}
          </span>

          {/* TEAM */}
          <div className="flex min-w-0 items-center gap-2 pl-1">
            {t.logo && (
              <div
                className="
                  flex h-8 w-8
                  lg:h-9 lg:w-9
                  shrink-0 items-center
                  justify-center
                  overflow-hidden rounded-full
                  bg-white/[0.04]
                  transition-transform duration-300
                  group-hover:scale-110
                "
              >
                <img
                  src={t.logo}
                  alt={t.teamName}
                  className="h-full w-full object-contain"
                />
              </div>
            )}

            <span
              title={t.teamName}
              className="
                min-w-0 truncate
                text-[11px] sm:text-xs lg:text-sm
                font-bold tracking-[-0.2px]
                text-[#e7e7eb]
              "
            >
              {t.teamName}
            </span>
          </div>

          {/* PLAYED */}
          <span className="text-center font-semibold tabular-nums text-[#b7b7bf]">
            {t.played}
          </span>

          {/* WON */}
          <span className="text-center font-bold tabular-nums text-[#ededf0]">
            {t.won}
          </span>

          {/* LOST */}
          <span className="text-center font-semibold tabular-nums text-[#85858e]">
            {t.lost}
          </span>

          {/* SET */}
          <span className="text-center font-semibold tabular-nums text-[#b7b7bf]">
            {t.setText || "-"}
          </span>

          {/* POINTS */}
          <span className="text-center text-[12px] font-extrabold tabular-nums text-[#f0f0f3]">
            {t.points}
          </span>
        </div>
      ))}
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
