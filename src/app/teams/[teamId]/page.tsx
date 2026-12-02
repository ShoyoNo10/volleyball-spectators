  // "use client";

  // import { useEffect, useState } from "react";

  // import { useParams, useSearchParams } from "next/navigation";

  // import { Info } from "lucide-react";

  // /* ================= TYPES ================= */

  // interface Player {
  //   _id: string;

  //   number: number;

  //   name: string;

  //   position: string;
  //   imageUrl?: string;
  //   photoUrl?: string;
  //   avatarUrl?: string;
  //   image?: string;
  //   photo?: string;
  //   profileImage?: string;
  //   profileImageUrl?: string;

  //   isVisible?: boolean;
  // }

  // interface BestResult {
  //   title: string;

  //   year: number;
  // }

  // interface CompetitionBlock {
  //   _id: string;

  //   competitionName: string;

  //   appearances: number;

  //   firstYear: number;

  //   bestResults: BestResult[];
  // }

  // interface TeamSuccess {
  //   _id: string;

  //   teamId: string;

  //   competitions: CompetitionBlock[];
  // }

  // interface SetScore {
  //   teamA: number;

  //   teamB: number;
  // }

  // interface TeamSchedule {
  //   _id: string;

  //   teamId: string;

  //   teamA: string;

  //   teamB: string;

  //   logoA: string;

  //   logoB: string;

  //   gender: "men" | "women";

  //   week: string;

  //   matchDate: string;

  //   matchTime: string;

  //   finished: boolean;

  //   finalA: number;

  //   finalB: number;

  //   sets: SetScore[];
  // }

  // /* ================= PAGE ================= */

  // export default function TeamPage() {
  //   const [openLegend, setOpenLegend] = useState(false);

  //   const params = useParams();

  //   const sp = useSearchParams();

  //   const competitionFromQuery = sp.get("competition") || "vnl";

  //   const teamNameFromQuery = sp.get("name");

  //   const teamIdRaw = params?.teamId;

  //   const teamId =
  //     typeof teamIdRaw === "string"
  //       ? teamIdRaw
  //       : Array.isArray(teamIdRaw)
  //         ? teamIdRaw[0]
  //         : null;

  //   const [tab, setTab] = useState<"players" | "success" | "schedule">("players");

  //   const [players, setPlayers] = useState<Player[]>([]);
  //   const [teamLogo, setTeamLogo] = useState<string>("");

  //   useEffect(() => {
  //     if (!teamId) return;
  //     let active = true;
  //     fetch("/api/teams", { cache: "no-store" })
  //       .then((r) => r.json())
  //       .then((data: unknown) => {
  //         if (!active || !Array.isArray(data)) return;
  //         const team = data.find((t: { _id?: string }) => t._id === teamId) as
  //           | { flagUrl?: string }
  //           | undefined;
  //         if (team?.flagUrl) setTeamLogo(team.flagUrl);
  //       })
  //       .catch(() => {});
  //     return () => {
  //       active = false;
  //     };
  //   }, [teamId]);

  //   const [success, setSuccess] = useState<TeamSuccess | null>(null);

  //   const [schedule, setSchedule] = useState<TeamSchedule[]>([]);

  //   const [loadingPlayers, setLoadingPlayers] = useState<boolean>(false);

  //   const [loadingTab, setLoadingTab] = useState<boolean>(false);

  //   const tabs = [
  //     { key: "players", label: "Тоглогчид" },

  //     { key: "success", label: "Амжилт" },

  //     { key: "schedule", label: "Хуваарь" },
  //   ] as const;

  //   /* ================= LOAD PLAYERS ================= */

  //   useEffect(() => {
  //     if (!teamId) return;

  //     const loadPlayers = async (): Promise<void> => {
  //       setLoadingPlayers(true);

  //       try {
  //         const res = await fetch(`/api/players?teamId=${teamId}`, {
  //           cache: "no-store",
  //         });

  //         const data: unknown = await res.json();

  //         if (Array.isArray(data)) {
  //           setPlayers((data as Player[]).filter((p) => p.isVisible !== false));
  //         } else {
  //           setPlayers([]);
  //         }
  //       } catch {
  //         setPlayers([]);
  //       } finally {
  //         setLoadingPlayers(false);
  //       }
  //     };

  //     loadPlayers();
  //   }, [teamId]);

  //   /* ================= LOAD SUCCESS / SCHEDULE ================= */

  //   useEffect(() => {
  //     if (!teamId) return;

  //     const loadTabData = async (): Promise<void> => {
  //       setLoadingTab(true);

  //       try {
  //         if (tab === "success") {
  //           const res = await fetch(`/api/team-success?teamId=${teamId}`, {
  //             cache: "no-store",
  //           });

  //           const data: unknown = await res.json();

  //           if (data && typeof data === "object") {
  //             setSuccess(data as TeamSuccess);
  //           } else {
  //             setSuccess(null);
  //           }
  //         }

  //         if (tab === "schedule") {
  //           const res = await fetch(`/api/team-schedule?teamId=${teamId}`, {
  //             cache: "no-store",
  //           });

  //           const data: unknown = await res.json();

  //           if (Array.isArray(data)) {
  //             setSchedule(data as TeamSchedule[]);
  //           } else {
  //             setSchedule([]);
  //           }
  //         }
  //       } catch {
  //         if (tab === "success") setSuccess(null);

  //         if (tab === "schedule") setSchedule([]);
  //       } finally {
  //         setLoadingTab(false);
  //       }
  //     };

  //     loadTabData();
  //   }, [tab, teamId]);

  //   /* ================= GUARD ================= */

  //   if (!teamId) {
  //     return (
  //       <div className="min-h-screen bg-black flex items-center justify-center text-red-500">
  //         Invalid team ID
  //       </div>
  //     );
  //   }

  //   /* ================= RENDER ================= */

  //   return (
  //     <div className="min-h-screen bg-black px-4 py-6">
  //       <div className="max-w-3xl mx-auto">
  //         {/* HEADER — visual only */}
  //         <div className="relative -mx-4 -mt-6 mb-6 overflow-hidden bg-gradient-to-b from-[#352044] via-[#282035] to-[#101014] px-4 pt-8 pb-5">
  //           <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(151,91,204,0.19),transparent_65%)]" />
  //           <div className="relative flex justify-end">
  //             <button
  //               onClick={() => setOpenLegend(true)}
  //               className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/15"
  //             >
  //               <Info className="mr-1 inline-block h-4 w-4" /> Тайлбар
  //             </button>
  //           </div>
  //           <div className="relative mx-auto mt-3 flex h-36 w-36 items-center justify-center rounded-full border-[10px] border-[#14151c] bg-[#22232d] shadow-[0_15px_45px_rgba(0,0,0,0.4)] sm:h-40 sm:w-40">
  //             {teamLogo || sp.get("logo") ? (
  //               <img
  //                 src={teamLogo || sp.get("logo") || ""}
  //                 alt={teamNameFromQuery || "Team"}
  //                 className="h-[82%] w-[82%] object-contain"
  //               />
  //             ) : (
  //               <span className="px-2 text-center text-3xl font-black tracking-tight text-white">
  //                 {(teamNameFromQuery || "Team").slice(0, 3).toUpperCase()}
  //               </span>
  //             )}
  //           </div>
  //           <h1 className="relative mt-3 text-center text-xl font-bold text-white">
  //             {teamNameFromQuery || "Team"}
  //           </h1>
  //           {/* Keep exactly the same three tabs and their handlers */}

  //           {/* TABS */}
  //           <div className="relative mt-5 flex w-full items-stretch border-b border-white/15">
  //             {tabs.map((t) => (
  //               <button
  //                 key={t.key}
  //                 type="button"
  //                 onClick={() => setTab(t.key)}
  //                 className={`
  //         relative flex-1
  //         rounded-none
  //         bg-transparent
  //         px-2 py-3.5
  //         text-center text-[12px] sm:text-sm
  //         font-bold
  //         transition-colors duration-200
  //         ${
  //           tab === t.key ? "text-[#ff3b85]" : "text-white/50 hover:text-white/80"
  //         }
  //       `}
  //               >
  //                 {t.label}

  //                 {tab === t.key && (
  //                   <span
  //                     className="
  //             absolute bottom-0 left-0
  //             h-[3px] w-full
  //             bg-[#ff3b85]
  //           "
  //                   />
  //                 )}
  //               </button>
  //             ))}
  //           </div>
  //         </div>

  //         {/* ================= PLAYERS ================= */}

  //         {tab === "players" && (
  //           <>
  //             {loadingPlayers && (
  //               <div className="text-gray-500 text-center">
  //                 Loading players...
  //               </div>
  //             )}

  //             {!loadingPlayers && players.length === 0 && (
  //               <div className="text-gray-500 text-center">No players found</div>
  //             )}

  //             {players.length > 0 && (
  //               <div className="mb-15 space-y-2.5">
  //                 {players.map((p) => (
  //                   <div
  //                     key={p._id}
  //                     onClick={() => (window.location.href = `/players/${p._id}`)}
  //                     className="flex cursor-pointer items-center gap-3 rounded-[20px] border border-white/[0.08] bg-[#191a20] px-3 py-3 shadow-[0_3px_12px_rgba(0,0,0,0.25)] transition hover:border-purple-400/25 hover:bg-[#22232b] active:scale-[0.99]"
  //                   >
  //                     <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#292a35]">
  //                       {p.imageUrl ||
  //                       p.photoUrl ||
  //                       p.avatarUrl ||
  //                       p.image ||
  //                       p.photo ||
  //                       p.profileImage ||
  //                       p.profileImageUrl ? (
  //                         <img
  //                           src={
  //                             p.imageUrl ||
  //                             p.photoUrl ||
  //                             p.avatarUrl ||
  //                             p.image ||
  //                             p.photo ||
  //                             p.profileImage ||
  //                             p.profileImageUrl
  //                           }
  //                           alt={p.name}
  //                           className="h-full w-full object-cover"
  //                         />
  //                       ) : (
  //                         <span className="text-lg font-bold text-white/60">
  //                           {p.name?.charAt(0) || "?"}
  //                         </span>
  //                       )}
  //                     </div>
  //                     <div className="min-w-0 flex-1">
  //                       <div className="truncate text-[13px] font-semibold text-[#e9e9ee] sm:text-sm">
  //                         {p.name}
  //                       </div>
  //                       <div className="mt-0.5 truncate text-[11px] text-[#888995]">
  //                         {p.position}
  //                       </div>
  //                     </div>
  //                     <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#282934] text-xs font-bold text-[#a5a5b7]">
  //                       {p.number}
  //                     </div>
  //                   </div>
  //                 ))}
  //               </div>
  //             )}
  //           </>
  //         )}
  //         {/* ================= SUCCESS ================= */}

  //         {/* ================= SUCCESS ================= */}

  //         {/* ================= SUCCESS ================= */}

  //         {tab === "success" && (
  //           <div className="space-y-4 mb-15">
  //             {loadingTab && (
  //               <div className="text-center py-8 text-gray-500 text-sm">
  //                 Loading success...
  //               </div>
  //             )}

  //             {!loadingTab &&
  //               (!success ||
  //                 !Array.isArray(success.competitions) ||
  //                 success.competitions.length === 0) && (
  //                 <div className="text-center py-8 text-gray-400 text-sm">
  //                   No success data
  //                 </div>
  //               )}

  //             {success?.competitions.map((c) => (
  //               <div
  //                 key={c._id}
  //                 className="
  //           overflow-hidden
  //           rounded-[22px]
  //           border border-white/[0.08]
  //           bg-[#191a20]
  //           shadow-[0_8px_30px_rgba(0,0,0,0.25)]
  //         "
  //               >
  //                 {/* COMPETITION HEADER */}

  //                 <div
  //                   className="
  //             relative overflow-hidden
  //             bg-gradient-to-r
  //             from-[#352044]
  //             via-[#44265b]
  //             to-[#241d31]
  //             px-4 py-4
  //             border-b border-white/[0.08]
  //           "
  //                 >
  //                   <div
  //                     className="
  //               pointer-events-none
  //               absolute inset-0
  //               bg-[radial-gradient(ellipse_at_80%_50%,rgba(172,85,235,0.18),transparent_65%)]
  //             "
  //                   />

  //                   <div className="relative flex items-center gap-3">
  //                     <div
  //                       className="
  //                 flex h-11 w-11 shrink-0
  //                 items-center justify-center
  //                 rounded-2xl
  //                 border border-purple-400/20
  //                 bg-purple-400/10
  //                 text-xl
  //               "
  //                     >
  //                       🏆
  //                     </div>

  //                     <div className="min-w-0 flex-1">
  //                       <h3 className="text-[14px] font-bold text-white">
  //                         {c.competitionName}
  //                       </h3>

  //                       <p className="mt-1 text-[11px] text-white/45">
  //                         Тэмцээний амжилтууд
  //                       </p>
  //                     </div>
  //                   </div>
  //                 </div>

  //                 {/* RESULTS */}

  //                 <div className="p-3 space-y-2.5">
  //                   {Array.isArray(c.bestResults) && c.bestResults.length > 0 ? (
  //                     c.bestResults
  //                       .slice()
  //                       .sort((a, b) => b.year - a.year)
  //                       .map((r, idx) => (
  //                         <div
  //                           key={`${r.title}-${r.year}-${idx}`}
  //                           className="
  //                     flex items-center gap-3
  //                     rounded-[17px]
  //                     border border-white/[0.07]
  //                     bg-[#22232b]
  //                     px-3 py-3
  //                     transition-all duration-300
  //                     hover:bg-[#292a35]
  //                     hover:border-purple-400/20
  //                   "
  //                         >
  //                           {/* YEAR */}

  //                           <div
  //                             className="
  //                       flex h-11 min-w-[65px]
  //                       shrink-0 items-center justify-center
  //                       rounded-[13px]
  //                       bg-gradient-to-br
  //                       from-[#67338e]
  //                       to-[#39234f]
  //                       border border-purple-400/20
  //                       text-[13px]
  //                       font-extrabold text-white
  //                     "
  //                           >
  //                             {r.year}
  //                           </div>

  //                           {/* RESULT TITLE */}

  //                           <div className="min-w-0 flex-1">
  //                             <div
  //                               className="
  //                         text-[13px]
  //                         font-semibold
  //                         leading-relaxed
  //                         text-[#e9e9ee]
  //                       "
  //                             >
  //                               {r.title}
  //                             </div>
  //                           </div>

  //                           {/* DECORATION */}

  //                           <div
  //                             className="
  //                       flex h-8 w-8 shrink-0
  //                       items-center justify-center
  //                       rounded-full
  //                       bg-[#30303d]
  //                       text-purple-300/70
  //                     "
  //                           >
  //                             ★
  //                           </div>
  //                         </div>
  //                       ))
  //                   ) : (
  //                     <div className="py-5 text-center text-sm text-gray-500">
  //                       —
  //                     </div>
  //                   )}
  //                 </div>
  //               </div>
  //             ))}
  //           </div>
  //         )}

  //         {/* ================= SCHEDULE ================= */}

  //         {tab === "schedule" && (
  //           <div className="space-y-4 mb-15">
  //             {loadingTab && (
  //               <div className="text-gray-500 text-center">
  //                 Loading schedule...
  //               </div>
  //             )}

  //             {!loadingTab && schedule.length === 0 && (
  //               <div className="text-gray-400 text-center">No matches</div>
  //             )}

  // {schedule.map((m) => (
  //   <div
  //     key={m._id}
  //     className="
  //       block relative overflow-hidden
  //       bg-gradient-to-br from-[#25202f] via-[#1a1923] to-[#111116]
  //       text-white border border-purple-300/[0.12]
  //       rounded-[22px]
  //       shadow-[0_8px_30px_rgba(0,0,0,0.35)]
  //       hover:border-purple-400/30
  //       hover:shadow-[0_12px_35px_rgba(95,55,135,0.15)]
  //       hover:-translate-y-0.5
  //       transition-all duration-300
  //       active:scale-[0.995]
  //     "
  //   >
  //     <div className="p-4 sm:p-5">
  //       {/* TOP LINE */}
  //       <div className="flex items-center justify-between gap-3">
  //         {/* WEEK badge */}
  //         <span
  //           className="
  //             px-3 py-1
  //             text-[10px] font-extrabold tracking-wide
  //             rounded-full
  //             bg-purple-400/[0.12]
  //             text-purple-200
  //             border border-purple-300/[0.15]
  //           "
  //         >
  //           {m.week}
  //         </span>

  //         {/* DATE */}
  //         <span className="text-[11px] font-semibold tracking-wide text-[#aaa4b7]">
  //           {m.matchDate}
  //         </span>
  //       </div>

  //       {/* MAIN GRID */}
  //       <div className="mt-5 grid grid-cols-[1fr_auto] gap-3 items-start">
  //         {/* LEFT */}
  //         <div className="relative space-y-3.5 min-w-0 pr-14">
  //           {!m.finished && (
  //             <div className="absolute right-0 top-1/2 -translate-y-1/2 text-[23px] font-black tracking-tight text-purple-100">
  //               {m.matchTime}
  //             </div>
  //           )}

  //           {/* TEAM A */}
  //           <div className="flex items-center gap-3 min-w-0">
  //             {m.logoA && (
  //               <img
  //                 src={m.logoA}
  //                 className="w-9 h-7 rounded-lg border border-white/10 object-contain bg-white/[0.06] p-0.5"
  //               />
  //             )}

  //             <div className="text-[13px] font-bold text-[#f1eef5] truncate">
  //               {m.teamA}
  //             </div>
  //           </div>

  //           {/* TEAM B */}
  //           <div className="flex items-center gap-3 min-w-0">
  //             {m.logoB && (
  //               <img
  //                 src={m.logoB}
  //                 className="w-9 h-7 rounded-lg border border-white/10 object-contain bg-white/[0.06] p-0.5"
  //               />
  //             )}

  //             <div className="text-[13px] font-bold text-[#f1eef5] truncate">
  //               {m.teamB}
  //             </div>
  //           </div>
  //         </div>

  //         {/* RIGHT */}
  //         {m.finished ? (
  //           <div className="shrink-0 flex items-center gap-3">
  //             {/* SETS */}
  //             {m.sets?.length > 0 && (
  //               <div className="flex flex-col justify-between h-[60px]">
  //                 <div className="flex justify-end gap-2 text-[12px] font-semibold">
  //                   {m.sets.map((s, i) => {
  //                     const a = s.teamA;
  //                     const b = s.teamB;

  //                     return (
  //                       <span
  //                         key={i}
  //                         className={
  //                           a > b
  //                             ? "text-purple-200"
  //                             : "text-[#686474]"
  //                         }
  //                       >
  //                         {a}
  //                       </span>
  //                     );
  //                   })}
  //                 </div>

  //                 <div className="flex justify-end gap-2 text-[12px] font-semibold">
  //                   {m.sets.map((s, i) => {
  //                     const a = s.teamA;
  //                     const b = s.teamB;

  //                     return (
  //                       <span
  //                         key={i}
  //                         className={
  //                           b > a
  //                             ? "text-purple-200"
  //                             : "text-[#686474]"
  //                         }
  //                       >
  //                         {b}
  //                       </span>
  //                     );
  //                   })}
  //                 </div>
  //               </div>
  //             )}

  //             {/* BIG SCORE */}
  //             <div className="text-right flex flex-col justify-center h-[60px]">
  //               <div className="flex flex-col items-end gap-1">
  //                 <div className="text-[28px] leading-none font-black text-[#f4eaff]">
  //                   {m.finalA}
  //                 </div>

  //                 <div className="text-[28px] leading-none font-black text-[#81798e]">
  //                   {m.finalB}
  //                 </div>
  //               </div>
  //             </div>
  //           </div>
  //         ) : (
  //           <div />
  //         )}
  //       </div>
  //     </div>
  //   </div>
  // ))}

  //           </div>
  //         )}
  //       </div>

  //       {/* POSITION LEGEND POPUP */}

  //       {openLegend && (
  //         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
  //           {/* backdrop */}

  //           <div
  //             className="absolute inset-0 bg-black/70 backdrop-blur-sm"
  //             onClick={() => setOpenLegend(false)}
  //           />

  //           {/* modal */}

  //           <div className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-[#060913] shadow-[0_20px_60px_rgba(0,0,0,0.7)] overflow-hidden">
  //             {/* top */}

  //             <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
  //               <div className="text-sm font-extrabold text-white tracking-wider">
  //                 Байрлалын тайлбар
  //               </div>

  //               <button
  //                 onClick={() => setOpenLegend(false)}
  //                 className="px-2 py-1 rounded-lg text-xs font-bold text-gray-300 hover:text-white hover:bg-white/10 transition"
  //               >
  //                 ✕
  //               </button>
  //             </div>

  //             {/* body */}

  //             <div className="p-4 space-y-2">
  //               {[
  //                 { code: "S", text: "Холбогч" },

  //                 { code: "OH", text: "Жигүүрийн довтлогч" },

  //                 { code: "MB", text: "Голын хаагч" },

  //                 { code: "OP", text: "Эсрэг довтлогч" },

  //                 { code: "L", text: "Чөлөөт хамгаалагч" },
  //               ].map((x) => (
  //                 <div
  //                   key={x.code}
  //                   className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2"
  //                 >
  //                   <div className="font-extrabold text-white">{x.code}</div>

  //                   <div className="text-sm text-gray-300 text-right">
  //                     {x.text}
  //                   </div>
  //                 </div>
  //               ))}

  //               <div className="pt-2 text-[11px] text-gray-400">
  //                 * Тоглогчийн “Байрлал” дээрх товчлолын утга.
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //       )}
  //     </div>
  //   );
  // }

  "use client";

  import { useEffect, useState } from "react";

  import { useParams, useSearchParams } from "next/navigation";

  import { Info } from "lucide-react";

  /* ================= TYPES ================= */

  interface Player {
    _id: string;

    number: number;

    name: string;

    position: string;
    imageUrl?: string;
    photoUrl?: string;
    avatarUrl?: string;
    image?: string;
    photo?: string;
    profileImage?: string;
    profileImageUrl?: string;

    isVisible?: boolean;
  }

  interface BestResult {
    title: string;

    year: number;
  }

  interface CompetitionBlock {
    _id: string;

    competitionName: string;

    appearances: number;

    firstYear: number;

    bestResults: BestResult[];
  }

  interface TeamSuccess {
    _id: string;

    teamId: string;

    competitions: CompetitionBlock[];
  }

  interface SetScore {
    teamA: number;

    teamB: number;
  }

  interface TeamSchedule {
    _id: string;

    teamId: string;

    teamA: string;

    teamB: string;

    logoA: string;

    logoB: string;

    gender: "men" | "women";

    week: string;

    matchDate: string;

    matchTime: string;

    finished: boolean;

    finalA: number;

    finalB: number;

    sets: SetScore[];
  }

  /* ================= PAGE ================= */

  export default function TeamPage() {
    const [openLegend, setOpenLegend] = useState(false);

    const params = useParams();

    const sp = useSearchParams();

    const competitionFromQuery = sp.get("competition") || "vnl";

    const teamNameFromQuery = sp.get("name");

    const teamIdRaw = params?.teamId;

    const teamId =
      typeof teamIdRaw === "string"
        ? teamIdRaw
        : Array.isArray(teamIdRaw)
          ? teamIdRaw[0]
          : null;

    const [tab, setTab] = useState<"players" | "success" | "schedule">("players");

    const [players, setPlayers] = useState<Player[]>([]);
    const [teamLogo, setTeamLogo] = useState<string>("");

    useEffect(() => {
      if (!teamId) return;
      let active = true;
      fetch("/api/teams", { cache: "no-store" })
        .then((r) => r.json())
        .then((data: unknown) => {
          if (!active || !Array.isArray(data)) return;
          const team = data.find((t: { _id?: string }) => t._id === teamId) as
            | { flagUrl?: string }
            | undefined;
          if (team?.flagUrl) setTeamLogo(team.flagUrl);
        })
        .catch(() => {});
      return () => {
        active = false;
      };
    }, [teamId]);

    const [success, setSuccess] = useState<TeamSuccess | null>(null);

    const [schedule, setSchedule] = useState<TeamSchedule[]>([]);

    const [loadingPlayers, setLoadingPlayers] = useState<boolean>(false);

    const [loadingTab, setLoadingTab] = useState<boolean>(false);

    const tabs = [
      { key: "players", label: "Тоглогчид" },

      { key: "success", label: "Амжилт" },

      { key: "schedule", label: "Хуваарь" },
    ] as const;

    /* ================= LOAD PLAYERS ================= */

    useEffect(() => {
      if (!teamId) return;

      const loadPlayers = async (): Promise<void> => {
        setLoadingPlayers(true);

        try {
          const res = await fetch(`/api/players?teamId=${teamId}`, {
            cache: "no-store",
          });

          const data: unknown = await res.json();

          if (Array.isArray(data)) {
            setPlayers((data as Player[]).filter((p) => p.isVisible !== false));
          } else {
            setPlayers([]);
          }
        } catch {
          setPlayers([]);
        } finally {
          setLoadingPlayers(false);
        }
      };

      loadPlayers();
    }, [teamId]);

    /* ================= LOAD SUCCESS / SCHEDULE ================= */

    useEffect(() => {
      if (!teamId) return;

      const loadTabData = async (): Promise<void> => {
        setLoadingTab(true);

        try {
          if (tab === "success") {
            const res = await fetch(`/api/team-success?teamId=${teamId}`, {
              cache: "no-store",
            });

            const data: unknown = await res.json();

            if (data && typeof data === "object") {
              setSuccess(data as TeamSuccess);
            } else {
              setSuccess(null);
            }
          }

          if (tab === "schedule") {
  const res = await fetch(
    `/api/team-schedule?teamId=${teamId}&includeGames=true`,
    {
      cache: "no-store",
    },
  );

            const data: unknown = await res.json();

            if (Array.isArray(data)) {
              setSchedule(data as TeamSchedule[]);
            } else {
              setSchedule([]);
            }
          }
        } catch {
          if (tab === "success") setSuccess(null);

          if (tab === "schedule") setSchedule([]);
        } finally {
          setLoadingTab(false);
        }
      };

      loadTabData();
    }, [tab, teamId]);

    /* ================= GUARD ================= */

    if (!teamId) {
      return (
        <div className="min-h-screen bg-black flex items-center justify-center text-red-500">
          Invalid team ID
        </div>
      );
    }

    /* ================= RENDER ================= */

    return (
      <div className="min-h-screen bg-black px-4 py-6">
        <div className="max-w-3xl mx-auto">
          {/* HEADER — visual only */}
          <div className="relative -mx-4 -mt-6 mb-6 overflow-hidden bg-gradient-to-b from-[#352044] via-[#282035] to-[#101014] px-4 pt-8 pb-5">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(151,91,204,0.19),transparent_65%)]" />
            <div className="relative flex justify-end">
              <button
                onClick={() => setOpenLegend(true)}
                className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/15"
              >
                <Info className="mr-1 inline-block h-4 w-4" /> Тайлбар
              </button>
            </div>
            <div className="relative mx-auto mt-3 flex h-36 w-36 items-center justify-center rounded-full border-[10px] border-[#14151c] bg-[#22232d] shadow-[0_15px_45px_rgba(0,0,0,0.4)] sm:h-40 sm:w-40">
              {teamLogo || sp.get("logo") ? (
                <img
                  src={teamLogo || sp.get("logo") || ""}
                  alt={teamNameFromQuery || "Team"}
                  className="h-[82%] w-[82%] object-contain"
                />
              ) : (
                <span className="px-2 text-center text-3xl font-black tracking-tight text-white">
                  {(teamNameFromQuery || "Team").slice(0, 3).toUpperCase()}
                </span>
              )}
            </div>
            <h1 className="relative mt-3 text-center text-xl font-bold text-white">
              {teamNameFromQuery || "Team"}
            </h1>
            {/* Keep exactly the same three tabs and their handlers */}

            {/* TABS */}
            <div className="relative mt-5 flex w-full items-stretch border-b border-white/15">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`
          relative flex-1
          rounded-none
          bg-transparent
          px-2 py-3.5
          text-center text-[12px] sm:text-sm
          font-bold
          transition-colors duration-200
          ${
            tab === t.key ? "text-[#ff3b85]" : "text-white/50 hover:text-white/80"
          }
        `}
                >
                  {t.label}

                  {tab === t.key && (
                    <span
                      className="
              absolute bottom-0 left-0
              h-[3px] w-full
              bg-[#ff3b85]
            "
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* ================= PLAYERS ================= */}

          {tab === "players" && (
            <>
              {loadingPlayers && (
                <div className="text-gray-500 text-center">
                  Loading players...
                </div>
              )}

              {!loadingPlayers && players.length === 0 && (
                <div className="text-gray-500 text-center">No players found</div>
              )}

              {players.length > 0 && (
                <div className="mb-15 space-y-2.5">
                  {players.map((p) => (
                    <div
                      key={p._id}
                      onClick={() => (window.location.href = `/players/${p._id}`)}
                      className="flex cursor-pointer items-center gap-3 rounded-[20px] border border-white/[0.08] bg-[#191a20] px-3 py-3 shadow-[0_3px_12px_rgba(0,0,0,0.25)] transition hover:border-purple-400/25 hover:bg-[#22232b] active:scale-[0.99]"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#292a35]">
                        {p.imageUrl ||
                        p.photoUrl ||
                        p.avatarUrl ||
                        p.image ||
                        p.photo ||
                        p.profileImage ||
                        p.profileImageUrl ? (
                          <img
                            src={
                              p.imageUrl ||
                              p.photoUrl ||
                              p.avatarUrl ||
                              p.image ||
                              p.photo ||
                              p.profileImage ||
                              p.profileImageUrl
                            }
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-lg font-bold text-white/60">
                            {p.name?.charAt(0) || "?"}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-semibold text-[#e9e9ee] sm:text-sm">
                          {p.name}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[#888995]">
                          {p.position}
                        </div>
                      </div>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#282934] text-xs font-bold text-[#a5a5b7]">
                        {p.number}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
          {/* ================= SUCCESS ================= */}

          {/* ================= SUCCESS ================= */}

          {/* ================= SUCCESS ================= */}

          {tab === "success" && (
            <div className="space-y-4 mb-15">
              {loadingTab && (
                <div className="text-center py-8 text-gray-500 text-sm">
                  Loading success...
                </div>
              )}

              {!loadingTab &&
                (!success ||
                  !Array.isArray(success.competitions) ||
                  success.competitions.length === 0) && (
                  <div className="text-center py-8 text-gray-400 text-sm">
                    No success data
                  </div>
                )}

              {success?.competitions.map((c) => (
                <div
                  key={c._id}
                  className="
            overflow-hidden
            rounded-[22px]
            border border-white/[0.08]
            bg-[#191a20]
            shadow-[0_8px_30px_rgba(0,0,0,0.25)]
          "
                >
                  {/* COMPETITION HEADER */}

                  <div
                    className="
              relative overflow-hidden
              bg-gradient-to-r
              from-[#352044]
              via-[#44265b]
              to-[#241d31]
              px-4 py-4
              border-b border-white/[0.08]
            "
                  >
                    <div
                      className="
                pointer-events-none
                absolute inset-0
                bg-[radial-gradient(ellipse_at_80%_50%,rgba(172,85,235,0.18),transparent_65%)]
              "
                    />

                    <div className="relative flex items-center gap-3">
                      <div
                        className="
                  flex h-11 w-11 shrink-0
                  items-center justify-center
                  rounded-2xl
                  border border-purple-400/20
                  bg-purple-400/10
                  text-xl
                "
                      >
                        🏆
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-[14px] font-bold text-white">
                          {c.competitionName}
                        </h3>

                        <p className="mt-1 text-[11px] text-white/45">
                          Тэмцээний амжилтууд
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* RESULTS */}

                  <div className="p-3 space-y-2.5">
                    {Array.isArray(c.bestResults) && c.bestResults.length > 0 ? (
                      c.bestResults
                        .slice()
                        .sort((a, b) => b.year - a.year)
                        .map((r, idx) => (
                          <div
                            key={`${r.title}-${r.year}-${idx}`}
                            className="
                      flex items-center gap-3
                      rounded-[17px]
                      border border-white/[0.07]
                      bg-[#22232b]
                      px-3 py-3
                      transition-all duration-300
                      hover:bg-[#292a35]
                      hover:border-purple-400/20
                    "
                          >
                            {/* YEAR */}

                            <div
                              className="
                        flex h-11 min-w-[65px]
                        shrink-0 items-center justify-center
                        rounded-[13px]
                        bg-gradient-to-br
                        from-[#67338e]
                        to-[#39234f]
                        border border-purple-400/20
                        text-[13px]
                        font-extrabold text-white
                      "
                            >
                              {r.year}
                            </div>

                            {/* RESULT TITLE */}

                            <div className="min-w-0 flex-1">
                              <div
                                className="
                          text-[13px]
                          font-semibold
                          leading-relaxed
                          text-[#e9e9ee]
                        "
                              >
                                {r.title}
                              </div>
                            </div>

                            {/* DECORATION */}

                            <div
                              className="
                        flex h-8 w-8 shrink-0
                        items-center justify-center
                        rounded-full
                        bg-[#30303d]
                        text-purple-300/70
                      "
                            >
                              ★
                            </div>
                          </div>
                        ))
                    ) : (
                      <div className="py-5 text-center text-sm text-gray-500">
                        —
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ================= SCHEDULE ================= */}

          {tab === "schedule" && (
            <div className="space-y-4 mb-15">
              {loadingTab && (
                <div className="text-gray-500 text-center">
                  Loading schedule...
                </div>
              )}

              {!loadingTab && schedule.length === 0 && (
                <div className="text-gray-400 text-center">No matches</div>
              )}

              {schedule.map((m) => (
                <div
                  key={m._id}
                  className="
        block relative overflow-hidden
        bg-gradient-to-br from-[#25202f] via-[#1a1923] to-[#111116]
        text-white border border-purple-300/[0.12]
        rounded-[22px]
        shadow-[0_8px_30px_rgba(0,0,0,0.35)]
        hover:border-purple-400/30
        hover:shadow-[0_12px_35px_rgba(95,55,135,0.15)]
        hover:-translate-y-0.5
        transition-all duration-300
        active:scale-[0.995]
      "
                >
                  <div className="p-4 sm:p-5">
                    {/* TOP LINE */}
                    <div className="flex items-center justify-between gap-3">
                      {/* WEEK badge */}
                      <span
                        className="
              px-3 py-1
              text-[10px] font-extrabold tracking-wide
              rounded-full
              bg-purple-400/[0.12]
              text-purple-200
              border border-purple-300/[0.15]
            "
                      >
                        {m.week}
                      </span>

                      {/* DATE */}
      <span className="text-[11px] font-semibold tracking-wide text-[#aaa4b7]">
  {m.matchDate
    ? `${Number(m.matchDate.slice(5, 7))} сарын ${Number(m.matchDate.slice(8, 10))}`
    : ""}
</span>
                    </div>

                    {/* MAIN GRID */}
                    <div className="mt-5 grid grid-cols-[1fr_auto] gap-3 items-start">
                      {/* LEFT */}
                      <div className="relative space-y-3.5 min-w-0 pr-14">
                        {!m.finished && (
                          <div className="absolute right-0 top-1/2 -translate-y-1/2 text-[23px] font-black tracking-tight text-purple-100">
                            {m.matchTime}
                          </div>
                        )}

                        {/* TEAM A */}
                        <div className="flex items-center gap-3 min-w-0">
                          {m.logoA && (
                            <img
                              src={m.logoA}
                              className="w-9 h-7 rounded-lg border border-white/10 object-contain bg-white/[0.06] p-0.5"
                            />
                          )}

                          <div className="text-[13px] font-bold text-[#f1eef5] truncate">
                            {m.teamA}
                          </div>
                        </div>

                        {/* TEAM B */}
                        <div className="flex items-center gap-3 min-w-0">
                          {m.logoB && (
                            <img
                              src={m.logoB}
                              className="w-9 h-7 rounded-lg border border-white/10 object-contain bg-white/[0.06] p-0.5"
                            />
                          )}

                          <div className="text-[13px] font-bold text-[#f1eef5] truncate">
                            {m.teamB}
                          </div>
                        </div>
                      </div>

                      {/* RIGHT */}
                      {m.finished ? (
                        <div className="shrink-0 flex items-center gap-3">
                          {/* SETS */}
                          {m.sets?.length > 0 && (
                            <div className="flex flex-col justify-between h-[60px]">
                              <div className="flex justify-end gap-2 text-[12px] font-semibold">
                                {m.sets.map((s, i) => {
                                  const a = s.teamA;
                                  const b = s.teamB;

                                  return (
                                    <span
                                      key={i}
                                      className={
                                        a > b
                                          ? "text-purple-200"
                                          : "text-[#686474]"
                                      }
                                    >
                                      {a}
                                    </span>
                                  );
                                })}
                              </div>

                              <div className="flex justify-end gap-2 text-[12px] font-semibold">
                                {m.sets.map((s, i) => {
                                  const a = s.teamA;
                                  const b = s.teamB;

                                  return (
                                    <span
                                      key={i}
                                      className={
                                        b > a
                                          ? "text-purple-200"
                                          : "text-[#686474]"
                                      }
                                    >
                                      {b}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* BIG SCORE */}
{/* BIG SCORE */}
<div className="text-right flex flex-col justify-center h-[60px]">
  <div className="flex flex-col items-end gap-1">
    <div
      className={`text-[28px] leading-none font-black ${
        m.finalA > m.finalB
          ? "text-[#f4eaff]"
          : "text-[#81798e]"
      }`}
    >
      {m.finalA}
    </div>

    <div
      className={`text-[28px] leading-none font-black ${
        m.finalB > m.finalA
          ? "text-[#f4eaff]"
          : "text-[#81798e]"
      }`}
    >
      {m.finalB}
    </div>
  </div>
</div>
                        </div>
                      ) : (
                        <div />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* POSITION LEGEND POPUP */}

        {openLegend && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* backdrop */}

            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setOpenLegend(false)}
            />

            {/* modal */}

            <div className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-[#060913] shadow-[0_20px_60px_rgba(0,0,0,0.7)] overflow-hidden">
              {/* top */}

              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
                <div className="text-sm font-extrabold text-white tracking-wider">
                  Байрлалын тайлбар
                </div>

                <button
                  onClick={() => setOpenLegend(false)}
                  className="px-2 py-1 rounded-lg text-xs font-bold text-gray-300 hover:text-white hover:bg-white/10 transition"
                >
                  ✕
                </button>
              </div>

              {/* body */}

              <div className="p-4 space-y-2">
                {[
                  { code: "S", text: "Холбогч" },

                  { code: "OH", text: "Жигүүрийн довтлогч" },

                  { code: "MB", text: "Голын хаагч" },

                  { code: "OP", text: "Эсрэг довтлогч" },

                  { code: "L", text: "Чөлөөт хамгаалагч" },
                ].map((x) => (
                  <div
                    key={x.code}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                  >
                    <div className="font-extrabold text-white">{x.code}</div>

                    <div className="text-sm text-gray-300 text-right">
                      {x.text}
                    </div>
                  </div>
                ))}

                <div className="pt-2 text-[11px] text-gray-400">
                  * Тоглогчийн “Байрлал” дээрх товчлолын утга.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
