// "use client";

// import { useEffect, useState } from "react";
// import { getDeviceId } from "@/src/lib/device";
// import { Play, Globe, History, RadioTower } from "lucide-react";
// import { Gem } from "lucide-react";
// import { Hd } from "lucide-react";
// import HlsPlayer from "@/src/components/video/HlsPlayer";

// /* ================= TYPES ================= */

// type MatchStatus = "live" | "upcoming" | "finished";

// interface Match {
//   _id: string;
//   date: string;
//   teamA: string;
//   teamB: string;
//   logoA: string;
//   logoB: string;
//   gender: string;
//   time: string;
//   status: MatchStatus;
//   liveUrl: string;
//   competition?: string;
// }

// interface Competition {
//   _id: string;
//   name: string;
//   logo: string;
// }

// interface ReplayVideo {
//   _id: string;
//   title: string;
//   thumbnail: string;
//   videoUrl: string;
//   competitionId: string;
// }

// /* ================= PAGE ================= */

// export default function LivePage() {
//   const [tab, setTab] = useState<"live" | "replay">("live");
//   const [matches, setMatches] = useState<Match[]>([]);
//   const [todayLabel, setTodayLabel] = useState<string>("");

//   const [competitions, setCompetitions] = useState<Competition[]>([]);
//   const [videos, setVideos] = useState<ReplayVideo[]>([]);
//   const [selectedCompetition, setSelectedCompetition] = useState<string>("");

//   const [isPro, setIsPro] = useState<boolean>(false);
//   const [proPopup, setProPopup] = useState(false);

//   const [replayOpen, setReplayOpen] = useState(false);
//   const [replayUrl, setReplayUrl] = useState("");
//   const [replayTitle, setReplayTitle] = useState("");

//   const [loadingAccess, setLoadingAccess] = useState(true);

//   const [disabledComps, setDisabledComps] = useState<Record<string, boolean>>(
//     {},
//   );

//   const [isLoggedIn, setIsLoggedIn] = useState(false);

//   /* ================= LOAD MATCHES ================= */

//   useEffect(() => {
//     const load = async () => {
//       const res = await fetch("/api/matches");
//       const data: Match[] = await res.json();
//       setMatches(data);
//     };
//     load();

//     const label = new Date().toLocaleDateString("mn-MN", {
//       year: "numeric",
//       month: "2-digit",
//       day: "2-digit",
//     });
//     setTodayLabel(label);
//   }, []);

//   /* ================= CHECK ACCESS ================= */
//   useEffect(() => {
//     const check = async () => {
//       const deviceId = getDeviceId();

//       const res = await fetch("/api/auth/me", {
//         headers: {
//           "x-device-id": deviceId,
//         },
//       });

//       const data = await res.json();

//       if (data.forceLogout) {
//         window.location.href = "/login";
//         return;
//       }

//       if (!data.user) {
//         setIsLoggedIn(false);
//         setLoadingAccess(false);
//         return;
//       }

//       if (!data.user) {
//         setIsLoggedIn(false);
//         setLoadingAccess(false);
//         return;
//       }
//       setIsLoggedIn(true);

//       setIsPro(data.isPro);
//       setLoadingAccess(false);
//     };

//     check();
//   }, []);

//   function getPlayerType(url: string): "iframe" | "hls" | "mp4" {
//     const u = url.toLowerCase();

//     if (
//       u.includes("livepush.io") ||
//       u.includes("rumble.com") ||
//       u.includes("/embed/") ||
//       u.includes("iframe")
//     ) {
//       return "iframe";
//     }

//     if (u.includes(".m3u8")) return "hls";
//     if (u.includes(".mp4")) return "mp4";

//     return "iframe";
//   }

//   function VideoRenderer({ url, title }: { url: string; title: string }) {
//     const type = getPlayerType(url);

//     if (type === "iframe") {
//       return (
//         <iframe
//           src={url}
//           className="absolute inset-0 w-full h-full"
//           allow="autoplay; fullscreen; picture-in-picture"
//           allowFullScreen
//           title={title}
//         />
//       );
//     }

//     return <HlsPlayer src={url} title={title} />;
//   }

//   /* ================= REPLAY ================= */
//   useEffect(() => {
//     if (tab !== "replay") return;
//     fetch("/api/competitions")
//       .then((r) => r.json())
//       .then((data: Competition[]) => setCompetitions(data));
//   }, [tab]);

//   const pickCompetition = async (id: string) => {
//     // өмнө нь тоглолтгүй гэж мэдэгдсэн бол даруулахгүй
//     if (disabledComps[id]) return;

//     const res = await fetch(`/api/replay?competitionId=${id}`);
//     const data: ReplayVideo[] = await res.json();

//     // video байхгүй
//     if (!data || data.length === 0) {
//       setDisabledComps((p) => ({ ...p, [id]: true }));
//       return;
//     }

//     // video байвал хэвийн нээнэ
//     setSelectedCompetition(id);
//     setVideos(data);
//   };

//   const openReplay = (url: string, title: string) => {
//     if (loadingAccess) return;

//     if (!isLoggedIn) {
//       window.location.href = "/login";
//       return;
//     }

//     if (!isPro) {
//       setProPopup(true);
//       return;
//     }

//     if (!url) return;

//     setReplayTitle(title);
//     setReplayUrl(url);
//     setReplayOpen(true);
//   };

//   return (
//     <div className="min-h-screen bg-linear-to-b from-[#020617] via-[#020617] to-black flex flex-col items-center justify-start p-4 pt-8 mb-15">
//       <div className="w-full max-w-md ">
//         {!isPro && !loadingAccess && (
//           <div className="mb-6">
//             <div
//               className="
//       relative overflow-hidden
//       rounded-2xl
//       border border-violet-400/40
//       bg-gradient-to-r from-[#12071f] via-[#1a0d2e] to-[#0b0617]
//       text-violet-200
//       text-[11px] font-bold tracking-wider
//       text-center py-3
//       shadow-[0_0_25px_rgba(168,85,247,0.25)]
//     "
//             >
//               {/* subtle glow */}
//               {/* <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.25),transparent_60%)]" /> */}

//               <span className="relative">
//                 <Gem className="inline mr-1" size={12} /> Зөвхөн Pro эрхтэй
//                 хэрэглэгч үзэх боломжтой
//               </span>
//             </div>
//           </div>
//         )}

//         <div className="relative">
//           <div className=" absolute -inset-1 rounded-3xl bg-linear-to-r from-purple-600 via-purple-600 to-purple-600 blur opacity-60 animate-pulseGlow" />

//           <div className="relative bg-[#020617] rounded-3xl border border-white/10 p-4 text-white">
//             {/* TABS */}

//             {/* <div className="mb-4 rounded-2xl border border-red-500/20 bg-gradient-to-r from-red-950/40 via-[#121726] to-cyan-950/30 px-4 py-3 shadow-lg shadow-red-950/10">
//               <div className="flex items-start gap-3">
//                 <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-600/20 text-red-400">
//                   !
//                 </div>

//                 <p className="text-[12px] leading-5 text-white/85">
//                   Шууд дамжуулалтын серверт бага зэрэг алдаа гарсан тул бид
//                   хамгийн хурданаараа засаж байна. Тоглолтууд бүгд нөхөгдөж
//                   орно.
//                 </p>
//               </div>
//             </div> */}
//             <div className="flex gap-2 mb-3">
//               <button
//                 onClick={() => {
//                   setTab("live");
//                   setSelectedCompetition("");
//                 }}
//                 className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold tracking-wider transition ${
//                   tab === "live"
//                     ? "bg-red-600 text-white shadow-md"
//                     : "bg-[#121726] text-gray-400 hover:text-white"
//                 }`}
//               >
//                 Шууд
//               </button>

//               <button
//                 onClick={() => {
//                   setTab("replay");
//                 }}
//                 className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold tracking-wider transition ${
//                   tab === "replay"
//                     ? "bg-cyan-600 text-white shadow-md"
//                     : "bg-[#121726] text-gray-400 hover:text-white"
//                 }`}
//               >
//                 <Play className="inline mr-1" size={12} /> Нөхөж үзэх
//               </button>
//             </div>

//             {/* HEADER */}
//             {tab === "live" && (
//               <div className="text-center font-bold text-sm tracking-wide mb-3 text-white">
//                 {todayLabel || " "} өдрийн тоглолтууд
//               </div>
//             )}

//             {/* LIVE LIST */}
//             {tab === "live" && (
//               <div className="space-y-4">
//                 {matches.length === 0 && (
//                   <div className="text-center text-sm text-gray-400 py-8">
//                     Одоогоор тоглолт байхгүй
//                   </div>
//                 )}

//                 {[...matches]
//                   .sort((a, b) => {
//                     const statusOrder = {
//                       live: 0,
//                       upcoming: 1,
//                       finished: 2,
//                     };

//                     const statusDiff =
//                       statusOrder[a.status] - statusOrder[b.status];

//                     if (statusDiff !== 0) return statusDiff;

//                     const toMin = (t: string) => {
//                       const [h, m] = t.split(":").map(Number);
//                       return h * 60 + m;
//                     };

//                     return toMin(a.time) - toMin(b.time);
//                   })
//                   .map((m) => (
//                     <MatchRow
//                       key={m._id}
//                       match={m}
//                       isPro={isPro}
//                       isLoggedIn={isLoggedIn}
//                     />
//                   ))}
//               </div>
//             )}

//             {/* REPLAY */}
//             {tab === "replay" && (
//               <div className="space-y-4">
//                 {!isPro && !loadingAccess && (
//                   <div className="text-center text-[11px] text-gray-400"></div>
//                 )}

//                 {!selectedCompetition && (
//                   <div className="grid grid-cols-2 gap-3">
//                     {competitions.map((c) => (
//                       <div
//                         key={c._id}
//                         onClick={() => pickCompetition(c._id)}
//                         className={`cursor-pointer ${disabledComps[c._id] ? "pointer-events-none opacity-50" : ""}`}
//                       >
//                         {/* CARD (image only) */}

//                         <div className="bg-[#121726] rounded-2xl overflow-hidden border border-white/10 hover:scale-[1.03] transition">
//                           {/* Image area */}
//                           <div className="relative w-full aspect-[16/10] bg-black">
//                             <img
//                               src={c.logo}
//                               alt={c.name}
//                               className="absolute inset-0 w-full h-full object-cover"
//                             />

//                             {/* optional dark overlay for readability */}
//                             <div className="absolute inset-0 bg-black/10" />
//                           </div>
//                         </div>

//                         {/* TEXT (outside border) */}
//                         <div className="mt-2 text-center text-xs font-extrabold text-white/90">
//                           {c.name}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 )}

//                 {selectedCompetition && (
//                   <>
//                     {/* <button
//                       onClick={() => {
//                         setSelectedCompetition("");
//                         setVideos([]);
//                       }}
//                       className="text-xs text-cyan-400 mb-2"
//                     >
//                       ← Буцах
//                     </button> */}

//                     <button
//                       onClick={() => {
//                         setSelectedCompetition("");
//                         setVideos([]);
//                       }}
//                       className="
//     relative overflow-hidden
//     flex items-center gap-2
//     px-4 py-2
//     rounded-xl
//     bg-gradient-to-r from-[#0f172a] to-[#1e293b]
//     text-white text-sm font-semibold
//     shadow-lg
//     hover:shadow-cyan-500/20
//     transition-all duration-300
//     group
//   "
//                     >
//                       {/* Glow effect */}
//                       <span
//                         className="
//     absolute inset-0
//     bg-gradient-to-r from-cyan-500/0 via-cyan-400/20 to-cyan-500/0
//     opacity-0 group-hover:opacity-100
//     transition duration-500
//   "
//                       />

//                       {/* Arrow */}
//                       <span
//                         className="
//     z-10
//     transform group-hover:-translate-x-2 group-hover:scale-110
//     transition duration-300
//   "
//                       >
//                         ⟵
//                       </span>

//                       {/* Text */}
//                       <span className="z-10 tracking-wide">Буцах</span>
//                     </button>

//                     <div className="grid grid-cols-2 gap-3">
//                       {videos.map((v) => (
//                         <div
//                           key={v._id}
//                           onClick={() => openReplay(v.videoUrl, v.title)}
//                           className="cursor-pointer"
//                         >
//                           {/* CARD (image only) */}
//                           <div className="bg-[#121726] rounded-2xl overflow-hidden border border-white/10 hover:scale-[1.03] transition">
//                             <div className="relative w-full aspect-video bg-black">
//                               <img
//                                 src={v.thumbnail}
//                                 alt={v.title}
//                                 className="absolute inset-0 w-full h-full object-cover"
//                               />
//                             </div>
//                           </div>

//                           {/* TEXT OUTSIDE */}
//                           <div className="mt-2 text-center text-xs font-bold text-white/90 leading-tight line-clamp-2">
//                             {v.title}
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* <div className="mt-2 p-5 rounded-3xl flex justify-center ">
//         <div className="flex flex-col   text-xs text-gray-400">
//           <span className="flex items-center gap-2 px-4 py-1 rounded-full ">
//             <History className="w-4 h-4" />
//             24/7 Шууд дамжуулалт
//           </span>

//           <span className="flex items-center gap-2 px-4 py-1 rounded-full ">
//             <Hd className="w-4 h-4" />
//             1080p дүрсний чанар
//           </span>

//           <span className="flex items-center gap-2 px-4 py-1 rounded-full ">
//             <Play className="w-4 h-4" />
//             Нөхөж үзэх боломж
//           </span>

//           <span className="flex items-center gap-2 px-4 py-1 rounded-full">
//             <Globe className="w-4 h-4" />
//             Дэлхийн шилдэг лигүүд
//           </span>
//         </div>
//       </div> */}

//       {proPopup && (
//         <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50">
//           <div className="relative w-[320px]">
//             {/* OUTER GLOW */}
//             <div className="absolute -inset-1 rounded-[30px] bg-gradient-to-r from-violet-600 via-fuchsia-500 to-purple-600 blur-xl opacity-40" />

//             {/* CARD */}
//             <div className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[#070b18] p-6 text-center text-white shadow-[0_0_60px_rgba(124,58,237,0.25)]">
//               {/* LEFT PURPLE LIGHT */}
//               <div className="absolute -top-20 -left-20 h-52 w-52 rounded-full bg-purple-600/30 blur-3xl" />

//               {/* RIGHT BOTTOM GREEN LIGHT */}
//               <div className="absolute -bottom-24 -right-24 h-52 w-52 rounded-full bg-emerald-400/20 blur-3xl" />

//               {/* TOP LIGHT OVERLAY */}
//               <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.18),transparent_60%)]" />

//               {/* CONTENT */}
//               <div className="relative">
//                 <div className="text-2xl font-black">Pro эрх шаардлагатай</div>

//                 <div className="mt-2 text-sm text-white/60">
//                   Нөхөж үзэхийн тулд эрх сунгана уу
//                 </div>

//                 <button
//                   onClick={() => (window.location.href = "/packages")}
//                   className="
//               mt-5 w-full rounded-2xl
//               bg-gradient-to-r from-violet-600 to-fuchsia-600
//               py-3 font-black
//               transition-all duration-300
//               hover:scale-[1.02]
//               hover:from-violet-500 hover:to-fuchsia-500
//               shadow-[0_0_30px_rgba(168,85,247,0.45)]
//               active:scale-95
//             "
//                 >
//                   Pro авах
//                 </button>

//                 <button
//                   onClick={() => setProPopup(false)}
//                   className="mt-3 text-xs text-gray-400 hover:text-white transition"
//                 >
//                   Хаах
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//       <div
//         className={`
//     fixed inset-0 z-50 flex items-center justify-center p-4
//     transition-all duration-300 ease-out
//     ${replayOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}
//   `}
//       >
//         {/* backdrop */}
//         <div
//           className={`
//       absolute inset-0 bg-black/75 backdrop-blur-md
//       transition-all duration-300
//       ${replayOpen ? "opacity-100" : "opacity-0"}
//     `}
//         />

//         {/* modal */}
//         {/* <div
//           className={`
//       relative w-full max-w-3xl border border-cyan-400 rounded-[28px]
//       transition-all duration-300 ease-out
//       ${
//         replayOpen
//           ? "opacity-100 scale-100 translate-y-0"
//           : "opacity-0 scale-95 translate-y-6"
//       }
//     `}
//           onClick={(e) => e.stopPropagation()}
//         > */}

//         <div
//           className={`
//     relative w-full max-w-3xl
//     transition-all duration-300 ease-out
//     ${
//       replayOpen
//         ? "opacity-100 scale-100 translate-y-0"
//         : "opacity-0 scale-95 translate-y-6"
//     }
//   `}
//         >
//           {/* Gradient border layer */}
//           <div className="absolute inset-0 rounded-[28px] bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500" />

//           {/* Inner content */}
//           <div
//             className="relative rounded-[28px] bg-[#0f172a] m-[1.5px]"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#050812] shadow-[0_0_40px_rgba(0,0,0,0.6)]">
//               {/* top bar */}
//               <div className="relative px-4 py-3 border-b border-white/10 bg-linear-to-r from-white/5 via-white/0 to-white/5">
//                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.10),transparent_60%)]" />

//                 <div className="relative flex items-center justify-between gap-3">
//                   <div className="min-w-0">
//                     <div className="text-[10px] uppercase tracking-[0.25em] text-cyan-300/80 font-bold">
//                       Нөхөж үзэх
//                     </div>
//                     <div className="text-sm font-extrabold text-white truncate">
//                       {replayTitle || "Нөхөж үзэх"}
//                     </div>
//                   </div>

//                   <button
//                     onClick={() => {
//                       setReplayOpen(false);
//                       setReplayUrl("");
//                       setReplayTitle("");
//                     }}
//                     className="px-3 py-1.5 rounded-xl text-[11px] font-bold
//             bg-red-600/90 text-white
//             hover:bg-red-500 active:scale-95 transition"
//                   >
//                     Хаах
//                   </button>
//                 </div>
//               </div>

//               {/* player */}
//               <div className="p-3 sm:p-4">
//                 <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
//                   {replayUrl && (
//                     <iframe
//                       src={replayUrl}
//                       className="absolute inset-0 w-full h-full"
//                       allow="autoplay; fullscreen; picture-in-picture"
//                       allowFullScreen
//                     />
//                     // <HlsPlayer src={replayUrl} title={replayTitle || "Replay Player"} />
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function getPlayerType(url: string): "iframe" | "hls" | "mp4" {
//   const u = url.toLowerCase();

//   if (
//     u.includes("livepush.io") ||
//     u.includes("rumble.com") ||
//     u.includes("/embed/") ||
//     u.includes("iframe")
//   ) {
//     return "iframe";
//   }

//   if (u.includes(".m3u8")) return "hls";
//   if (u.includes(".mp4")) return "mp4";

//   return "iframe";
// }

// function VideoRenderer({ url, title }: { url: string; title: string }) {
//   const type = getPlayerType(url);

//   if (type === "iframe") {
//     return (
//       <iframe
//         src={url}
//         className="absolute inset-0 w-full h-full"
//         allow="autoplay; fullscreen; picture-in-picture"
//         allowFullScreen
//         title={title}
//       />
//     );
//   }

//   return <HlsPlayer src={url} title={title} />;
// }

// function ScrollingName({ name }: { name: string }) {
//   const shouldScroll = name.length > 9;

//   return (
//     <div className="overflow-hidden">
//       {shouldScroll ? (
//         <div className="whitespace-nowrap font-semibold text-sm animate-marquee-left">
//           {name} &nbsp;&nbsp;&nbsp; {name}
//         </div>
//       ) : (
//         <span className="font-semibold text-sm">{name}</span>
//       )}
//     </div>
//   );
// }

// /* ================= MATCH ROW ================= */

// function MatchRow({
//   match,
//   isPro,
//   isLoggedIn,
// }: {
//   match: Match;
//   isPro: boolean;
//   isLoggedIn: boolean;
// }) {
//   const [popup, setPopup] = useState(false);
//   const [playerOpen, setPlayerOpen] = useState(false);
//   const [playerUrl, setPlayerUrl] = useState("");

//   const isLive = match.status === "live";
//   const isUpcoming = match.status === "upcoming";
//   const isFinished = match.status === "finished";

//   const genderMN = (g: string) => {
//     if (g === "men") return "Эрэгтэй";
//     if (g === "women" || g === "woman") return "Эмэгтэй";
//     return g;
//   };

//   const handleClick = () => {
//     // 1. Login шалгана
//     if (!isLoggedIn) {
//       window.location.href = "/login";
//       return;
//     }

//     // 2. Pro шалгана
//     if (!isPro) {
//       setPopup(true);
//       return;
//     }

//     // 3. Match status
//     if (isFinished) return;

//     // 4. Play
//     if (match.liveUrl) {
//       setPlayerUrl(match.liveUrl);
//       setPlayerOpen(true);
//     }
//   };

//   return (
//     <>
//       <div
//         onClick={handleClick}
//         className={`relative rounded-2xl p-3 transition ${
//           isLive
//             ? "bg-linear-to-r from-red-900/40 to-red-600/20 border border-red-500/40 cursor-pointer"
//             : isUpcoming
//               ? "bg-linear-to-r from-gray-800/40 to-gray-700/20 border border-amber-400/50 shadow-[0_0_20px_rgba(251,191,36,0.25)] cursor-pointer"
//               : "bg-linear-to-r from-gray-800/40 to-gray-700/20 border border-gray-500/30 opacity-60 cursor-not-allowed"
//         } ${!isFinished ? "hover:scale-[1.02]" : ""}`}
//       >
//         {/* TOP ROW: STATUS LEFT + COMPETITION CENTER */}

//         <div className="relative mb-2">
//           {/* status left */}
//           <div className="absolute left-0 top-0 text-[10px] font-bold tracking-widest ">
//             {isLive && (
//               <span className="text-red-400 live-blink border rounded-full px-2 py-1">
//                 ● LIVE
//               </span>
//             )}
//             {isUpcoming && (
//               <span className="text-yellow-400 border rounded-full px-2 py-1">
//                 Тун удахгүй
//               </span>
//             )}
//             {isFinished && (
//               <span className="text-gray-400 border rounded-full px-2 py-1">
//                 Дууссан
//               </span>
//             )}
//           </div>
//         </div>

//         {/* competition center */}
//         {match.competition && (
//           <div className="flex justify-center pt-3">
//             {/* <div
//               className="
//       px-2 py-1
//       rounded-full
//       bg-gradient-to-r
//       from-[#00E5FF]
//       via-[#3B82F6]
//       to-[#7C3AED]
//       text-white
//       text-[8px]
//       font-extrabold
//       tracking-[0.3em]
//       uppercase
//       shadow-[0_0_20px_rgba(59,130,246,0.45)]
//     "
//             >
//               {match.competition}
//             </div> */}

//             <div className="text-center text-[10px] font-bold tracking-widest text-white pt-3">
//               {" "}
//               {match.competition}{" "}
//             </div>
//           </div>
//         )}

//         {/* TIME */}
//         <div className="flex justify-between text-xs mb-2">
//           <span>{genderMN(match.gender)}</span>
//           <span className="font-bold">{match.time}</span>
//         </div>

//         {/* TEAMS */}
//         <div className="flex items-center gap-2">
//           {/* TEAM A */}
//           <div className="flex items-center gap-2 min-w-0 flex-1">
//             {match.logoA && (
//               <img
//                 src={match.logoA}
//                 className="w-8 h-8 object-contain shrink-0"
//               />
//             )}

//             <div className="min-w-0 flex-1 max-w-[100px]">
//               <ScrollingName name={match.teamA} />
//             </div>
//           </div>

//           {/* VS */}
//           <span className="text-xs text-gray-400 font-bold shrink-0">VS</span>

//           {/* TEAM B */}
//           <div className="flex items-center gap-2 min-w-0 flex-1 justify-end">
//             <div className="min-w-0 flex-1 max-w-[100px] text-right">
//               <ScrollingName name={match.teamB} />
//             </div>

//             {match.logoB && (
//               <img
//                 src={match.logoB}
//                 className="w-8 h-8 object-contain shrink-0"
//               />
//             )}
//           </div>
//         </div>
//       </div>

//       {/* 🔒 POPUP */}
//       {popup && (
//         <div className="fixed inset-0 bg-black/70 backdrop-blur flex items-center justify-center z-50">
//           <div className="relative w-[320px]">
//             {/* glow */}
//             <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-purple-600 blur opacity-70" />

//             {/* card */}
//             <div className="relative bg-[#05010b] border border-violet-400/30 rounded-3xl p-6 text-center overflow-hidden">
//               {/* radial glow */}
//               <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.25),transparent_60%)]" />

//               {/* title */}
//               <div className="relative text-xl font-extrabold mb-2 text-white">
//                 Pro эрх шаардлагатай
//               </div>

//               {/* desc */}
//               <div className="relative text-xs text-violet-200/80 mb-5">
//                 Тоглолт үзэхийн тулд эрх сунгана уу
//               </div>

//               {/* button */}
//               <button
//                 onClick={() => (window.location.href = "/packages")}
//                 className="
//             relative w-full py-2.5 rounded-xl font-bold
//             bg-gradient-to-r from-violet-600 to-fuchsia-600
//             hover:from-violet-500 hover:to-fuchsia-500
//             transition-all duration-300
//             shadow-[0_0_25px_rgba(168,85,247,0.5)]
//             active:scale-95
//             mb-2
//           "
//               >
//                 Эрх сунгах
//               </button>

//               {/* close */}
//               <button
//                 onClick={() => setPopup(false)}
//                 className="relative text-xs text-gray-400 hover:text-white"
//               >
//                 Хаах
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//       {playerOpen && (
//         <div className="fixed inset-0 z-50 bg-[#05060b] text-white overflow-y-auto">
//           {/* CLOSE */}
//           <button
//             onClick={() => {
//               setPlayerOpen(false);
//               setPlayerUrl("");
//             }}
//             className="fixed top-4 right-4 z-[60] w-11 h-11 rounded-full bg-white/10 text-white text-xl font-black hover:bg-red-500 active:scale-95 transition shadow-lg"
//           >
//             ×
//           </button>

//           <div className="min-h-screen w-full max-w-6xl mx-auto px-4 pt-6 pb-8">
//             {/* HEADER */}
//             <div className="flex items-center gap-3 pr-14">
//               <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center shrink-0">
//                 <RadioTower />
//               </div>

//               <div className="min-w-0">
//                 <div className="text-white text-xl font-black leading-tight">
//                   VolleyLive
//                 </div>
//                 <div className="text-gray-500 text-sm">Streaming</div>
//               </div>

//               <div className="ml-auto flex items-center gap-2 px-3 py-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 text-cyan-300 font-black text-xs shrink-0">
//                 <Gem size={14} />
//                 <span>ЭРХТЭЙ</span>
//               </div>
//             </div>

//             {/* PLAYER */}
//             <div className="mt-6 rounded-[28px] overflow-hidden bg-black border border-white/10 shadow-[0_0_60px_rgba(0,0,0,0.8)]">
//               <div className="relative w-full aspect-video bg-black">
//                 {playerUrl && (
//                   <VideoRenderer url={playerUrl} title="Live Player" />
//                 )}
//               </div>
//             </div>

//             {/* INFO */}
//             <div className="mt-5 rounded-[28px] bg-[#111219] border border-white/10 p-5 sm:p-6">
//               <div className="flex items-center justify-between gap-3">
//                 <h2 className="text-white text-2xl sm:text-4xl font-black leading-tight">
//                   {match.teamA} vs {match.teamB}
//                 </h2>

//                 <div className="shrink-0 px-4 py-2 rounded-full border border-pink-500/40 bg-pink-500/10 text-pink-400 font-black text-sm">
//                   ● LIVE
//                 </div>
//               </div>

//               <p className="mt-4 text-gray-400 text-sm sm:text-base">
//                 Stream {match.time} цагт эхэлнэ.
//               </p>

//               <p className="mt-2 text-gray-500 text-xs sm:text-sm">
//                 {match.competition || "VolleyLive"} •{" "}
//                 {match.gender === "men" ? "Эрэгтэй" : "Эмэгтэй"}
//               </p>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Gem, Play, Clock } from "lucide-react";
import { getDeviceId } from "@/src/lib/device";
import HlsPlayer from "@/src/components/video/HlsPlayer";

type MatchStatus = "live" | "upcoming" | "finished";
type StatusFilter = "all" | MatchStatus;

interface Match {
  _id: string;
  date: string;
  teamA: string;
  teamB: string;
  gender: string;
  time: string;
  status: MatchStatus;
  liveUrl: string;
  competition?: string;
  coverImage?: string;
  // legacy fields - old data can stay in MongoDB, UI no longer uses them
  logoA?: string;
  logoB?: string;
}

interface Competition {
  _id: string;
  name: string;
  logo: string;
}

interface ReplayVideo {
  _id: string;
  title: string;
  thumbnail: string;
  videoUrl: string;
  competitionId: string;
  createdAt?: string;
}

function genderMN(g: string) {
  if (g === "men") return "Эрэгтэй";
  if (g === "women" || g === "woman") return "Эмэгтэй";
  return g;
}

function getPlayerType(url: string): "iframe" | "hls" | "mp4" {
  const u = url.toLowerCase();

  if (
    u.includes("livepush.io") ||
    u.includes("rumble.com") ||
    u.includes("/embed/") ||
    u.includes("iframe")
  ) {
    return "iframe";
  }

  if (u.includes(".m3u8")) return "hls";
  if (u.includes(".mp4")) return "mp4";
  return "iframe";
}

function VideoRenderer({ url, title }: { url: string; title: string }) {
  const type = getPlayerType(url);

  if (type === "iframe") {
    return (
      <iframe
        src={url}
        className="absolute inset-0 h-full w-full"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        title={title}
      />
    );
  }

  return <HlsPlayer src={url} title={title} />;
}

export default function LivePage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [latestVideos, setLatestVideos] = useState<ReplayVideo[]>([]);
  const [competitionVideos, setCompetitionVideos] = useState<ReplayVideo[]>([]);
  const [selectedCompetition, setSelectedCompetition] = useState<string>("");
  const [selectedCompetitionName, setSelectedCompetitionName] = useState("");
  const [disabledComps, setDisabledComps] = useState<Record<string, boolean>>(
    {},
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [isPro, setIsPro] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loadingAccess, setLoadingAccess] = useState(true);
  const [proPopup, setProPopup] = useState(false);

  const [replayOpen, setReplayOpen] = useState(false);
  const [replayUrl, setReplayUrl] = useState("");
  const [replayTitle, setReplayTitle] = useState("");

  const [playerOpen, setPlayerOpen] = useState(false);
  const [playerUrl, setPlayerUrl] = useState("");
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);

  const competitionScrollRef = useRef<HTMLDivElement>(null);
  const matchScrollRef = useRef<HTMLDivElement>(null);
  const latestReplayScrollRef = useRef<HTMLDivElement>(null);

  const scrollRow = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: "left" | "right",
  ) => {
    ref.current?.scrollBy({
      left: direction === "left" ? -350 : 350,
      behavior: "smooth",
    });
  };

  const enableDragScroll = (
    e: React.PointerEvent<HTMLDivElement>,
    ref: React.RefObject<HTMLDivElement | null>,
  ) => {
    // mobile дээр native swipe хэвээр
    if (e.pointerType === "touch") return;

    const el = ref.current;
    if (!el) return;

    const startX = e.clientX;
    const startScrollLeft = el.scrollLeft;

    el.setPointerCapture(e.pointerId);

    const handleMove = (moveEvent: PointerEvent) => {
      const distance = moveEvent.clientX - startX;
      el.scrollLeft = startScrollLeft - distance;
    };

    const handleEnd = () => {
      el.removeEventListener("pointermove", handleMove);
      el.removeEventListener("pointerup", handleEnd);
      el.removeEventListener("pointercancel", handleEnd);
    };

    el.addEventListener("pointermove", handleMove);
    el.addEventListener("pointerup", handleEnd);
    el.addEventListener("pointercancel", handleEnd);
  };

  // useEffect(() => {
  //   const loadPage = async () => {
  //     try {
  //       const [matchRes, competitionRes, replayRes] = await Promise.all([
  //         fetch("/api/matches", { cache: "no-store" }),
  //         fetch("/api/competitions", { cache: "no-store" }),
  //         fetch("/api/replay", { cache: "no-store" }),
  //       ]);

  //       const matchData = await matchRes.json();
  //       const competitionData = await competitionRes.json();
  //       const replayData = await replayRes.json();

  //       setMatches(Array.isArray(matchData) ? matchData : []);
  //       setCompetitions(Array.isArray(competitionData) ? competitionData : []);

  //       const allReplays: ReplayVideo[] = Array.isArray(replayData)
  //         ? replayData
  //         : [];
  //       const sorted = [...allReplays].sort((a, b) => {
  //         if (!a.createdAt || !b.createdAt) return 0;
  //         return (
  //           new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  //         );
  //       });
  //       setLatestVideos(sorted.slice(0, 10));
  //     } catch {
  //       setMatches([]);
  //       setCompetitions([]);
  //       setLatestVideos([]);
  //     }
  //   };

  //   loadPage();
  // }, []);

  useEffect(() => {
    const loadPage = async () => {
      try {
        const [matchRes, competitionRes, replayRes] = await Promise.all([
          fetch("/api/matches", { cache: "no-store" }),
          fetch("/api/competitions", { cache: "no-store" }),
          fetch("/api/replay", { cache: "no-store" }),
        ]);

        const matchData = await matchRes.json();
        const competitionData = await competitionRes.json();
        const replayData = await replayRes.json();

        setMatches(Array.isArray(matchData) ? matchData : []);
        setCompetitions(Array.isArray(competitionData) ? competitionData : []);

        // ==============================
        // LATEST 10 REPLAY
        // Хамгийн сүүлд нэмэгдсэнээс эхэлнэ
        // ==============================
        const allReplays: ReplayVideo[] = Array.isArray(replayData)
          ? replayData
          : [];

        const latest10 = [...allReplays]
          // createdAt байхгүй / хоосон бичлэгүүдийг бүр хасна
          .filter((v) => {
            if (!v.createdAt) return false;

            const time = new Date(v.createdAt).getTime();
            return !Number.isNaN(time);
          })

          // хамгийн сүүлд нэмэгдсэн нь эхэнд
          .sort((a, b) => {
            return (
              new Date(b.createdAt!).getTime() -
              new Date(a.createdAt!).getTime()
            );
          })

          // зөвхөн хамгийн шинэ 10
          .slice(0, 10);

        setLatestVideos(latest10);
      } catch (error) {
        console.error("LIVE PAGE LOAD ERROR:", error);

        setMatches([]);
        setCompetitions([]);
        setLatestVideos([]);
      }
    };

    loadPage();
  }, []);

  useEffect(() => {
    const check = async () => {
      try {
        const deviceId = getDeviceId();
        const res = await fetch("/api/auth/me", {
          headers: { "x-device-id": deviceId },
          cache: "no-store",
        });
        const data = await res.json();

        if (data.forceLogout) {
          window.location.href = "/login";
          return;
        }

        if (!data.user) {
          setIsLoggedIn(false);
          setIsPro(false);
          setLoadingAccess(false);
          return;
        }

        setIsLoggedIn(true);
        setIsPro(Boolean(data.isPro));
        setLoadingAccess(false);
      } catch {
        setIsLoggedIn(false);
        setIsPro(false);
        setLoadingAccess(false);
      }
    };

    check();
  }, []);

  // const sortedMatches = useMemo(() => {
  //   const order: Record<MatchStatus, number> = {
  //     live: 0,
  //     upcoming: 1,
  //     finished: 2,
  //   };

  //   const toMin = (t: string) => {
  //     const [h, m] = (t || "00:00").split(":").map(Number);
  //     return (h || 0) * 60 + (m || 0);
  //   };

  //   return [...matches]
  //     .filter((m) => statusFilter === "all" || m.status === statusFilter)
  //     .sort((a, b) => {
  //       const statusDiff = order[a.status] - order[b.status];
  //       if (statusDiff !== 0) return statusDiff;
  //       return toMin(a.time) - toMin(b.time);
  //     });
  // }, [matches, statusFilter]);

const sortedMatches = useMemo(() => {
  const order: Record<MatchStatus, number> = {
    live: 0,
    upcoming: 1,
    finished: 2,
  };

  const getDateTime = (match: Match) => {
    const date = match.date || "1970-01-01";
    const time = match.time || "00:00";

    return new Date(`${date}T${time}:00`).getTime();
  };

  return [...matches]
    .filter((m) => statusFilter === "all" || m.status === statusFilter)
    .sort((a, b) => {
      // 1. Эхлээд status
      const statusDiff = order[a.status] - order[b.status];
      if (statusDiff !== 0) return statusDiff;

      // 2. Дараа нь огноо + цагийг хамтад нь харна
      return getDateTime(a) - getDateTime(b);
    });
}, [matches, statusFilter]);


  const pickCompetition = async (competition: Competition) => {
    if (disabledComps[competition._id]) return;

    const res = await fetch(`/api/replay?competitionId=${competition._id}`, {
      cache: "no-store",
    });
    const data: ReplayVideo[] = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      setDisabledComps((p) => ({ ...p, [competition._id]: true }));
      return;
    }

    setSelectedCompetition(competition._id);
    setSelectedCompetitionName(competition.name);
    setCompetitionVideos(data);
  };

  const openReplay = (url: string, title: string) => {
    if (loadingAccess) return;

    if (!isLoggedIn) {
      window.location.href = "/login";
      return;
    }

    if (!isPro) {
      setProPopup(true);
      return;
    }

    if (!url) return;
    setReplayTitle(title);
    setReplayUrl(url);
    setReplayOpen(true);
  };

  const openMatch = (match: Match) => {
    if (loadingAccess) return;

    if (!isLoggedIn) {
      window.location.href = "/login";
      return;
    }

    if (!isPro) {
      setProPopup(true);
      return;
    }

    if (match.status === "finished" || !match.liveUrl) return;

    setActiveMatch(match);
    setPlayerUrl(match.liveUrl);
    setPlayerOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white pb-20">
      <div className="mx-auto w-full max-w-6xl px-4 pt-7 sm:px-6">
        {!isPro && !loadingAccess && (
          <div className="mb-5 rounded-2xl border border-violet-400/30 bg-gradient-to-r from-[#160b25] via-[#11091d] to-[#09060f] px-4 py-3 text-center text-[11px] font-bold tracking-wide text-violet-200 shadow-[0_0_25px_rgba(168,85,247,0.16)]">
            <Gem className="mr-1 inline" size={12} /> Зөвхөн Pro эрхтэй
            хэрэглэгч үзэх боломжтой
          </div>
        )}

        {/* REPLAY COMPETITIONS */}
        <section className="mb-7">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-black sm:text-lg">Тэмцээнүүд</h2>

              <p className="mt-0.5 text-[11px] text-white/40">
                Хажуу тийш гүйлгээд тэмцээнээ сонгоно уу
              </p>
            </div>
          </div>

          <div className="relative">
            {/* LEFT ARROW */}
            <button
              type="button"
              onClick={() => scrollRow(competitionScrollRef, "left")}
              className="
      hidden sm:flex
      absolute left-[-52px] top-[42px] z-20
      h-11 w-11
      items-center justify-center
      rounded-full
      border border-white/15
      bg-[#0d0d0d]/90
      text-2xl text-white
      backdrop-blur
      transition
      hover:bg-white/10
    "
            >
              ‹
            </button>

            {/* RIGHT ARROW */}
            <button
              type="button"
              onClick={() => scrollRow(competitionScrollRef, "right")}
              className="
      hidden sm:flex
      absolute right-[-52px] top-[42px] z-20
      h-11 w-11
      items-center justify-center
      rounded-full
      border border-white/15
      bg-[#0d0d0d]/90
      text-2xl text-white
      backdrop-blur
      transition
      hover:bg-white/10
    "
            >
              ›
            </button>

            {/* SCROLLER */}
            <div
              ref={competitionScrollRef}
              className="
      flex gap-3 overflow-x-auto pb-2
      scroll-smooth
      cursor-grab active:cursor-grabbing
      select-none
      [scrollbar-width:none]
      [&::-webkit-scrollbar]:hidden
    "
            >
              {competitions.map((c) => {
                const disabled = disabledComps[c._id];
                const selected = selectedCompetition === c._id;

                return (
                  <button
                    key={c._id}
                    onClick={() => pickCompetition(c)}
                    disabled={disabled}
                    className={`w-[145px] shrink-0 text-left transition sm:w-[175px] ${
                      disabled ? "opacity-35" : "hover:-translate-y-0.5"
                    }`}
                  >
                    <div
                      className={`relative aspect-[16/9] overflow-hidden rounded-xl border bg-[#111] ${
                        selected ? "border-cyan-400/70" : "border-white/10"
                      }`}
                    >
                      <img
                        src={c.logo}
                        alt={c.name}
                        className="absolute inset-0 h-full w-full object-cover"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    </div>

                    <div className="mt-1.5 truncate text-[11px] font-bold text-white/80">
                      {c.name}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* FEATURED / MATCHES */}
        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-black tracking-tight sm:text-2xl">
                Шууд
              </h1>
              <p className="text-[11px] text-white/40">
                Шууд болон удахгүй эхлэх тоглолтууд
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* ОДООГИЙН FILTER */}
              <div className="flex gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
                {(
                  [
                    ["all", "Бүгд"],
                    ["live", "LIVE"],
                    ["upcoming", "Удахгүй"],
                    ["finished", "Дууссан"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    onClick={() => setStatusFilter(value)}
                    className={`rounded-lg px-3 py-1.5 text-[10px] font-black transition ${
                      statusFilter === value
                        ? value === "live"
                          ? "bg-red-600 text-white"
                          : "bg-white text-black"
                        : "text-white/45 hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {sortedMatches.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] py-14 text-center text-sm text-white/40">
              Одоогоор тоглолт байхгүй
            </div>
          ) : (
            <div className="relative">
              {/* LEFT ARROW */}
              <button
                type="button"
                onClick={() => scrollRow(matchScrollRef, "left")}
                className="
      hidden sm:flex
      absolute left-[-58px] top-[95px] z-20
      h-12 w-12
      items-center justify-center
      rounded-full
      border border-white/15
      bg-[#0d0d0d]/90
      text-3xl text-white
      backdrop-blur
      transition
      hover:bg-white/10
    "
              >
                ‹
              </button>

              {/* RIGHT ARROW */}
              <button
                type="button"
                onClick={() => scrollRow(matchScrollRef, "right")}
                className="
      hidden sm:flex
      absolute right-[-58px] top-[95px] z-20
      h-12 w-12
      items-center justify-center
      rounded-full
      border border-white/15
      bg-[#0d0d0d]/90
      text-3xl text-white
      backdrop-blur
      transition
      hover:bg-white/10
    "
              >
                ›
              </button>

              <div
                ref={matchScrollRef}
                className="
      flex gap-4 overflow-x-auto pb-4
      scroll-smooth
      cursor-grab active:cursor-grabbing
      select-none
      [scrollbar-width:none]
      [&::-webkit-scrollbar]:hidden
    "
              >
                {sortedMatches.map((m) => (
                  <MatchCard
                    key={m._id}
                    match={m}
                    onOpen={() => openMatch(m)}
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* LATEST REPLAY - competition selection no longer replaces this section */}
        <section className="mt-9">
          <div className="mb-3">
            <h2 className="text-lg font-black">Нөхөж үзэх</h2>
            <p className="text-[11px] text-white/40">
              Хамгийн сүүлд нэмэгдсэн бичлэгүүд
            </p>
          </div>

          {latestVideos.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] py-10 text-center text-sm text-white/40">
              Одоогоор replay байхгүй
            </div>
          ) : (
            <div className="relative">
              {/* LEFT */}
              <button
                type="button"
                onClick={() => scrollRow(latestReplayScrollRef, "left")}
                className="
      hidden sm:flex
      absolute left-[-58px] top-[70px] z-20
      h-12 w-12
      items-center justify-center
      rounded-full
      border border-white/15
      bg-[#0d0d0d]/90
      text-3xl text-white
      backdrop-blur
      transition
      hover:bg-white/10
    "
              >
                ‹
              </button>

              {/* RIGHT */}
              <button
                type="button"
                onClick={() => scrollRow(latestReplayScrollRef, "right")}
                className="
      hidden sm:flex
      absolute right-[-58px] top-[70px] z-20
      h-12 w-12
      items-center justify-center
      rounded-full
      border border-white/15
      bg-[#0d0d0d]/90
      text-3xl text-white
      backdrop-blur
      transition
      hover:bg-white/10
    "
              >
                ›
              </button>

              <div
                ref={latestReplayScrollRef}
                className="
      flex gap-4 overflow-x-auto pb-3
      scroll-smooth
      cursor-grab active:cursor-grabbing
      select-none
      [scrollbar-width:none]
      [&::-webkit-scrollbar]:hidden
    "
              >
                {latestVideos.slice(0, 10).map((v) => (
                  <button
                    key={v._id}
                    onClick={() => openReplay(v.videoUrl, v.title)}
                    className="flex w-[230px] shrink-0 flex-col text-left sm:w-[280px]"
                  >
                    {/* IMAGE */}
                    <div className="group relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black">
                      <img
                        src={v.thumbnail}
                        alt={v.title}
                        className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

                      <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-[10px] font-black">
                        <Play size={11} fill="currentColor" />
                        REPLAY
                      </div>
                    </div>

                    {/* TITLE */}
                    <div className="mt-2 min-h-[40px] line-clamp-2 text-sm font-bold leading-5 text-white/90">
                      {v.title}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* PRO POPUP - same behavior */}
      {proPopup && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="relative w-[320px]">
            <div className="absolute -inset-1 rounded-[30px] bg-gradient-to-r from-violet-600 via-fuchsia-500 to-purple-600 opacity-40 blur-xl" />
            <div className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[#070b18] p-6 text-center shadow-[0_0_60px_rgba(124,58,237,0.25)]">
              <div className="absolute -left-20 -top-20 h-52 w-52 rounded-full bg-purple-600/30 blur-3xl" />
              <div className="absolute -bottom-24 -right-24 h-52 w-52 rounded-full bg-emerald-400/20 blur-3xl" />
              <div className="relative">
                <div className="text-2xl font-black">Pro эрх шаардлагатай</div>
                <div className="mt-2 text-sm text-white/60">
                  Үзэхийн тулд эрх сунгана уу
                </div>
                <button
                  onClick={() => (window.location.href = "/packages")}
                  className="mt-5 w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3 font-black shadow-[0_0_30px_rgba(168,85,247,0.45)] transition hover:scale-[1.02]"
                >
                  Pro авах
                </button>
                <button
                  onClick={() => setProPopup(false)}
                  className="mt-3 text-xs text-gray-400 hover:text-white"
                >
                  Хаах
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMPETITION REPLAY PAGE */}
      {selectedCompetition && (
        <div className="fixed inset-0 z-[90] overflow-y-auto bg-[#050505] text-white">
          <div className="sticky top-0 z-20 border-b border-white/10 bg-[#050505]/95 backdrop-blur">
            <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
              <button
                onClick={() => {
                  setSelectedCompetition("");
                  setSelectedCompetitionName("");
                  setCompetitionVideos([]);
                }}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg font-black hover:bg-white/15"
                aria-label="Буцах"
              >
                ←
              </button>
              <div className="min-w-0">
                <div className="truncate text-base font-black sm:text-lg">
                  {selectedCompetitionName}
                </div>
                <div className="text-[11px] text-white/40">Replay</div>
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-5xl px-3 pb-16 pt-4 sm:px-6">
            {competitionVideos.length === 0 ? (
              <div className="py-16 text-center text-sm text-white/40">
                Одоогоор replay байхгүй
              </div>
            ) : (
              <div className="grid grid-cols-2 items-start gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4">
                {competitionVideos.map((v) => (
                  <button
                    key={v._id}
                    onClick={() => openReplay(v.videoUrl, v.title)}
                    className="flex min-w-0 flex-col text-left"
                  >
                    {/* THUMBNAIL */}
                    <div className="group relative aspect-video w-full overflow-hidden rounded-lg bg-[#171717]">
                      <img
                        src={v.thumbnail}
                        alt={v.title}
                        className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    </div>

                    {/* TITLE */}
                    <div className="mt-2 min-h-[48px] line-clamp-3 text-[12px] font-medium leading-[1.35] text-white/90 sm:min-h-[57px] sm:text-sm">
                      {v.title}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* REPLAY PLAYER PAGE */}
      {replayOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-black text-white">
          <div className="sticky top-0 z-20 flex h-12 items-center border-b border-white/10 bg-black/95 px-3 backdrop-blur">
            <button
              onClick={() => {
                setReplayOpen(false);
                setReplayUrl("");
                setReplayTitle("");
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg font-black hover:bg-white/15"
              aria-label="Буцах"
            >
              ←
            </button>
          </div>

          <div className="mx-auto w-full max-w-5xl">
            <div className="relative aspect-video w-full bg-black">
              {replayUrl && (
                <VideoRenderer
                  url={replayUrl}
                  title={replayTitle || "Replay"}
                />
              )}
            </div>
            {replayTitle && (
              <div className="px-4 py-4 text-base font-bold leading-snug sm:text-lg">
                {replayTitle}
              </div>
            )}
          </div>
        </div>
      )}

      {/* LIVE PLAYER PAGE - login/pro behavior unchanged */}
      {playerOpen && activeMatch && (
        <div className="fixed inset-0 z-[110] overflow-y-auto bg-black text-white">
          <div className="sticky top-0 z-20 flex h-12 items-center border-b border-white/10 bg-black/95 px-3 backdrop-blur">
            <button
              onClick={() => {
                setPlayerOpen(false);
                setPlayerUrl("");
                setActiveMatch(null);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg font-black hover:bg-white/15"
              aria-label="Буцах"
            >
              ←
            </button>
          </div>

          <div className="mx-auto w-full max-w-5xl">
            <div className="relative aspect-video w-full bg-black">
              {playerUrl && (
                <VideoRenderer url={playerUrl} title="Live Player" />
              )}
            </div>

            <div className="px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <h1 className="text-base font-black leading-snug sm:text-xl">
                  {activeMatch.teamA} vs {activeMatch.teamB}
                </h1>
                {activeMatch.status === "live" && (
                  <span className="shrink-0 rounded bg-red-600 px-2 py-1 text-[10px] font-black">
                    LIVE
                  </span>
                )}
              </div>
              <div className="mt-1 text-[12px] text-white/45">
                {activeMatch.competition || "VolleyLive"} •{" "}
                {genderMN(activeMatch.gender)} • {activeMatch.time}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MatchCard({ match, onOpen }: { match: Match; onOpen: () => void }) {
  const isLive = match.status === "live";
  const isUpcoming = match.status === "upcoming";
  const isFinished = match.status === "finished";

  return (
    <button
      onClick={onOpen}
      disabled={isFinished}
      className={`w-[265px] shrink-0 text-left sm:w-[330px] ${isFinished ? "cursor-not-allowed opacity-55" : "cursor-pointer"}`}
    >
      <div className="group relative aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-[#111]">
        {match.coverImage ? (
          <img
            src={match.coverImage}
            alt={`${match.teamA} vs ${match.teamB}`}
            className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-black px-5 text-center text-xl font-black text-white/70">
            {match.teamA} vs {match.teamB}
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/10" />

        <div className="absolute left-2 top-2 flex items-center gap-2">
          {isLive && (
            <span
              className="
      relative flex items-center gap-1.5
      overflow-hidden
      rounded-md
      border border-red-500/40
      bg-red-600
      px-2.5 py-1
      text-[10px] font-black text-white
      shadow-[0_0_14px_rgba(239,68,68,0.55)]
    "
            >
              {/* soft moving glow */}
              <span className="absolute inset-0 animate-pulse bg-white/10" />

              {/* animated live dot */}
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>

              <span className="relative tracking-wide">LIVE</span>
            </span>
          )}
          {isUpcoming && (
            <span className="rounded-md bg-black/70 px-2 py-1 text-[10px] font-black text-amber-300 backdrop-blur">
              УДАХГҮЙ
            </span>
          )}
          {isFinished && (
            <span className="rounded-md bg-black/70 px-2 py-1 text-[10px] font-black text-white/60 backdrop-blur">
              ДУУССАН
            </span>
          )}
        </div>

        {/* <div className="absolute bottom-2 right-2 rounded-md bg-black/75 px-2.5 py-1.5 text-sm font-black tracking-wide backdrop-blur">
  {match.time}
</div> */}

        <div className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-md bg-black/75 px-2.5 py-1.5 text-sm font-black tracking-wide backdrop-blur">
          <Clock size={14} strokeWidth={2.5} />
          <span>{match.time}</span>
        </div>
      </div>

      <div className="mt-2.5 min-w-0">
        {/* TEAM NAME */}
        <div
          className="truncate text-sm font-black text-white sm:text-[15px]"
          title={`${match.teamA} vs ${match.teamB}`}
        >
          {match.teamA} <span className="text-white/35">vs</span> {match.teamB}
        </div>

        {/* COMPETITION / GENDER / DATE */}
        <div className="mt-1 flex min-w-0 items-center gap-1.5 whitespace-nowrap text-[11px] font-medium text-white/45">
          <span className="min-w-0 truncate">
            {match.competition || "VolleyLive"}
          </span>

          <span className="shrink-0">•</span>

          <span className="shrink-0">{genderMN(match.gender)}</span>

          <span className="shrink-0">•</span>

          <span className="shrink-0">{match.date}</span>
        </div>
      </div>
    </button>
  );
}
