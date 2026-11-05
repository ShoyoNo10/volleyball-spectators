// "use client";

// import { useEffect, useState } from "react";

// import { Trophy, Lock, Check, Crown } from "lucide-react";

// import { getDeviceId } from "@/src/lib/device";

// interface PredictionMatch {
//   _id: string;

//   teamA: string;
//   teamB: string;

//   logoA: string;
//   logoB: string;

//   competition: string;

//   date: string;
//   time: string;

//   predictionOpen: boolean;

//   finalScoreA: number | null;
//   finalScoreB: number | null;

//   finished: boolean;
//   settled: boolean;

//   hidden?: boolean;
// }

// interface MyPrediction {
//   _id: string;

//   matchId: string;

//   scoreA: number;
//   scoreB: number;

//   points: number;

//   isCorrect: boolean;
//   settled: boolean;
// }

// interface Leaderboard {
//   rank: number;

//   username: string;

//   points: number;

//   correct: number;

//   totalPredictions: number;
// }

// export default function PredictionPage() {
//   const [tab, setTab] = useState<"prediction" | "leaderboard">("prediction");

//   const [matches, setMatches] = useState<PredictionMatch[]>([]);

//   const [myPredictions, setMyPredictions] = useState<MyPrediction[]>([]);

//   const [leaderboard, setLeaderboard] = useState<Leaderboard[]>([]);

//   const [myRank, setMyRank] = useState<Leaderboard | null>(null);

//   const [scores, setScores] = useState<
//     Record<
//       string,
//       {
//         a: string;
//         b: string;
//       }
//     >
//   >({});

//   const [isLoggedIn, setIsLoggedIn] = useState(false);

//   const [isPro, setIsPro] = useState(false);

//   const [loading, setLoading] = useState(true);

//   const [proPopup, setProPopup] = useState(false);

//   const [message, setMessage] = useState("");

//   /* ================= LOAD ================= */

//   const load = async () => {
//     try {
//       const [matchRes, predictionRes, leaderboardRes] = await Promise.all([
//         fetch("/api/predictions", {
//           cache: "no-store",
//         }),

//         fetch("/api/predictions/me", {
//           cache: "no-store",
//         }),

//         fetch("/api/predictions/leaderboard", {
//           cache: "no-store",
//         }),
//       ]);

//       const matchData = await matchRes.json();

//       const predictionData = await predictionRes.json();

//       const leaderboardData = await leaderboardRes.json();

//       setMatches(Array.isArray(matchData) ? matchData : []);

//       setMyPredictions(Array.isArray(predictionData) ? predictionData : []);

//       // setLeaderboard(Array.isArray(leaderboardData) ? leaderboardData : []);
//       setLeaderboard(
//         Array.isArray(leaderboardData?.leaderboard)
//           ? leaderboardData.leaderboard
//           : [],
//       );

//       setMyRank(leaderboardData?.me || null);

//       /* PREVIOUS SCORES */

//       if (Array.isArray(predictionData)) {
//         const next: Record<
//           string,
//           {
//             a: string;
//             b: string;
//           }
//         > = {};

//         predictionData.forEach((p: MyPrediction) => {
//           next[String(p.matchId)] = {
//             a: String(p.scoreA),
//             b: String(p.scoreB),
//           };
//         });

//         setScores(next);
//       }
//     } catch (err) {
//       console.error("PREDICTION LOAD ERROR:", err);
//     }
//   };

//   /* ================= AUTH ================= */

//   useEffect(() => {
//     const init = async () => {
//       try {
//         const deviceId = getDeviceId();

//         const res = await fetch("/api/auth/me", {
//           headers: {
//             "x-device-id": deviceId,
//           },

//           cache: "no-store",
//         });

//         const data = await res.json();

//         if (data.forceLogout) {
//           window.location.href = "/login";

//           return;
//         }

//         setIsLoggedIn(Boolean(data.user));

//         setIsPro(Boolean(data.isPro));
//       } catch (err) {
//         console.error("AUTH ERROR:", err);
//       } finally {
//         await load();

//         setLoading(false);
//       }
//     };

//     init();
//   }, []);

//   /* ================= HELPERS ================= */

//   const getPrediction = (matchId: string) => {
//     return myPredictions.find((p) => String(p.matchId) === String(matchId));
//   };

//   const changeScore = (matchId: string, side: "a" | "b", value: string) => {
//     if (value !== "" && (Number(value) < 0 || Number(value) > 3)) {
//       return;
//     }

//     setScores((prev) => ({
//       ...prev,

//       [matchId]: {
//         a: prev[matchId]?.a || "",

//         b: prev[matchId]?.b || "",

//         [side]: value,
//       },
//     }));
//   };

//   /* ================= SUBMIT ================= */

//   const submit = async (match: PredictionMatch) => {
//     setMessage("");

//     if (!isLoggedIn) {
//       window.location.href = "/login";

//       return;
//     }

//     if (!isPro) {
//       setProPopup(true);

//       return;
//     }

//     if (!match.predictionOpen) {
//       setMessage("Таамаг хаагдсан байна.");

//       return;
//     }

//     if (match.finished || match.settled) {
//       setMessage("Энэ тоглолтын үр дүн батлагдсан байна.");

//       return;
//     }

//     const score = scores[match._id];

//     if (!score || score.a === "" || score.b === "") {
//       setMessage("2 багийн score оруулна уу.");

//       return;
//     }

//     const res = await fetch("/api/predictions/submit", {
//       method: "POST",

//       headers: {
//         "Content-Type": "application/json",
//       },

//       body: JSON.stringify({
//         matchId: match._id,

//         scoreA: Number(score.a),

//         scoreB: Number(score.b),
//       }),
//     });

//     const data = await res.json();

//     if (res.status === 401 || data.error === "LOGIN_REQUIRED") {
//       window.location.href = "/login";

//       return;
//     }

//     if (data.error === "PRO_REQUIRED") {
//       setProPopup(true);

//       return;
//     }

//     if (!res.ok) {
//       setMessage(data.message || "Таамаг хадгалж чадсангүй.");

//       return;
//     }

//     setMessage("Таамаг амжилттай хадгалагдлаа.");

//     await load();
//   };

//   return (
//     <div className="min-h-screen bg-[#020817] pb-24 text-white">
//       <div className="mx-auto w-full max-w-3xl px-4 py-7">
//         {/* ================= HEADER ================= */}

//         <div>
//           <div className="flex items-center gap-2 text-2xl font-black">
//             <Trophy className="text-yellow-400" />
//             VolleyLive Pick&apos;Em
//           </div>

//           <p className="mt-1 text-xs text-white/45">
//             Тоглолтын эцсийн score-ийг тааж оноо цуглуулаарай.
//           </p>
//         </div>

//         {/* ================= TABS ================= */}

//         <div className="mt-6 grid grid-cols-2 rounded-2xl border border-white/10 bg-white/[0.03] p-1">
//           <button
//             onClick={() => setTab("prediction")}
//             className={`rounded-xl py-3 text-sm font-black transition ${
//               tab === "prediction" ? "bg-blue-600 text-white" : "text-white/45"
//             }`}
//           >
//             Таамаг
//           </button>

//           <button
//             onClick={() => setTab("leaderboard")}
//             className={`rounded-xl py-3 text-sm font-black transition ${
//               tab === "leaderboard" ? "bg-blue-600 text-white" : "text-white/45"
//             }`}
//           >
//             Чансаа
//           </button>
//         </div>

//         {/* ================= MESSAGE ================= */}

//         {message && (
//           <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-center text-xs">
//             {message}
//           </div>
//         )}

//         {/* =====================================================
//             PREDICTION TAB
//         ===================================================== */}

//         {tab === "prediction" && (
//           <div className="mt-6 space-y-4">
//             {loading ? (
//               <div className="py-16 text-center text-white/40">
//                 Уншиж байна...
//               </div>
//             ) : matches.length === 0 ? (
//               <div className="rounded-3xl border border-white/10 bg-white/[0.03] py-16 text-center text-white/40">
//                 Одоогоор таамаглах тоглолт байхгүй.
//               </div>
//             ) : (
//               matches.map((match) => {
//                 const mine = getPrediction(match._id);

//                 const isResult = match.finished || match.settled;

//                 return (
//                   <div
//                     key={match._id}
//                     className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#09204a] to-[#051225]"
//                   >
//                     {/* ================= TOP ================= */}

//                     <div className="border-b border-white/10 px-5 py-4">
//                       <div className="text-xs font-bold text-cyan-300">
//                         {match.competition || "VolleyLive"}
//                       </div>

//                       <div className="mt-1 flex items-center justify-between gap-3 text-xs text-white/45">
//                         <span>{match.date}</span>

//                         <span>{match.time}</span>
//                       </div>
//                     </div>

//                     <div className="p-5">
//                       {/* ================= STATUS ================= */}

//                       <div className="mb-6 flex justify-center">
//                         {!isResult && match.predictionOpen ? (
//                           <div className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[10px] font-black text-emerald-300">
//                             ● ТААМАГ АВЧ БАЙНА
//                           </div>
//                         ) : isResult ? (
//                           <div className="rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-[10px] font-black text-blue-300">
//                             ✓ ҮР ДҮН БАТЛАГДСАН
//                           </div>
//                         ) : (
//                           <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[10px] font-black text-white/45">
//                             <Lock size={11} />
//                             ТААМАГ ХААГДСАН
//                           </div>
//                         )}
//                       </div>

//                       {/* ================= TEAMS + LOGOS ================= */}

//                       <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
//                         {/* TEAM A */}

//                         <div className="min-w-0 text-center">
//                           <div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-white/[0.06] p-2 sm:h-24 sm:w-24">
//                             {match.logoA ? (
//                               <img
//                                 src={match.logoA}
//                                 alt={match.teamA}
//                                 className="h-full w-full object-contain"
//                               />
//                             ) : (
//                               <div className="text-2xl font-black text-white/20">
//                                 {match.teamA.charAt(0)}
//                               </div>
//                             )}
//                           </div>

//                           <div className="mt-3 truncate text-sm font-black sm:text-lg">
//                             {match.teamA}
//                           </div>
//                         </div>

//                         {/* VS */}

//                         <div className="text-center">
//                           <div className="text-xs font-black text-white/25">
//                             VS
//                           </div>
//                         </div>

//                         {/* TEAM B */}

//                         <div className="min-w-0 text-center">
//                           <div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-white/[0.06] p-2 sm:h-24 sm:w-24">
//                             {match.logoB ? (
//                               <img
//                                 src={match.logoB}
//                                 alt={match.teamB}
//                                 className="h-full w-full object-contain"
//                               />
//                             ) : (
//                               <div className="text-2xl font-black text-white/20">
//                                 {match.teamB.charAt(0)}
//                               </div>
//                             )}
//                           </div>

//                           <div className="mt-3 truncate text-sm font-black sm:text-lg">
//                             {match.teamB}
//                           </div>
//                         </div>
//                       </div>

//                       {/* =================================================
//                             ACTIVE / CLOSED BUT NOT FINISHED
//                         ================================================= */}

//                       {!isResult && (
//                         <>
//                           {/* SCORE INPUT */}

//                           <div className="mt-7 flex items-center justify-center gap-4">
//                             <input
//                               type="number"
//                               min={0}
//                               max={3}
//                               disabled={!match.predictionOpen}
//                               value={scores[match._id]?.a || ""}
//                               onChange={(e) =>
//                                 changeScore(match._id, "a", e.target.value)
//                               }
//                               className="h-16 w-16 rounded-2xl border border-white/10 bg-black/25 text-center text-3xl font-black outline-none transition focus:border-blue-400 disabled:opacity-40"
//                             />

//                             <span className="text-2xl font-black text-white/30">
//                               -
//                             </span>

//                             <input
//                               type="number"
//                               min={0}
//                               max={3}
//                               disabled={!match.predictionOpen}
//                               value={scores[match._id]?.b || ""}
//                               onChange={(e) =>
//                                 changeScore(match._id, "b", e.target.value)
//                               }
//                               className="h-16 w-16 rounded-2xl border border-white/10 bg-black/25 text-center text-3xl font-black outline-none transition focus:border-blue-400 disabled:opacity-40"
//                             />
//                           </div>

//                           {/* SAVED PREDICTION */}

//                           {mine && (
//                             <div className="mt-4 flex items-center justify-center gap-1 text-xs text-emerald-300">
//                               <Check size={14} />
//                               Таны таамаг: {mine.scoreA} - {mine.scoreB}
//                             </div>
//                           )}

//                           {/* SUBMIT */}

//                           <button
//                             disabled={!match.predictionOpen}
//                             onClick={() => submit(match)}
//                             className="mt-6 w-full rounded-2xl bg-blue-600 py-3.5 text-sm font-black transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/30"
//                           >
//                             {!match.predictionOpen
//                               ? "ТААМАГ ХААГДСАН"
//                               : mine
//                                 ? "ТААМАГ ШИНЭЧЛЭХ"
//                                 : "ТААМАГ ХАДГАЛАХ"}
//                           </button>
//                         </>
//                       )}

//                       {/* =================================================
//                             FINISHED RESULT
//                         ================================================= */}

//                       {isResult && (
//                         <div className="mt-7">
//                           {/* FINAL RESULT */}

//                           <div className="text-center">
//                             <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
//                               ЭЦСИЙН ҮР ДҮН
//                             </div>

//                             <div className="mt-4 flex items-center justify-center gap-5 sm:gap-8">
//                               {/* A */}

//                               <div className="min-w-[90px] text-center">
//                                 <div className="truncate text-xs font-bold text-white/50">
//                                   {match.teamA}
//                                 </div>

//                                 <div className="mt-1 text-4xl font-black sm:text-5xl">
//                                   {match.finalScoreA}
//                                 </div>
//                               </div>

//                               <div className="text-2xl font-black text-white/20">
//                                 -
//                               </div>

//                               {/* B */}

//                               <div className="min-w-[90px] text-center">
//                                 <div className="truncate text-xs font-bold text-white/50">
//                                   {match.teamB}
//                                 </div>

//                                 <div className="mt-1 text-4xl font-black sm:text-5xl">
//                                   {match.finalScoreB}
//                                 </div>
//                               </div>
//                             </div>
//                           </div>

//                           {/* MY RESULT */}

//                           {mine ? (
//                             <div
//                               className={`mt-6 rounded-2xl border px-4 py-4 text-center ${
//                                 mine.isCorrect
//                                   ? "border-emerald-400/30 bg-emerald-500/10"
//                                   : "border-red-400/20 bg-red-500/10"
//                               }`}
//                             >
//                               <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
//                                 ТАНЫ ТААМАГ
//                               </div>

//                               <div className="mt-1 text-3xl font-black">
//                                 {mine.scoreA} - {mine.scoreB}
//                               </div>

//                               <div
//                                 className={`mt-3 text-sm font-black ${
//                                   mine.isCorrect
//                                     ? "text-emerald-300"
//                                     : "text-red-300"
//                                 }`}
//                               >
//                                 {mine.isCorrect
//                                   ? `✓ Таамаг зөв  +${mine.points} ОНОО`
//                                   : "✕ Таамаг буруу  +0 ОНОО"}
//                               </div>
//                             </div>
//                           ) : (
//                             <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] py-4 text-center text-xs text-white/35">
//                               Та энэ тоглолтод таамаг өгөөгүй
//                             </div>
//                           )}
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 );
//               })
//             )}
//           </div>
//         )}

//         {/* =====================================================
//             LEADERBOARD
//         ===================================================== */}

//         {tab === "leaderboard" && (
//           <div className="mt-6">
//             <div className="rounded-3xl border border-blue-400/20 bg-gradient-to-b from-[#0b3474] to-[#041328] p-5">
//               {/* TITLE */}

//               <div className="text-center">
//                 <Crown className="mx-auto h-8 w-8 text-yellow-400" />

//                 <div className="mt-2 text-xl font-black">TOP 10</div>

//                 <div className="text-xs text-white/40">
//                   VolleyLive Pick&apos;Em чансаа
//                 </div>
//               </div>

//               {/* LIST */}

//               <div className="mt-7 space-y-2">
//                 {leaderboard.map((user) => (
//                   <div
//                     key={`${user.rank}-${user.username}`}
//                     className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
//                       user.rank === 1
//                         ? "border-yellow-400/30 bg-yellow-400/10"
//                         : user.rank === 2
//                           ? "border-slate-300/20 bg-white/[0.05]"
//                           : user.rank === 3
//                             ? "border-orange-400/20 bg-orange-400/[0.05]"
//                             : "border-white/5 bg-white/[0.03]"
//                     }`}
//                   >
//                     {/* RANK */}

//                     <div
//                       className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black ${
//                         user.rank === 1
//                           ? "bg-yellow-400 text-black"
//                           : "bg-white/10 text-white"
//                       }`}
//                     >
//                       {user.rank}
//                     </div>

//                     {/* USER */}

//                     <div className="min-w-0 flex-1">
//                       <div className="truncate font-black">{user.username}</div>

//                       <div className="text-[10px] text-white/35">
//                         {user.correct} зөв / {user.totalPredictions} таамаг
//                       </div>
//                     </div>

//                     {/* POINT */}

//                     <div className="text-right">
//                       <div className="text-lg font-black text-yellow-400">
//                         {user.points}
//                       </div>

//                       <div className="text-[9px] text-white/35">ОНОО</div>
//                     </div>
//                   </div>
//                 ))}

//                 {/* ================= MY RANK ================= */}

// {myRank && (
//   <div className="mt-6 border-t border-white/10 pt-5">
//     <div className="mb-2 text-xs font-black uppercase tracking-wider text-white/40">
//       ТАНЫ ЧАНСАА
//     </div>

//     <div className="flex items-center gap-3 rounded-2xl border border-blue-400/30 bg-blue-500/10 px-4 py-4">
//       {/* RANK */}

//       <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white">
//         {myRank.rank}
//       </div>

//       {/* USER */}

//       <div className="min-w-0 flex-1">
//         <div className="truncate font-black text-white">
//           {myRank.username}
//         </div>

//         <div className="mt-0.5 text-[10px] text-white/45">
//           {myRank.correct} зөв /{" "}
//           {myRank.totalPredictions} таамаг
//         </div>
//       </div>

//       {/* POINT */}

//       <div className="text-right">
//         <div className="text-xl font-black text-yellow-400">
//           {myRank.points}
//         </div>

//         <div className="text-[9px] font-bold text-white/35">
//           ОНОО
//         </div>
//       </div>
//     </div>
//   </div>
// )}

//                 {leaderboard.length === 0 && (
//                   <div className="py-12 text-center text-sm text-white/35">
//                     Одоогоор чансаа байхгүй.
//                   </div>
//                 )}

                
//               </div>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* =====================================================
//           PRO POPUP
//       ===================================================== */}

//       {proPopup && (
//         <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
//           <div className="w-full max-w-[330px] rounded-[28px] border border-violet-400/20 bg-[#080b16] p-6 text-center shadow-[0_0_50px_rgba(124,58,237,0.25)]">
//             <div className="text-xl font-black">Pro эрх шаардлагатай</div>

//             <div className="mt-2 text-sm text-white/45">
//               Таамаг өгөхийн тулд Pro эрхтэй байна.
//             </div>

//             <button
//               onClick={() => (window.location.href = "/packages")}
//               className="mt-5 w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3 font-black"
//             >
//               Pro авах
//             </button>

//             <button
//               onClick={() => setProPopup(false)}
//               className="mt-3 text-xs text-white/40"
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

import { useEffect, useState } from "react";
import {
  Trophy,
  Lock,
  Check,
  Crown,
  ChevronDown,
} from "lucide-react";
import { getDeviceId } from "@/src/lib/device";

interface PredictionMatch {
  _id: string;
  teamA: string;
  teamB: string;
  logoA: string;
  logoB: string;
  competition: string;
  date: string;
  time: string;
  predictionOpen: boolean;
  finalScoreA: number | null;
  finalScoreB: number | null;
  finished: boolean;
  settled: boolean;
  hidden?: boolean;
}

interface MyPrediction {
  _id: string;
  matchId: string;
  scoreA: number;
  scoreB: number;
  points: number;
  isCorrect: boolean;
  settled: boolean;
}

interface Leaderboard {
  rank: number;
  username: string;
  points: number;
  correct: number;
  totalPredictions: number;
}

interface ArchivedSeason {
  _id: string;
  name: string;
  slug: string;
  winners: Leaderboard[];
}

type Tab = "prediction" | "leaderboard" | "archive";

export default function PredictionPage() {
  const [tab, setTab] = useState<Tab>("prediction");
  const [matches, setMatches] = useState<PredictionMatch[]>([]);
  const [myPredictions, setMyPredictions] = useState<MyPrediction[]>([]);
  const [leaderboard, setLeaderboard] = useState<Leaderboard[]>([]);
  const [myRank, setMyRank] = useState<Leaderboard | null>(null);

  const [archivedSeasons, setArchivedSeasons] =
    useState<ArchivedSeason[]>([]);
  const [selectedSeasonId, setSelectedSeasonId] = useState("");
  const [archiveOpen, setArchiveOpen] = useState(false);

  const [scores, setScores] = useState<
    Record<string, { a: string; b: string }>
  >({});

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(true);
  const [proPopup, setProPopup] = useState(false);
  const [message, setMessage] = useState("");

  /* ================= LOAD ================= */

  const load = async () => {
    try {
      const [
        matchRes,
        predictionRes,
        leaderboardRes,
        seasonRes,
      ] = await Promise.all([
        fetch("/api/predictions", { cache: "no-store" }),
        fetch("/api/predictions/me", { cache: "no-store" }),
        fetch("/api/predictions/leaderboard", {
          cache: "no-store",
        }),
        fetch("/api/predictions/seasons", {
          cache: "no-store",
        }),
      ]);

      const matchData = await matchRes.json();
      const predictionData = await predictionRes.json();
      const leaderboardData = await leaderboardRes.json();

      setMatches(Array.isArray(matchData) ? matchData : []);

      setMyPredictions(
        Array.isArray(predictionData) ? predictionData : [],
      );

      setLeaderboard(
        Array.isArray(leaderboardData?.leaderboard)
          ? leaderboardData.leaderboard
          : [],
      );

      setMyRank(leaderboardData?.me || null);

      if (seasonRes.ok) {
        const seasonData = await seasonRes.json();

        const archived: ArchivedSeason[] =
          Array.isArray(seasonData) ? seasonData : [];

        setArchivedSeasons(archived);

        setSelectedSeasonId((current) =>
          archived.some((s) => s._id === current)
            ? current
            : archived[0]?._id || "",
        );
      }

      if (Array.isArray(predictionData)) {
        const next: Record<
          string,
          { a: string; b: string }
        > = {};

        predictionData.forEach((p: MyPrediction) => {
          next[String(p.matchId)] = {
            a: String(p.scoreA),
            b: String(p.scoreB),
          };
        });

        setScores(next);
      }
    } catch (err) {
      console.error("PREDICTION LOAD ERROR:", err);
    }
  };

  /* ================= AUTH ================= */

  useEffect(() => {
    const init = async () => {
      try {
        const deviceId = getDeviceId();

        const res = await fetch("/api/auth/me", {
          headers: {
            "x-device-id": deviceId,
          },
          cache: "no-store",
        });

        const data = await res.json();

        if (data.forceLogout) {
          window.location.href = "/login";
          return;
        }

        setIsLoggedIn(Boolean(data.user));
        setIsPro(Boolean(data.isPro));
      } catch (err) {
        console.error("AUTH ERROR:", err);
      } finally {
        await load();
        setLoading(false);
      }
    };

    init();
  }, []);

  /* ================= HELPERS ================= */

  const selectedSeason = archivedSeasons.find(
    (season) => season._id === selectedSeasonId,
  );

  const getPrediction = (matchId: string) =>
    myPredictions.find(
      (p) => String(p.matchId) === String(matchId),
    );

  const changeScore = (
    matchId: string,
    side: "a" | "b",
    value: string,
  ) => {
    if (
      value !== "" &&
      (Number(value) < 0 || Number(value) > 3)
    ) {
      return;
    }

    setScores((prev) => ({
      ...prev,
      [matchId]: {
        a: prev[matchId]?.a || "",
        b: prev[matchId]?.b || "",
        [side]: value,
      },
    }));
  };

  /* ================= SUBMIT ================= */

  const submit = async (match: PredictionMatch) => {
    setMessage("");

    if (!isLoggedIn) {
      window.location.href = "/login";
      return;
    }

    if (!isPro) {
      setProPopup(true);
      return;
    }

    if (!match.predictionOpen) {
      setMessage("Таамаг хаагдсан байна.");
      return;
    }

    if (match.finished || match.settled) {
      setMessage("Энэ тоглолтын үр дүн батлагдсан байна.");
      return;
    }

    const score = scores[match._id];

    if (!score || score.a === "" || score.b === "") {
      setMessage("2 багийн score оруулна уу.");
      return;
    }

    try {
      const res = await fetch("/api/predictions/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          matchId: match._id,
          scoreA: Number(score.a),
          scoreB: Number(score.b),
        }),
      });

      const data = await res.json();

      if (
        res.status === 401 ||
        data.error === "LOGIN_REQUIRED"
      ) {
        window.location.href = "/login";
        return;
      }

      if (data.error === "PRO_REQUIRED") {
        setProPopup(true);
        return;
      }

      if (!res.ok) {
        setMessage(
          data.message || "Таамаг хадгалж чадсангүй.",
        );
        return;
      }

      setMessage("Таамаг амжилттай хадгалагдлаа.");
      await load();
    } catch (err) {
      console.error("SUBMIT ERROR:", err);
      setMessage("Сүлжээний алдаа гарлаа.");
    }
  };

  /* ================= RANK ROW ================= */

  const renderRank = (user: Leaderboard) => (
    <div
      key={`${user.rank}-${user.username}`}
      className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
        user.rank === 1
          ? "border-yellow-400/30 bg-yellow-400/10"
          : user.rank === 2
            ? "border-slate-300/20 bg-white/[0.05]"
            : user.rank === 3
              ? "border-orange-400/20 bg-orange-400/[0.05]"
              : "border-white/5 bg-white/[0.03]"
      }`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black ${
          user.rank === 1
            ? "bg-yellow-400 text-black"
            : "bg-white/10 text-white"
        }`}
      >
        {user.rank}
      </div>

      <div className="min-w-0 flex-1">
        <div className="truncate font-black">
          {user.username}
        </div>

        <div className="text-[10px] text-white/35">
          {user.correct} зөв / {user.totalPredictions} таамаг
        </div>
      </div>

      <div className="text-right">
        <div className="text-lg font-black text-yellow-400">
          {user.points}
        </div>
        <div className="text-[9px] text-white/35">
          ОНОО
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020817] pb-24 text-white">
      <div className="mx-auto w-full max-w-3xl px-4 py-7">
        {/* ================= HEADER ================= */}

        <div>
          <div className="flex items-center gap-2 text-2xl font-black">
            <Trophy className="text-yellow-400" />
            VolleyLive Pick&apos;Em
          </div>

          <p className="mt-1 text-xs text-white/45">
            Тоглолтын эцсийн score-ийг тааж оноо цуглуулаарай.
          </p>
        </div>

        {/* ================= TABS ================= */}

        <div className="mt-6 grid grid-cols-3 rounded-2xl border border-white/10 bg-white/[0.03] p-1">
          <button
            onClick={() => {
              setTab("prediction");
              setArchiveOpen(false);
            }}
            className={`rounded-xl py-3 text-xs font-black transition sm:text-sm ${
              tab === "prediction"
                ? "bg-blue-600 text-white"
                : "text-white/45"
            }`}
          >
            Таамаг
          </button>

          <button
            onClick={() => {
              setTab("leaderboard");
              setArchiveOpen(false);
            }}
            className={`rounded-xl py-3 text-xs font-black transition sm:text-sm ${
              tab === "leaderboard"
                ? "bg-blue-600 text-white"
                : "text-white/45"
            }`}
          >
            Чансаа
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setArchiveOpen((prev) => !prev)
              }
              aria-expanded={archiveOpen}
              className={`flex h-full w-full items-center justify-center gap-1 rounded-xl px-1 py-3 text-[11px] font-black transition sm:text-sm ${
                tab === "archive"
                  ? "bg-blue-600 text-white"
                  : "text-white/45"
              }`}
            >
              Өмнөх сарууд
              <ChevronDown
                size={14}
                className={`shrink-0 transition-transform ${
                  archiveOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {archiveOpen && (
              <div className="absolute right-0 top-full z-30 mt-2 w-48 overflow-hidden rounded-xl border border-white/10 bg-[#0b1930] p-1 shadow-2xl">
                {archivedSeasons.length === 0 ? (
                  <div className="px-3 py-3 text-xs text-white/45">
                    Архивлагдсан сар байхгүй
                  </div>
                ) : (
                  archivedSeasons.map((season) => (
                    <button
                      key={season._id}
                      type="button"
                      onClick={() => {
                        setSelectedSeasonId(season._id);
                        setTab("archive");
                        setArchiveOpen(false);
                      }}
                      className={`block w-full rounded-lg px-3 py-2.5 text-left text-xs font-bold transition hover:bg-white/10 ${
                        selectedSeasonId === season._id &&
                        tab === "archive"
                          ? "bg-blue-600/20 text-blue-300"
                          : "text-white/80"
                      }`}
                    >
                      {season.name}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* ================= MESSAGE ================= */}

        {message && (
          <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-center text-xs">
            {message}
          </div>
        )}

        {/* ================= PREDICTION ================= */}

        {tab === "prediction" && (
          <div className="mt-6 space-y-4">
            {loading ? (
              <div className="py-16 text-center text-white/40">
                Уншиж байна...
              </div>
            ) : matches.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-white/[0.03] py-16 text-center text-white/40">
                Одоогоор таамаглах тоглолт байхгүй.
              </div>
            ) : (
              matches.map((match) => {
                const mine = getPrediction(match._id);
                const isResult =
                  match.finished || match.settled;

                return (
                  <div
                    key={match._id}
                    className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#09204a] to-[#051225]"
                  >
                    {/* TOP */}

                    <div className="border-b border-white/10 px-5 py-4">
                      <div className="text-xs font-bold text-cyan-300">
                        {match.competition || "VolleyLive"}
                      </div>

                      <div className="mt-1 flex items-center justify-between gap-3 text-xs text-white/45">
                        <span>{match.date}</span>
                        <span>{match.time}</span>
                      </div>
                    </div>

                    <div className="p-5">
                      {/* STATUS */}

                      <div className="mb-6 flex justify-center">
                        {!isResult &&
                        match.predictionOpen ? (
                          <div className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[10px] font-black text-emerald-300">
                            ● ТААМАГ АВЧ БАЙНА
                          </div>
                        ) : isResult ? (
                          <div className="rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-[10px] font-black text-blue-300">
                            ✓ ҮР ДҮН БАТЛАГДСАН
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[10px] font-black text-white/45">
                            <Lock size={11} />
                            ТААМАГ ХААГДСАН
                          </div>
                        )}
                      </div>

                      {/* TEAMS + LOGOS */}

                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
                        {/* TEAM A */}

                        <div className="min-w-0 text-center">
                          <div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-white/[0.06] p-2 sm:h-24 sm:w-24">
                            {match.logoA ? (
                              <img
                                src={match.logoA}
                                alt={match.teamA}
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <div className="text-2xl font-black text-white/20">
                                {match.teamA.charAt(0)}
                              </div>
                            )}
                          </div>

                          <div className="mt-3 truncate text-sm font-black sm:text-lg">
                            {match.teamA}
                          </div>
                        </div>

                        {/* VS */}

                        <div className="text-center">
                          <div className="text-xs font-black text-white/25">
                            VS
                          </div>
                        </div>

                        {/* TEAM B */}

                        <div className="min-w-0 text-center">
                          <div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-white/[0.06] p-2 sm:h-24 sm:w-24">
                            {match.logoB ? (
                              <img
                                src={match.logoB}
                                alt={match.teamB}
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <div className="text-2xl font-black text-white/20">
                                {match.teamB.charAt(0)}
                              </div>
                            )}
                          </div>

                          <div className="mt-3 truncate text-sm font-black sm:text-lg">
                            {match.teamB}
                          </div>
                        </div>
                      </div>

                      {/* ACTIVE / CLOSED */}

                      {!isResult && (
                        <>
                          {/* SCORE INPUT */}

                          <div className="mt-7 flex items-center justify-center gap-4">
                            <input
                              type="number"
                              min={0}
                              max={3}
                              disabled={!match.predictionOpen}
                              value={
                                scores[match._id]?.a || ""
                              }
                              onChange={(e) =>
                                changeScore(
                                  match._id,
                                  "a",
                                  e.target.value,
                                )
                              }
                              className="h-16 w-16 rounded-2xl border border-white/10 bg-black/25 text-center text-3xl font-black outline-none transition focus:border-blue-400 disabled:opacity-40"
                            />

                            <span className="text-2xl font-black text-white/30">
                              -
                            </span>

                            <input
                              type="number"
                              min={0}
                              max={3}
                              disabled={!match.predictionOpen}
                              value={
                                scores[match._id]?.b || ""
                              }
                              onChange={(e) =>
                                changeScore(
                                  match._id,
                                  "b",
                                  e.target.value,
                                )
                              }
                              className="h-16 w-16 rounded-2xl border border-white/10 bg-black/25 text-center text-3xl font-black outline-none transition focus:border-blue-400 disabled:opacity-40"
                            />
                          </div>

                          {/* SAVED PREDICTION */}

                          {mine && (
                            <div className="mt-4 flex items-center justify-center gap-1 text-xs text-emerald-300">
                              <Check size={14} />
                              Таны таамаг: {mine.scoreA} -{" "}
                              {mine.scoreB}
                            </div>
                          )}

                          {/* SUBMIT */}

                          <button
                            disabled={!match.predictionOpen}
                            onClick={() => submit(match)}
                            className="mt-6 w-full rounded-2xl bg-blue-600 py-3.5 text-sm font-black transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/30"
                          >
                            {!match.predictionOpen
                              ? "ТААМАГ ХААГДСАН"
                              : mine
                                ? "ТААМАГ ШИНЭЧЛЭХ"
                                : "ТААМАГ ХАДГАЛАХ"}
                          </button>
                        </>
                      )}

                      {/* FINISHED RESULT */}

                      {isResult && (
                        <div className="mt-7">
                          <div className="text-center">
                            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                              ЭЦСИЙН ҮР ДҮН
                            </div>

                            <div className="mt-4 flex items-center justify-center gap-5 sm:gap-8">
                              <div className="min-w-[90px] text-center">
                                <div className="truncate text-xs font-bold text-white/50">
                                  {match.teamA}
                                </div>
                                <div className="mt-1 text-4xl font-black sm:text-5xl">
                                  {match.finalScoreA}
                                </div>
                              </div>

                              <div className="text-2xl font-black text-white/20">
                                -
                              </div>

                              <div className="min-w-[90px] text-center">
                                <div className="truncate text-xs font-bold text-white/50">
                                  {match.teamB}
                                </div>
                                <div className="mt-1 text-4xl font-black sm:text-5xl">
                                  {match.finalScoreB}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* MY RESULT */}

                          {mine ? (
                            <div
                              className={`mt-6 rounded-2xl border px-4 py-4 text-center ${
                                mine.isCorrect
                                  ? "border-emerald-400/30 bg-emerald-500/10"
                                  : "border-red-400/20 bg-red-500/10"
                              }`}
                            >
                              <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                                ТАНЫ ТААМАГ
                              </div>

                              <div className="mt-1 text-3xl font-black">
                                {mine.scoreA} - {mine.scoreB}
                              </div>

                              <div
                                className={`mt-3 text-sm font-black ${
                                  mine.isCorrect
                                    ? "text-emerald-300"
                                    : "text-red-300"
                                }`}
                              >
                                {mine.isCorrect
                                  ? `✓ Таамаг зөв  +${mine.points} ОНОО`
                                  : "✕ Таамаг буруу  +0 ОНОО"}
                              </div>
                            </div>
                          ) : (
                            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] py-4 text-center text-xs text-white/35">
                              Та энэ тоглолтод таамаг өгөөгүй
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ================= LEADERBOARD ================= */}

        {tab === "leaderboard" && (
          <div className="mt-6">
            <div className="rounded-3xl border border-blue-400/20 bg-gradient-to-b from-[#0b3474] to-[#041328] p-5">
              <div className="text-center">
                <Crown className="mx-auto h-8 w-8 text-yellow-400" />

                <div className="mt-2 text-xl font-black">
                  TOP 10
                </div>

                <div className="text-xs text-white/40">
                  VolleyLive Pick&apos;Em чансаа
                </div>
              </div>

              <div className="mt-7 space-y-2">
                {leaderboard.map(renderRank)}

                {/* MY RANK */}

                {myRank && (
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <div className="mb-2 text-xs font-black uppercase tracking-wider text-white/40">
                      ТАНЫ ЧАНСАА
                    </div>

                    <div className="flex items-center gap-3 rounded-2xl border border-blue-400/30 bg-blue-500/10 px-4 py-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white">
                        {myRank.rank}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="truncate font-black text-white">
                          {myRank.username}
                        </div>

                        <div className="mt-0.5 text-[10px] text-white/45">
                          {myRank.correct} зөв /{" "}
                          {myRank.totalPredictions} таамаг
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xl font-black text-yellow-400">
                          {myRank.points}
                        </div>
                        <div className="text-[9px] font-bold text-white/35">
                          ОНОО
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {leaderboard.length === 0 && (
                  <div className="py-12 text-center text-sm text-white/35">
                    Одоогоор чансаа байхгүй.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= PREVIOUS MONTHS ================= */}

        {tab === "archive" && (
          <div className="mt-6">
            <div className="rounded-3xl border border-blue-400/20 bg-gradient-to-b from-[#0b3474] to-[#041328] p-5">
              <div className="text-center">
                <Crown className="mx-auto h-8 w-8 text-yellow-400" />

                <div className="mt-2 text-xl font-black">
                  {selectedSeason?.name || "Өмнөх сарууд"}
                </div>

                <div className="text-xs text-white/40">
                  VolleyLive Pick&apos;Em · TOP 3
                </div>
              </div>

              <div className="mt-7 space-y-2">
                {(selectedSeason?.winners || []).map(
                  renderRank,
                )}

                {!selectedSeason?.winners?.length && (
                  <div className="py-12 text-center text-sm text-white/35">
                    Энэ сарын ялагчдын мэдээлэл байхгүй.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= PRO POPUP ================= */}

      {proPopup && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-[330px] rounded-[28px] border border-violet-400/20 bg-[#080b16] p-6 text-center shadow-[0_0_50px_rgba(124,58,237,0.25)]">
            <div className="text-xl font-black">
              Pro эрх шаардлагатай
            </div>

            <div className="mt-2 text-sm text-white/45">
              Таамаг өгөхийн тулд Pro эрхтэй байна.
            </div>

            <button
              onClick={() =>
                (window.location.href = "/packages")
              }
              className="mt-5 w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3 font-black"
            >
              Pro авах
            </button>

            <button
              onClick={() => setProPopup(false)}
              className="mt-3 text-xs text-white/40"
            >
              Хаах
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
