// "use client";

// import { useEffect, useMemo, useRef, useState } from "react";
// import { Gem, Play, Clock, Eye } from "lucide-react";
// import { getDeviceId } from "@/src/lib/device";
// import HlsPlayer from "@/src/components/video/HlsPlayer";

// type MatchStatus = "live" | "upcoming" | "finished";
// type StatusFilter = "all" | MatchStatus;
// type MatchCategory = "international" | "leagues";

// interface Match {
//   _id: string;
//   date: string;
//   teamA: string;
//   teamB: string;
//   gender: string;
//   time: string;
//   status: MatchStatus;
//   liveUrl: string;
//   competition?: string;
//   coverImage?: string;
//   category?: MatchCategory;
//   // legacy fields - old data can stay in MongoDB, UI no longer uses them
//   logoA?: string;
//   logoB?: string;
// }

// interface Competition {
//   _id: string;
//   name: string;
//   logo: string;
//   category?: "international" | "leagues";
// }

// interface ReplayVideo {
//   _id: string;
//   title: string;
//   thumbnail: string;
//   videoUrl: string;
//   competitionId: string;
//   createdAt?: string;
// }

// function genderMN(g: string) {
//   if (g === "men") return "Эрэгтэй";
//   if (g === "women" || g === "woman") return "Эмэгтэй";
//   return g;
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

// function CloudflareViewerCount({ url }: { url: string }) {
//   const [count, setCount] = useState<number | null>(null);

//   useEffect(() => {
//     let cancelled = false;

//     const load = async () => {
//       try {
//         const res = await fetch(
//           `/api/stream/viewers?url=${encodeURIComponent(url)}`,
//           { cache: "no-store" },
//         );

//         if (!res.ok) throw new Error("Count unavailable");

//         const data = await res.json();

//         if (!cancelled) {
//           setCount(
//             typeof data.liveViewers === "number" ? data.liveViewers : null,
//           );
//         }
//       } catch {
//         if (!cancelled) setCount(null);
//       }
//     };

//     load();
//     const timer = window.setInterval(load, 15000);

//     return () => {
//       cancelled = true;
//       window.clearInterval(timer);
//     };
//   }, [url]);

//   if (count === null) return null;

//   return (
//     <div
//       className="
//       flex items-center gap-1.5
//       rounded-full bg-black/55
//       px-2.5 py-1
//       text-[10px] font-semibold
//       tabular-nums text-white
//       backdrop-blur-sm
//       sm:px-3 sm:py-1.5 sm:text-xs
//     "
//       title={`${count.toLocaleString("mn-MN")} үзэгч`}
//     >
//       <Eye className="h-3 w-3 sm:h-3.5 sm:w-3.5" />

//       <span>{count.toLocaleString("mn-MN")}</span>
//     </div>
//   );
// }

// // function VideoRenderer({ url, title }: { url: string; title: string }) {
// //   const type = getPlayerType(url);

// //   if (type === "iframe") {
// //     return (
// //       <iframe
// //         src={url}
// //         className="absolute inset-0 h-full w-full"
// //         allow="autoplay; fullscreen; picture-in-picture"
// //         allowFullScreen
// //         title={title}
// //       />
// //     );
// //   }

// //   return <HlsPlayer src={url} title={title} />;
// // }

// function getCloudflareHlsUrl(url: string): string | null {
//   try {
//     const parsed = new URL(url);

//     const isCloudflare =
//       parsed.hostname === "cloudflarestream.com" ||
//       parsed.hostname.endsWith(".cloudflarestream.com") ||
//       parsed.hostname === "videodelivery.net" ||
//       parsed.hostname.endsWith(".videodelivery.net");

//     if (!isCloudflare) return null;

//     const videoId = parsed.pathname.split("/").filter(Boolean)[0];

//     if (!videoId) return null;

//     parsed.pathname = `/${videoId}/manifest/video.m3u8`;

//     return parsed.toString();
//   } catch {
//     return null;
//   }
// }

// // function VideoRenderer({
// //   url,
// //   title,
// //   isLive = false,
// // }: {
// //   url: string;
// //   title: string;
// //   isLive?: boolean;
// // }) {
// //   const cloudflareUrl = getCloudflareHlsUrl(url);

// //   if (cloudflareUrl) {
// //     return <HlsPlayer src={cloudflareUrl} title={title} isLive={isLive} />;
// //   }

// //   const type = getPlayerType(url);

// //   if (type === "iframe") {
// //     return (
// //       <iframe
// //         src={url}
// //         className="absolute inset-0 h-full w-full"
// //         allow="autoplay; fullscreen; picture-in-picture"
// //         allowFullScreen
// //         title={title}
// //       />
// //     );
// //   }

// //   return <HlsPlayer src={url} title={title} isLive={isLive} />;
// // }

// function VideoRenderer({
//   url,
//   title,
//   isLive = false,
// }: {
//   url: string;
//   title: string;
//   isLive?: boolean;
// }) {
//   const cloudflareUrl = getCloudflareHlsUrl(url);

//   // CLOUDFLARE → VOLLEYLIVE PLAYER
//   if (cloudflareUrl) {
//     return (
//       <HlsPlayer
//         src={cloudflareUrl}
//         title={title}
//         isLive={isLive}
//         viewerOverlay={isLive ? <CloudflareViewerCount url={url} /> : undefined}
//       />
//     );
//   }

//   const type = getPlayerType(url);

//   // OTHER EXTERNAL PLAYERS
//   if (type === "iframe") {
//     return (
//       <iframe
//         src={url}
//         className="absolute inset-0 h-full w-full"
//         allow="autoplay; fullscreen; picture-in-picture"
//         allowFullScreen
//         title={title}
//       />
//     );
//   }

//   // HLS / MP4
//   return <HlsPlayer src={url} title={title} isLive={isLive} />;
// }

// export default function LivePage() {
//   const [matches, setMatches] = useState<Match[]>([]);
//   const [competitions, setCompetitions] = useState<Competition[]>([]);
//   const [latestVideos, setLatestVideos] = useState<ReplayVideo[]>([]);
//   const [competitionVideos, setCompetitionVideos] = useState<ReplayVideo[]>([]);
//   const [selectedCompetition, setSelectedCompetition] = useState<string>("");
//   const [selectedCompetitionName, setSelectedCompetitionName] = useState("");
//   const [disabledComps, setDisabledComps] = useState<Record<string, boolean>>(
//     {},
//   );
//   const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
//   const [categoryFilter, setCategoryFilter] =
//     useState<MatchCategory>("international");

//   const [loadingMatches, setLoadingMatches] = useState(true);

//   const [isPro, setIsPro] = useState(false);
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const [loadingAccess, setLoadingAccess] = useState(true);
//   const [proPopup, setProPopup] = useState(false);

//   const [replayOpen, setReplayOpen] = useState(false);
//   const [replayUrl, setReplayUrl] = useState("");
//   const [replayTitle, setReplayTitle] = useState("");

//   const [playerOpen, setPlayerOpen] = useState(false);
//   const [playerUrl, setPlayerUrl] = useState("");
//   const [activeMatch, setActiveMatch] = useState<Match | null>(null);

//   const competitionScrollRef = useRef<HTMLDivElement>(null);
//   const matchScrollRef = useRef<HTMLDivElement>(null);
//   const latestReplayScrollRef = useRef<HTMLDivElement>(null);

//   const [competitionCategory, setCompetitionCategory] = useState<
//     "international" | "leagues"
//   >("international");

//   const filteredCompetitions = useMemo(
//     () =>
//       competitions.filter(
//         (c) => (c.category || "international") === competitionCategory,
//       ),
//     [competitions, competitionCategory],
//   );

//   const scrollRow = (
//     ref: React.RefObject<HTMLDivElement | null>,
//     direction: "left" | "right",
//   ) => {
//     ref.current?.scrollBy({
//       left: direction === "left" ? -350 : 350,
//       behavior: "smooth",
//     });
//   };

//   const enableDragScroll = (
//     e: React.PointerEvent<HTMLDivElement>,
//     ref: React.RefObject<HTMLDivElement | null>,
//   ) => {
//     // mobile дээр native swipe хэвээр
//     if (e.pointerType === "touch") return;

//     const el = ref.current;
//     if (!el) return;

//     const startX = e.clientX;
//     const startScrollLeft = el.scrollLeft;

//     el.setPointerCapture(e.pointerId);

//     const handleMove = (moveEvent: PointerEvent) => {
//       const distance = moveEvent.clientX - startX;
//       el.scrollLeft = startScrollLeft - distance;
//     };

//     const handleEnd = () => {
//       el.removeEventListener("pointermove", handleMove);
//       el.removeEventListener("pointerup", handleEnd);
//       el.removeEventListener("pointercancel", handleEnd);
//     };

//     el.addEventListener("pointermove", handleMove);
//     el.addEventListener("pointerup", handleEnd);
//     el.addEventListener("pointercancel", handleEnd);
//   };

//   // useEffect(() => {
//   //   const loadPage = async () => {
//   //     try {
//   //       const [matchRes, competitionRes, replayRes] = await Promise.all([
//   //         fetch("/api/matches", { cache: "no-store" }),
//   //         fetch("/api/competitions", { cache: "no-store" }),
//   //         fetch("/api/replay", { cache: "no-store" }),
//   //       ]);

//   //       const matchData = await matchRes.json();
//   //       const competitionData = await competitionRes.json();
//   //       const replayData = await replayRes.json();

//   //       setMatches(Array.isArray(matchData) ? matchData : []);
//   //       setCompetitions(Array.isArray(competitionData) ? competitionData : []);

//   //       const allReplays: ReplayVideo[] = Array.isArray(replayData)
//   //         ? replayData
//   //         : [];
//   //       const sorted = [...allReplays].sort((a, b) => {
//   //         if (!a.createdAt || !b.createdAt) return 0;
//   //         return (
//   //           new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
//   //         );
//   //       });
//   //       setLatestVideos(sorted.slice(0, 10));
//   //     } catch {
//   //       setMatches([]);
//   //       setCompetitions([]);
//   //       setLatestVideos([]);
//   //     }
//   //   };

//   //   loadPage();
//   // }, []);

//   useEffect(() => {
//     const loadPage = async () => {
//       setLoadingMatches(true);
//       try {
//         const [matchRes, competitionRes, replayRes] = await Promise.all([
//           fetch("/api/matches", { cache: "no-store" }),
//           fetch("/api/competitions", { cache: "no-store" }),
//           fetch("/api/replay", { cache: "no-store" }),
//         ]);

//         const matchData = await matchRes.json();
//         const competitionData = await competitionRes.json();
//         const replayData = await replayRes.json();

//         setMatches(Array.isArray(matchData) ? matchData : []);
//         setCompetitions(Array.isArray(competitionData) ? competitionData : []);

//         // ==============================
//         // LATEST 10 REPLAY
//         // Хамгийн сүүлд нэмэгдсэнээс эхэлнэ
//         // ==============================
//         const allReplays: ReplayVideo[] = Array.isArray(replayData)
//           ? replayData
//           : [];

//         const latest10 = [...allReplays]
//           // createdAt байхгүй / хоосон бичлэгүүдийг бүр хасна
//           .filter((v) => {
//             if (!v.createdAt) return false;

//             const time = new Date(v.createdAt).getTime();
//             return !Number.isNaN(time);
//           })

//           // хамгийн сүүлд нэмэгдсэн нь эхэнд
//           .sort((a, b) => {
//             return (
//               new Date(b.createdAt!).getTime() -
//               new Date(a.createdAt!).getTime()
//             );
//           })

//           // зөвхөн хамгийн шинэ 10
//           .slice(0, 10);

//         setLatestVideos(latest10);
//       } catch (error) {
//         console.error("LIVE PAGE LOAD ERROR:", error);

//         setMatches([]);
//         setCompetitions([]);
//         setLatestVideos([]);
//       } finally {
//         setLoadingMatches(false);
//       }
//     };

//     loadPage();
//   }, []);

//   useEffect(() => {
//     const check = async () => {
//       try {
//         const deviceId = getDeviceId();
//         const res = await fetch("/api/auth/me", {
//           headers: { "x-device-id": deviceId },
//           cache: "no-store",
//         });
//         const data = await res.json();

//         if (data.forceLogout) {
//           window.location.href = "/login";
//           return;
//         }

//         if (!data.user) {
//           setIsLoggedIn(false);
//           setIsPro(false);
//           setLoadingAccess(false);
//           return;
//         }

//         setIsLoggedIn(true);
//         setIsPro(Boolean(data.isPro));
//         setLoadingAccess(false);
//       } catch {
//         setIsLoggedIn(false);
//         setIsPro(false);
//         setLoadingAccess(false);
//       }
//     };

//     check();
//   }, []);

//   const sortedMatches = useMemo(() => {
//     const order: Record<MatchStatus, number> = {
//       live: 0,
//       upcoming: 1,
//       finished: 2,
//     };

//     const getDateTime = (match: Match) => {
//       const date = match.date || "1970-01-01";
//       const time = match.time || "00:00";

//       return new Date(`${date}T${time}:00`).getTime();
//     };

//     return [...matches]
//       .filter((m) => {
//         const category = m.category || "international";

//         const categoryMatch = category === categoryFilter;

//         const statusMatch = statusFilter === "all" || m.status === statusFilter;

//         return categoryMatch && statusMatch;
//       })
//       .sort((a, b) => {
//         const statusDiff = order[a.status] - order[b.status];

//         if (statusDiff !== 0) return statusDiff;

//         return getDateTime(a) - getDateTime(b);
//       });
//   }, [matches, categoryFilter, statusFilter]);

//   const pickCompetition = async (competition: Competition) => {
//     if (disabledComps[competition._id]) return;

//     const res = await fetch(`/api/replay?competitionId=${competition._id}`, {
//       cache: "no-store",
//     });
//     const data: ReplayVideo[] = await res.json();

//     if (!Array.isArray(data) || data.length === 0) {
//       setDisabledComps((p) => ({ ...p, [competition._id]: true }));
//       return;
//     }

//     setSelectedCompetition(competition._id);
//     setSelectedCompetitionName(competition.name);
//     setCompetitionVideos(data);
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

//   const openMatch = (match: Match) => {
//     if (loadingAccess) return;

//     if (!isLoggedIn) {
//       window.location.href = "/login";
//       return;
//     }

//     if (!isPro) {
//       setProPopup(true);
//       return;
//     }

//     if (match.status === "finished" || !match.liveUrl) return;

//     setActiveMatch(match);
//     setPlayerUrl(match.liveUrl);
//     setPlayerOpen(true);
//   };

//   return (
//     <div className="min-h-screen bg-[#050505] text-white pb-20">
//       <div className="mx-auto w-full max-w-6xl px-4 pt-7 sm:px-6">
//         {!isPro && !loadingAccess && (
//           <div className="mb-5 rounded-2xl border border-violet-400/30 bg-gradient-to-r from-[#160b25] via-[#11091d] to-[#09060f] px-4 py-3 text-center text-[11px] font-bold tracking-wide text-violet-200 shadow-[0_0_25px_rgba(168,85,247,0.16)]">
//             <Gem className="mr-1 inline" size={12} /> Зөвхөн Pro эрхтэй
//             хэрэглэгч үзэх боломжтой
//           </div>
//         )}

//         {/* REPLAY COMPETITIONS */}
//         <section className="mb-7">
//           <div className="mb-3">
//             <h2 className="text-base font-black sm:text-lg">Тэмцээнүүд</h2>
//             <p className="mt-0.5 text-[11px] text-white/40">
//               Хажуу тийш гүйлгээд тэмцээнээ сонгоно уу
//             </p>
//           </div>

//           <div className="mb-4 flex w-full gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
//             {(
//               [
//                 ["international", "ОЛОН УЛС"],
//                 ["leagues", "ЛИГҮҮД"],
//               ] as const
//             ).map(([value, label]) => (
//               <button
//                 key={value}
//                 type="button"
//                 onClick={() => {
//                   setCompetitionCategory(value);
//                   competitionScrollRef.current?.scrollTo({
//                     left: 0,
//                     behavior: "smooth",
//                   });
//                 }}
//                 className={`relative flex-1 rounded-lg px-3 py-2.5 text-[11px] font-black transition-all sm:text-sm ${
//                   competitionCategory === value
//                     ? "bg-white text-black"
//                     : "text-white/45 hover:text-white"
//                 }`}
//               >
//                 {label}
//               </button>
//             ))}
//           </div>

//           <div className="relative">
//             {/* LEFT ARROW */}
//             <button
//               type="button"
//               onClick={() => scrollRow(competitionScrollRef, "left")}
//               className="
//       hidden sm:flex
//       absolute left-[-52px] top-[42px] z-20
//       h-11 w-11
//       items-center justify-center
//       rounded-full
//       border border-white/15
//       bg-[#0d0d0d]/90
//       text-2xl text-white
//       backdrop-blur
//       transition
//       hover:bg-white/10
//     "
//             >
//               ‹
//             </button>

//             {/* RIGHT ARROW */}
//             <button
//               type="button"
//               onClick={() => scrollRow(competitionScrollRef, "right")}
//               className="
//       hidden sm:flex
//       absolute right-[-52px] top-[42px] z-20
//       h-11 w-11
//       items-center justify-center
//       rounded-full
//       border border-white/15
//       bg-[#0d0d0d]/90
//       text-2xl text-white
//       backdrop-blur
//       transition
//       hover:bg-white/10
//     "
//             >
//               ›
//             </button>

//             {/* SCROLLER */}
//             <div
//               ref={competitionScrollRef}
//               className="
//       flex gap-3 overflow-x-auto pb-2
//       scroll-smooth
//       cursor-grab active:cursor-grabbing
//       select-none
//       [scrollbar-width:none]
//       [&::-webkit-scrollbar]:hidden
//     "
//             >
//               {filteredCompetitions.map((c) => {
//                 const disabled = disabledComps[c._id];
//                 const selected = selectedCompetition === c._id;

//                 return (
//                   <button
//                     key={c._id}
//                     onClick={() => pickCompetition(c)}
//                     disabled={disabled}
//                     className={`w-[145px] shrink-0 text-left transition sm:w-[175px] ${
//                       disabled ? "opacity-35" : "hover:-translate-y-0.5"
//                     }`}
//                   >
//                     <div
//                       className={`relative aspect-[16/9] overflow-hidden rounded-xl border bg-[#111] ${
//                         selected ? "border-cyan-400/70" : "border-white/10"
//                       }`}
//                     >
//                       <img
//                         src={c.logo}
//                         alt={c.name}
//                         className="absolute inset-0 h-full w-full object-cover"
//                       />

//                       <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
//                     </div>

//                     <div className="mt-1.5 truncate text-[11px] font-bold text-white/80">
//                       {c.name}
//                     </div>
//                   </button>
//                 );
//               })}
//             </div>
//           </div>
//         </section>

//         {/* FEATURED / MATCHES */}
//         <section>
//           {/* INTERNATIONAL / LEAGUES */}
//           {/* <div className="mb-5 flex w-full border-b border-white/15">
//   {(
//     [
//       ["international", "ОЛОН УЛС"],
//       ["leagues", "ЛИГҮҮД"],
//     ] as const
//   ).map(([value, label]) => (
//     <button
//       key={value}
//       type="button"
//       onClick={() => {
//         setCategoryFilter(value);
//         setStatusFilter("all");
//         matchScrollRef.current?.scrollTo({
//           left: 0,
//           behavior: "smooth",
//         });
//       }}
//       className={`
//         relative flex-1
//         bg-transparent
//         px-3 py-3.5
//         text-center text-xs font-black
//         sm:text-sm
//         transition-colors duration-200
//         ${
//           categoryFilter === value
//             ? "text-[#ff3b85]"
//             : "text-white/50 hover:text-white/80"
//         }
//       `}
//     >
//       {label}

//       {categoryFilter === value && (
//         <span
//           className="
//             absolute bottom-0 left-0
//             h-[3px] w-full
//             bg-[#ff3b85]
//           "
//         />
//       )}
//     </button>
//   ))}
// </div> */}

//           <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
//             <div>
//               <h1 className="text-xl font-black tracking-tight sm:text-2xl">
//                 Шууд
//               </h1>
//               <p className="text-[11px] text-white/40">
//                 Шууд болон удахгүй эхлэх тоглолтууд
//               </p>
//             </div>

//             <div className="flex items-center gap-2">
//               {/* ОДООГИЙН FILTER */}
//               <div className="flex gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
//                 {(
//                   [
//                     ["all", "Бүгд"],
//                     ["live", "LIVE"],
//                     ["upcoming", "Удахгүй"],
//                     ["finished", "Дууссан"],
//                   ] as const
//                 ).map(([value, label]) => (
//                   <button
//                     key={value}
//                     onClick={() => setStatusFilter(value)}
//                     className={`rounded-lg px-3 py-1.5 text-[10px] font-black transition ${
//                       statusFilter === value
//                         ? value === "live"
//                           ? "bg-red-600 text-white"
//                           : "bg-white text-black"
//                         : "text-white/45 hover:text-white"
//                     }`}
//                   >
//                     {label}
//                   </button>
//                 ))}
//               </div>
//             </div>
//           </div>

// {sortedMatches.length === 0 ? (
//   <div className="mb-5 flex min-h-[170px] flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] py-8">

//     {/* ROTATING LOADING */}
//     <div className="relative mb-4 h-12 w-12">
//       <div className="absolute inset-0 rounded-full border-[3px] border-white/[0.07]" />

//       <div className="absolute inset-0 animate-[spin_1.2s_linear_infinite] rounded-full border-[3px] border-transparent border-r-violet-600 border-t-violet-400 motion-reduce:animate-none" />
//     </div>

//     {/* EMPTY TEXT */}
//     <p className="text-[13px] font-medium text-white/60">
//       {loadingMatches
//         ? ""
//         : "Одоогоор тоглолт байхгүй"}
//     </p>

//   </div>
// ) : (
//             <div className="relative">
//               {/* LEFT ARROW */}
//               <button
//                 type="button"
//                 onClick={() => scrollRow(matchScrollRef, "left")}
//                 className="
//       hidden sm:flex
//       absolute left-[-58px] top-[95px] z-20
//       h-12 w-12
//       items-center justify-center
//       rounded-full
//       border border-white/15
//       bg-[#0d0d0d]/90
//       text-3xl text-white
//       backdrop-blur
//       transition
//       hover:bg-white/10
//     "
//               >
//                 ‹
//               </button>

//               {/* RIGHT ARROW */}
//               <button
//                 type="button"
//                 onClick={() => scrollRow(matchScrollRef, "right")}
//                 className="
//       hidden sm:flex
//       absolute right-[-58px] top-[95px] z-20
//       h-12 w-12
//       items-center justify-center
//       rounded-full
//       border border-white/15
//       bg-[#0d0d0d]/90
//       text-3xl text-white
//       backdrop-blur
//       transition
//       hover:bg-white/10
//     "
//               >
//                 ›
//               </button>

//               <div
//                 ref={matchScrollRef}
//                 className="
//       flex gap-4 overflow-x-auto pb-4
//       scroll-smooth
//       cursor-grab active:cursor-grabbing
//       select-none
//       [scrollbar-width:none]
//       [&::-webkit-scrollbar]:hidden
//     "
//               >
//                 {sortedMatches.map((m) => (
//                   <MatchCard
//                     key={m._id}
//                     match={m}
//                     onOpen={() => openMatch(m)}
//                   />
//                 ))}
//               </div>
//             </div>
//           )}
//         </section>

//         {/* LATEST REPLAY - competition selection no longer replaces this section */}
//         <section className="">
//           <div className="mb-3">
//             <h2 className="text-lg font-black">Нөхөж үзэх</h2>
//             <p className="text-[11px] text-white/40">
//               Хамгийн сүүлд нэмэгдсэн бичлэгүүд
//             </p>
//           </div>

//           {latestVideos.length === 0 ? (
//             <div className="rounded-2xl border border-white/10 bg-white/[0.03] py-10 text-center text-sm text-white/40">
//               Одоогоор replay байхгүй
//             </div>
//           ) : (
//             <div className="relative">
//               {/* LEFT */}
//               <button
//                 type="button"
//                 onClick={() => scrollRow(latestReplayScrollRef, "left")}
//                 className="
//       hidden sm:flex
//       absolute left-[-58px] top-[70px] z-20
//       h-12 w-12
//       items-center justify-center
//       rounded-full
//       border border-white/15
//       bg-[#0d0d0d]/90
//       text-3xl text-white
//       backdrop-blur
//       transition
//       hover:bg-white/10
//     "
//               >
//                 ‹
//               </button>

//               {/* RIGHT */}
//               <button
//                 type="button"
//                 onClick={() => scrollRow(latestReplayScrollRef, "right")}
//                 className="
//       hidden sm:flex
//       absolute right-[-58px] top-[70px] z-20
//       h-12 w-12
//       items-center justify-center
//       rounded-full
//       border border-white/15
//       bg-[#0d0d0d]/90
//       text-3xl text-white
//       backdrop-blur
//       transition
//       hover:bg-white/10
//     "
//               >
//                 ›
//               </button>

//               <div
//                 ref={latestReplayScrollRef}
//                 className="
//       flex gap-4 overflow-x-auto pb-3
//       scroll-smooth
//       cursor-grab active:cursor-grabbing
//       select-none
//       [scrollbar-width:none]
//       [&::-webkit-scrollbar]:hidden
//     "
//               >
//                 {latestVideos.slice(0, 10).map((v) => (
//                   <button
//                     key={v._id}
//                     onClick={() => openReplay(v.videoUrl, v.title)}
//                     className="flex w-[230px] shrink-0 flex-col text-left sm:w-[280px]"
//                   >
//                     {/* IMAGE */}
//                     <div className="group relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black">
//                       <img
//                         src={v.thumbnail}
//                         alt={v.title}
//                         className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
//                       />

//                       <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

//                       <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-[10px] font-black">
//                         <Play size={11} fill="currentColor" />
//                         REPLAY
//                       </div>
//                     </div>

//                     {/* TITLE */}
//                     <div className="mt-2 min-h-[40px] line-clamp-2 text-sm font-bold leading-5 text-white/90">
//                       {v.title}
//                     </div>
//                   </button>
//                 ))}
//               </div>
//             </div>
//           )}
//         </section>
//       </div>

//       {/* PRO POPUP - same behavior */}
//       {proPopup && (
//         <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
//           <div className="relative w-[320px]">
//             <div className="absolute -inset-1 rounded-[30px] bg-gradient-to-r from-violet-600 via-fuchsia-500 to-purple-600 opacity-40 blur-xl" />
//             <div className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[#070b18] p-6 text-center shadow-[0_0_60px_rgba(124,58,237,0.25)]">
//               <div className="absolute -left-20 -top-20 h-52 w-52 rounded-full bg-purple-600/30 blur-3xl" />
//               <div className="absolute -bottom-24 -right-24 h-52 w-52 rounded-full bg-emerald-400/20 blur-3xl" />
//               <div className="relative">
//                 <div className="text-2xl font-black">Pro эрх шаардлагатай</div>
//                 <div className="mt-2 text-sm text-white/60">
//                   Үзэхийн тулд эрх сунгана уу
//                 </div>
//                 <button
//                   onClick={() => (window.location.href = "/packages")}
//                   className="mt-5 w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3 font-black shadow-[0_0_30px_rgba(168,85,247,0.45)] transition hover:scale-[1.02]"
//                 >
//                   Pro авах
//                 </button>
//                 <button
//                   onClick={() => setProPopup(false)}
//                   className="mt-3 text-xs text-gray-400 hover:text-white"
//                 >
//                   Хаах
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* COMPETITION REPLAY PAGE */}
//       {selectedCompetition && (
//         <div className="fixed inset-0 z-[90] overflow-y-auto bg-[#050505] text-white">
//           <div className="sticky top-0 z-20 border-b border-white/10 bg-[#050505]/95 backdrop-blur">
//             <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
//               <button
//                 onClick={() => {
//                   setSelectedCompetition("");
//                   setSelectedCompetitionName("");
//                   setCompetitionVideos([]);
//                 }}
//                 className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg font-black hover:bg-white/15"
//                 aria-label="Буцах"
//               >
//                 ←
//               </button>
//               <div className="min-w-0">
//                 <div className="truncate text-base font-black sm:text-lg">
//                   {selectedCompetitionName}
//                 </div>
//                 <div className="text-[11px] text-white/40">Replay</div>
//               </div>
//             </div>
//           </div>

//           <div className="mx-auto w-full max-w-5xl px-3 pb-16 pt-4 sm:px-6">
//             {competitionVideos.length === 0 ? (
//               <div className="py-16 text-center text-sm text-white/40">
//                 Одоогоор replay байхгүй
//               </div>
//             ) : (
//               <div className="grid grid-cols-2 items-start gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4">
//                 {competitionVideos.map((v) => (
//                   <button
//                     key={v._id}
//                     onClick={() => openReplay(v.videoUrl, v.title)}
//                     className="flex min-w-0 flex-col text-left"
//                   >
//                     {/* THUMBNAIL */}
//                     <div className="group relative aspect-video w-full overflow-hidden rounded-lg bg-[#171717]">
//                       <img
//                         src={v.thumbnail}
//                         alt={v.title}
//                         className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
//                       />
//                     </div>

//                     {/* TITLE */}
//                     <div className="mt-2 min-h-[48px] line-clamp-3 text-[12px] font-medium leading-[1.35] text-white/90 sm:min-h-[57px] sm:text-sm">
//                       {v.title}
//                     </div>
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* REPLAY PLAYER PAGE */}
//       {replayOpen && (
//         <div className="fixed inset-0 z-[100] overflow-y-auto bg-black text-white">
//           <div className="sticky top-0 z-20 flex h-12 items-center border-b border-white/10 bg-black/95 px-3 backdrop-blur">
//             <button
//               onClick={() => {
//                 setReplayOpen(false);
//                 setReplayUrl("");
//                 setReplayTitle("");
//               }}
//               className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg font-black hover:bg-white/15"
//               aria-label="Буцах"
//             >
//               ←
//             </button>
//           </div>

//           <div className="mx-auto w-full max-w-5xl">
//             <div className="relative aspect-video w-full bg-black">
//               {replayUrl && (
//                 <VideoRenderer
//                   url={replayUrl}
//                   title={replayTitle || "Replay"}
//                 />
//               )}
//             </div>
//             {replayTitle && (
//               <div className="px-4 py-4 text-base font-bold leading-snug sm:text-lg">
//                 {replayTitle}
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* LIVE PLAYER PAGE - login/pro behavior unchanged */}

//       {/* LIVE PLAYER PAGE - login/pro behavior unchanged */}
//       {playerOpen && activeMatch && (
//         <div className="fixed inset-0 z-[110] overflow-y-auto bg-black text-white">
//           {/* HEADER */}
//           <div className="sticky top-0 z-20 flex h-12 items-center justify-between border-b border-white/10 bg-black/95 px-3 backdrop-blur">
//             {/* BACK BUTTON */}
//             <button
//               onClick={() => {
//                 setPlayerOpen(false);
//                 setPlayerUrl("");
//                 setActiveMatch(null);
//               }}
//               className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg font-black hover:bg-white/15"
//               aria-label="Буцах"
//             >
//               ←
//             </button>

//             {/* CLOUDFLARE VIEWER COUNT */}
//             {/* {playerUrl && /cloudflarestream\.com/i.test(playerUrl) && (
//               <CloudflareViewerCount url={playerUrl} />
//             )} */}
//           </div>

//           {/* PLAYER */}
//           <div className="mx-auto w-full max-w-5xl">
//             {playerUrl && (
//               <div className="relative aspect-video w-full bg-black">
//                 {/* <VideoRenderer url={playerUrl} title="Live Player" /> */}
//                 <VideoRenderer
//                   url={playerUrl}
//                   title="Live Player"
//                   isLive={activeMatch.status === "live"}
//                 />
//               </div>
//             )}

//             {/* MATCH INFO */}
//             <div className="px-4 py-4">
//               <div className="flex items-start justify-between gap-3">
//                 <h1 className="text-base font-black leading-snug sm:text-xl">
//                   {activeMatch.teamA} vs {activeMatch.teamB}
//                 </h1>

//                 {activeMatch.status === "live" && (
//                   <span className="shrink-0 rounded bg-red-600 px-2 py-1 text-[10px] font-black">
//                     LIVE
//                   </span>
//                 )}
//               </div>

//               <div className="mt-1 text-[12px] text-white/45">
//                 {activeMatch.competition || "VolleyLive"} •{" "}
//                 {genderMN(activeMatch.gender)} • {activeMatch.time}
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// function MatchCard({ match, onOpen }: { match: Match; onOpen: () => void }) {
//   const isLive = match.status === "live";
//   const isUpcoming = match.status === "upcoming";
//   const isFinished = match.status === "finished";

//   return (
//     <button
//       onClick={onOpen}
//       disabled={isFinished}
//       className={`w-[265px] shrink-0 text-left sm:w-[330px] ${isFinished ? "cursor-not-allowed opacity-55" : "cursor-pointer"}`}
//     >
//       <div className="group relative aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-[#111]">
//         {match.coverImage ? (
//           <img
//             src={match.coverImage}
//             alt={`${match.teamA} vs ${match.teamB}`}
//             className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
//           />
//         ) : (
//           <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-black px-5 text-center text-xl font-black text-white/70">
//             {match.teamA} vs {match.teamB}
//           </div>
//         )}

//         <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/10" />

//         <div className="absolute left-2 top-2 flex items-center gap-2">
//           {isLive && (
//             <span
//               className="
//       relative flex items-center gap-1.5
//       overflow-hidden
//       rounded-md
//       border border-red-500/40
//       bg-red-600
//       px-2.5 py-1
//       text-[10px] font-black text-white
//       shadow-[0_0_14px_rgba(239,68,68,0.55)]
//     "
//             >
//               {/* soft moving glow */}
//               <span className="absolute inset-0 animate-pulse bg-white/10" />

//               {/* animated live dot */}
//               <span className="relative flex h-2 w-2">
//                 <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-70" />
//                 <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
//               </span>

//               <span className="relative tracking-wide">LIVE</span>
//             </span>
//           )}
//           {isUpcoming && (
//             <span className="rounded-md bg-black/70 px-2 py-1 text-[10px] font-black text-amber-300 backdrop-blur">
//               УДАХГҮЙ
//             </span>
//           )}
//           {isFinished && (
//             <span className="rounded-md bg-black/70 px-2 py-1 text-[10px] font-black text-white/60 backdrop-blur">
//               ДУУССАН
//             </span>
//           )}
//         </div>

//         {/* <div className="absolute bottom-2 right-2 rounded-md bg-black/75 px-2.5 py-1.5 text-sm font-black tracking-wide backdrop-blur">
//   {match.time}
// </div> */}

//         <div className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-md bg-black/75 px-2.5 py-1.5 text-sm font-black tracking-wide backdrop-blur">
//           <Clock size={14} strokeWidth={2.5} />
//           <span>{match.time}</span>
//         </div>
//       </div>

//       <div className="mt-2.5 min-w-0">
//         {/* TEAM NAME */}
//         <div
//           className="truncate text-sm font-black text-white sm:text-[15px]"
//           title={`${match.teamA} vs ${match.teamB}`}
//         >
//           {match.teamA} <span className="text-white/35">vs</span> {match.teamB}
//         </div>

//         {/* COMPETITION / GENDER / DATE */}
//         <div className="mt-1 flex min-w-0 items-center gap-1.5 whitespace-nowrap text-[11px] font-medium text-white/45">
//           <span className="min-w-0 truncate">
//             {match.competition || "VolleyLive"}
//           </span>

//           <span className="shrink-0">•</span>

//           <span className="shrink-0">{genderMN(match.gender)}</span>

//           <span className="shrink-0">•</span>

//           <span className="shrink-0">{match.date}</span>
//         </div>
//       </div>
//     </button>
//   );
// }

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Gem, Play, Clock, Eye } from "lucide-react";
import { getDeviceId } from "@/src/lib/device";
import HlsPlayer from "@/src/components/video/HlsPlayer";

type MatchStatus = "live" | "upcoming" | "finished";
type StatusFilter = "all" | MatchStatus;
type MatchCategory = "international" | "leagues";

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
  category?: MatchCategory;
  // legacy fields - old data can stay in MongoDB, UI no longer uses them
  logoA?: string;
  logoB?: string;
}

interface Competition {
  _id: string;
  name: string;
  logo: string;
  category?: "international" | "leagues";
  order?: number;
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

function CloudflareViewerCount({ url }: { url: string }) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(
          `/api/stream/viewers?url=${encodeURIComponent(url)}`,
          { cache: "no-store" },
        );

        if (!res.ok) throw new Error("Count unavailable");

        const data = await res.json();

        if (!cancelled) {
          setCount(
            typeof data.liveViewers === "number" ? data.liveViewers : null,
          );
        }
      } catch {
        if (!cancelled) setCount(null);
      }
    };

    load();
    const timer = window.setInterval(load, 15000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [url]);

  if (count === null) return null;

  return (
    <div
      className="
      flex items-center gap-1.5
      rounded-full bg-black/55
      px-2.5 py-1
      text-[10px] font-semibold
      tabular-nums text-white
      backdrop-blur-sm
      sm:px-3 sm:py-1.5 sm:text-xs
    "
      title={`${count.toLocaleString("mn-MN")} үзэгч`}
    >
      <Eye className="h-3 w-3 sm:h-3.5 sm:w-3.5" />

      <span>{count.toLocaleString("mn-MN")}</span>
    </div>
  );
}

// function VideoRenderer({ url, title }: { url: string; title: string }) {
//   const type = getPlayerType(url);

//   if (type === "iframe") {
//     return (
//       <iframe
//         src={url}
//         className="absolute inset-0 h-full w-full"
//         allow="autoplay; fullscreen; picture-in-picture"
//         allowFullScreen
//         title={title}
//       />
//     );
//   }

//   return <HlsPlayer src={url} title={title} />;
// }

function getCloudflareHlsUrl(url: string): string | null {
  try {
    const parsed = new URL(url);

    const isCloudflare =
      parsed.hostname === "cloudflarestream.com" ||
      parsed.hostname.endsWith(".cloudflarestream.com") ||
      parsed.hostname === "videodelivery.net" ||
      parsed.hostname.endsWith(".videodelivery.net");

    if (!isCloudflare) return null;

    const videoId = parsed.pathname.split("/").filter(Boolean)[0];

    if (!videoId) return null;

    parsed.pathname = `/${videoId}/manifest/video.m3u8`;

    return parsed.toString();
  } catch {
    return null;
  }
}

// function VideoRenderer({
//   url,
//   title,
//   isLive = false,
// }: {
//   url: string;
//   title: string;
//   isLive?: boolean;
// }) {
//   const cloudflareUrl = getCloudflareHlsUrl(url);

//   if (cloudflareUrl) {
//     return <HlsPlayer src={cloudflareUrl} title={title} isLive={isLive} />;
//   }

//   const type = getPlayerType(url);

//   if (type === "iframe") {
//     return (
//       <iframe
//         src={url}
//         className="absolute inset-0 h-full w-full"
//         allow="autoplay; fullscreen; picture-in-picture"
//         allowFullScreen
//         title={title}
//       />
//     );
//   }

//   return <HlsPlayer src={url} title={title} isLive={isLive} />;
// }

function VideoRenderer({
  url,
  title,
  isLive = false,
}: {
  url: string;
  title: string;
  isLive?: boolean;
}) {
  const cloudflareUrl = getCloudflareHlsUrl(url);

  // CLOUDFLARE → VOLLEYLIVE PLAYER
  if (cloudflareUrl) {
    return (
      <HlsPlayer
        src={cloudflareUrl}
        title={title}
        isLive={isLive}
        viewerOverlay={isLive ? <CloudflareViewerCount url={url} /> : undefined}
      />
    );
  }

  const type = getPlayerType(url);

  // OTHER EXTERNAL PLAYERS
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

  // HLS / MP4
  return <HlsPlayer src={url} title={title} isLive={isLive} />;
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
  const [categoryFilter, setCategoryFilter] =
    useState<MatchCategory>("international");

  const [loadingMatches, setLoadingMatches] = useState(true);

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

  const [competitionCategory, setCompetitionCategory] = useState<
    "international" | "leagues"
  >("international");

  const filteredCompetitions = useMemo(
    () =>
      competitions
        .filter((c) => (c.category || "international") === competitionCategory)
        .sort((a, b) => {
          const order = (n?: number) =>
            Number.isInteger(n) && Number(n) >= 1 && Number(n) <= 999999
              ? Number(n)
              : 999;
          return order(a.order) - order(b.order);
        }),
    [competitions, competitionCategory],
  );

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
      setLoadingMatches(true);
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
      } finally {
        setLoadingMatches(false);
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
      .filter((m) => {
        const category = m.category || "international";

        const categoryMatch = category === categoryFilter;

        const statusMatch = statusFilter === "all" || m.status === statusFilter;

        return categoryMatch && statusMatch;
      })
      .sort((a, b) => {
        const statusDiff = order[a.status] - order[b.status];

        if (statusDiff !== 0) return statusDiff;

        return getDateTime(a) - getDateTime(b);
      });
  }, [matches, categoryFilter, statusFilter]);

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
          <div className="mb-3">
            <h2 className="text-base font-black sm:text-lg">Тэмцээнүүд</h2>
            <p className="mt-0.5 text-[11px] text-white/40">
              Хажуу тийш гүйлгээд тэмцээнээ сонгоно уу
            </p>
          </div>

          <div className="mb-4 flex w-full gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            {(
              [
                ["international", "ОЛОН УЛС"],
                ["leagues", "ЛИГҮҮД"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setCompetitionCategory(value);
                  competitionScrollRef.current?.scrollTo({
                    left: 0,
                    behavior: "smooth",
                  });
                }}
                className={`relative flex-1 rounded-lg px-3 py-2.5 text-[11px] font-black transition-all sm:text-sm ${
                  competitionCategory === value
                    ? "bg-white text-black"
                    : "text-white/45 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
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
              {filteredCompetitions.map((c) => {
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
          {/* INTERNATIONAL / LEAGUES */}
          {/* <div className="mb-5 flex w-full border-b border-white/15">
  {(
    [
      ["international", "ОЛОН УЛС"],
      ["leagues", "ЛИГҮҮД"],
    ] as const
  ).map(([value, label]) => (
    <button
      key={value}
      type="button"
      onClick={() => {
        setCategoryFilter(value);
        setStatusFilter("all");
        matchScrollRef.current?.scrollTo({
          left: 0,
          behavior: "smooth",
        });
      }}
      className={`
        relative flex-1
        bg-transparent
        px-3 py-3.5
        text-center text-xs font-black
        sm:text-sm
        transition-colors duration-200
        ${
          categoryFilter === value
            ? "text-[#ff3b85]"
            : "text-white/50 hover:text-white/80"
        }
      `}
    >
      {label}

      {categoryFilter === value && (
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
</div> */}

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
            <div className="mb-5 flex min-h-[170px] flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] py-8">
              {/* ROTATING LOADING */}
              <div className="relative mb-4 h-12 w-12">
                <div className="absolute inset-0 rounded-full border-[3px] border-white/[0.07]" />

                <div className="absolute inset-0 animate-[spin_1.2s_linear_infinite] rounded-full border-[3px] border-transparent border-r-violet-600 border-t-violet-400 motion-reduce:animate-none" />
              </div>

              {/* EMPTY TEXT */}
              <p className="text-[13px] font-medium text-white/60">
                {loadingMatches ? "" : "Одоогоор тоглолт байхгүй"}
              </p>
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
        <section className="">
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

      {/* LIVE PLAYER PAGE - login/pro behavior unchanged */}
      {playerOpen && activeMatch && (
        <div className="fixed inset-0 z-[110] overflow-y-auto bg-black text-white">
          {/* HEADER */}
          <div className="sticky top-0 z-20 flex h-12 items-center justify-between border-b border-white/10 bg-black/95 px-3 backdrop-blur">
            {/* BACK BUTTON */}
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

            {/* CLOUDFLARE VIEWER COUNT */}
            {/* {playerUrl && /cloudflarestream\.com/i.test(playerUrl) && (
              <CloudflareViewerCount url={playerUrl} />
            )} */}
          </div>

          {/* PLAYER */}
          <div className="mx-auto w-full max-w-5xl">
            {playerUrl && (
              <div className="relative aspect-video w-full bg-black">
                {/* <VideoRenderer url={playerUrl} title="Live Player" /> */}
                <VideoRenderer
                  url={playerUrl}
                  title="Live Player"
                  isLive={activeMatch.status === "live"}
                />
              </div>
            )}

            {/* MATCH INFO */}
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
