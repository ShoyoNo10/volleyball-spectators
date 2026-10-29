// "use client";

// import { useEffect, useState } from "react";
// import { useParams } from "next/navigation";
// import { Heart } from "lucide-react";

// /* ================= TYPES ================= */

// interface Stats {
//   totalPoints: number;
//   avgByMatch: number;
//   attackPoints: number;
//   attackEfficiency: number;
//   blockPoints: number;
//   blockSuccess: number;
//   servePoints: number;
// }

// type Handedness = "right" | "left";

// type AchievementEntry = {
//   year?: number | string;
//   medals?: string[];
//   trophies?: string[];
//   note?: string;
// };

// type AchievementGroup = {
//   competition?: string;
//   entries?: AchievementEntry[];
// };

// interface Player {
//   _id: string;
//   number: number;
//   name: string;
//   position: string;
//   nationality: string;
//   birthDate: string; // "YYYY-MM-DD" эсвэл "YYYY-MM" гэх мэт байж болно
//   height: number;
//   avatarUrl: string;

//   likes?: number;
//   likedBy?: string[];
//   stats?: Partial<Stats>; // 👈 stats optional

//   // ✅ NEW (optional) fields for tabs
//   handedness?: Handedness;
//   nationalTeamFromYear?: number; // шигшээд орсон он
//   nationalTeamToYear?: number; // одоо хүртэл тоглож байвал хоосон байж болно
//   spikeHeight?: number; // довтолгооны өндөр (cm)
//   blockHeight?: number; // хаалтны өндөр (cm)
//   achievements?: AchievementGroup[];
// }

// /* ================= HELPERS ================= */

// const defaultStats: Stats = {
//   totalPoints: 0,
//   avgByMatch: 0,
//   attackPoints: 0,
//   attackEfficiency: 0,
//   blockPoints: 0,
//   blockSuccess: 0,
//   servePoints: 0,
// };

// function toDateSafe(input?: string): Date | null {
//   if (!input) return null;
//   // allow "YYYY-MM" -> "YYYY-MM-01"
//   const normalized = /^\d{4}-\d{2}$/.test(input) ? `${input}-01` : input;

//   const d = new Date(normalized);
//   if (Number.isNaN(d.getTime())) return null;
//   return d;
// }

// function calcAge(birthDate?: string): number | null {
//   const d = toDateSafe(birthDate);
//   if (!d) return null;

//   const now = new Date();
//   let age = now.getFullYear() - d.getFullYear();

//   const m = now.getMonth() - d.getMonth();
//   if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;

//   return age >= 0 ? age : null;
// }

// function formatHand(h?: Handedness) {
//   if (h === "right") return "Баруун";
//   if (h === "left") return "Зүүн";
//   return "-";
// }

// function fmtYearRange(from?: number, to?: number) {
//   if (!from && !to) return "-";
//   if (from && !to) return `${from}`;
//   if (!from && to) return `- ${to}`;
//   return `${from} - ${to}`;
// }

// /* ================= COMPONENT ================= */

// type TabKey = "stats" | "achievements" | "general";

// export default function PlayerPage() {
//   const params = useParams();
//   const raw = params?.playerId;
//   const playerId =
//     typeof raw === "string" ? raw : Array.isArray(raw) ? raw[0] : null;

//   const [player, setPlayer] = useState<Player | null>(null);
//   const [loading, setLoading] = useState<boolean>(true);

//   const [likeCount, setLikeCount] = useState(0);
//   const [liked, setLiked] = useState(false);

//   const [tab, setTab] = useState<TabKey>("stats");

//   const getDeviceId = () => {
//     const k = "deviceId";
//     let v = localStorage.getItem(k);
//     if (!v) {
//       v = crypto.randomUUID();
//       localStorage.setItem(k, v);
//     }
//     return v;
//   };

//   useEffect(() => {
//     if (!playerId) return;

//     const load = async (): Promise<void> => {
//       try {
//         const res = await fetch(
//           `/api/players?playerId=${encodeURIComponent(playerId)}`,
//           { cache: "no-store" },
//         );

//         if (!res.ok) {
//           setPlayer(null);
//           return;
//         }

// const data: unknown = await res.json();

// if (!data) {
//   setPlayer(null);
//   return;
// }

// const p = data as Player;
// setPlayer(p);

// const deviceId = getDeviceId();

// setLikeCount(p.likes ?? 0);
// setLiked((p.likedBy ?? []).includes(deviceId));
//       } catch (err) {
//         console.error("LOAD PLAYER ERROR:", err);
//         setPlayer(null);
//       } finally {
//         setLoading(false);
//       }
//     };

//     load();
//   }, [playerId]);

//   if (loading) {
//     return (
//       <div className="p-6 text-center text-gray-400">Loading player...</div>
//     );
//   }

//   if (!player) {
//     return <div className="p-6 text-center text-red-500">Player not found</div>;
//   }

//   // 🔥 SAFE STATS
//   const s: Stats = {
//     ...defaultStats,
//     ...(player.stats || {}),
//   };

//   const age = calcAge(player.birthDate);

//   const toggleLike = async () => {
//     if (!player?._id) return;

//     const deviceId = getDeviceId();
//     const wasLiked = liked;

//     // optimistic update
//     setLiked(!wasLiked);
//     setLikeCount((c) => (wasLiked ? Math.max(0, c - 1) : c + 1));

//     try {
//       const res = await fetch("/api/players/like", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ playerId: player._id, deviceId }),
//       });

//       if (!res.ok) throw new Error("Like failed");

//       const out = (await res.json()) as { likes: number; liked: boolean };
//       setLikeCount(out.likes);
//       setLiked(out.liked);
//     } catch (e) {
//       // rollback
//       setLiked(wasLiked);
//       setLikeCount((c) => (wasLiked ? c + 1 : Math.max(0, c - 1)));
//     }
//   };

//   const achievements = player.achievements ?? [];

//   return (
//     <div className="bg-[#0b0f19] text-white p-4 mb-15">
//       <div
//         className="
//           max-w-5xl mx-auto
//           grid grid-cols-1
//           lg:grid-cols-[380px_1fr]
//           gap-6 relative
//         "
//       >
//         {/* LEFT — PROFILE */}
//         <div
//           className="
//             text-center
//             lg:bg-[#0f1629]
//             lg:border lg:border-white/10
//             lg:rounded-2xl
//             lg:p-6
//             lg:shadow-xl
//           "
//         >
//           <img
//             src={player.avatarUrl || "/user.png"}
//             alt={player.name}
//             className="
//               w-32 h-32
//               rounded-full
//               border border-black
//               bg-black
//               mx-auto
//               object-cover
//               lg:border-4
//               lg:border-red-500/40
//               lg:shadow-lg
//             "
//           />

//           <div className="text-red-500 text-4xl font-bold mt-3">
//             {player.number}
//           </div>

//           <h1 className="text-2xl font-bold mt-1">
//             {player.name.toUpperCase()}
//           </h1>

//           <button
//             onClick={toggleLike}
//             className={`
//               inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold
//               border border-white/10 absolute right-1 top-1 md:left-4 md:top-4 md:w-fit
//               ${
//                 liked
//                   ? "bg-[#121826] text-white"
//                   : "bg-[#121826] text-gray-200 hover:bg-[#182033]"
//               }
//             `}
//           >
//             <Heart
//               className={liked ? "fill-red-500 text-red-500" : "text-white"}
//               size={16}
//             />
//             {/* <span>{liked ? "" : ""}</span> */}
//             <span className="text-white/70">•</span>
//             <span className="text-white">{likeCount}</span>
//           </button>

//           {/* BIO */}
//           <div className="grid grid-cols-2 gap-3 my-4 text-sm">
//             <Info label="Байрлал" value={player.position} />
//             <Info label="Улс" value={player.nationality || "-"} />
//             <Info label="Төрсөн он, сар" value={player.birthDate || "-"} />
//             <Info
//               label="Өндөр"
//               value={player.height ? `${player.height} cm` : "-"}
//             />
//           </div>
//         </div>

//         {/* RIGHT — TABS */}
//         <div
//           className="
//             lg:bg-[#0f1629]
//             lg:border lg:border-white/10
//             lg:rounded-2xl
//             lg:p-6
//             lg:shadow-xl
//           "
//         >
//           {/* Tabs header */}
//           <div className="flex items-center justify-center gap-3 mb-4">
//             <div className="flex gap-2 bg-[#0b1222] border border-white/10 rounded-full p-1">
//               <TabBtn active={tab === "stats"} onClick={() => setTab("stats")}>
//                 Үзүүлэлт
//               </TabBtn>
//               <TabBtn
//                 active={tab === "achievements"}
//                 onClick={() => setTab("achievements")}
//               >
//                 Амжилт
//               </TabBtn>
//               <TabBtn
//                 active={tab === "general"}
//                 onClick={() => setTab("general")}
//               >
//                 Ерөнхий
//               </TabBtn>
//             </div>
//           </div>

//           {/* Tab content */}
//           {tab === "stats" ? (
//             // ✅ EXISTING STATS (unchanged)
//             <div className="space-y-1">
//               <Stat
//                 label="Оноо"
//                 value={s.totalPoints}
//                 iconSrc="/icons/ptslogo.png"
//               />
//               <Stat
//                 label="Довтолгоо"
//                 value={s.attackPoints}
//                 iconSrc="/icons/attack.png"
//               />
//               <Stat
//                 label="Холболт"
//                 value={`${s.attackEfficiency}`}
//                 iconSrc="/icons/set.png"
//               />
//               <Stat
//                 label="Хаалт"
//                 value={s.blockPoints}
//                 iconSrc="/icons/block.png"
//               />
//               <Stat
//                 label="Хамгаалалт"
//                 value={`${s.blockSuccess}`}
//                 iconSrc="/icons/defense.png"
//               />
//               <Stat
//                 label="Давуулалт"
//                 value={s.servePoints}
//                 iconSrc="/icons/serve.png"
//               />
//             </div>
//           ) : tab === "achievements" ? (
//             <div className="space-y-3">
//               {achievements.length === 0 ? (
//                 <div className="text-gray-400 text-sm bg-[#121826] border border-white/10 rounded-xl p-4">
//                   Одоогоор амжилтын мэдээлэл алга байна.
//                 </div>
//               ) : (
//                 <AchievementGroups achievements={achievements} />
//               )}
//             </div>
//           ) : (
//             <div className="space-y-3">
//               <div className="grid grid-cols-2 gap-3 text-sm">
//                 <Info label="Нас" value={age != null ? `${age}` : "-"} />
//                 <Info label="Гар" value={formatHand(player.handedness)} />
//                 <Info
//                   label="Шигшээд тоглосон жил"
//                   value={fmtYearRange(player.nationalTeamFromYear)}
//                 />
//                 <Info
//                   label="Довтолгооны өндөр"
//                   value={player.spikeHeight ? `${player.spikeHeight} cm` : "-"}
//                 />
//                 <Info
//                   label="Хаалтны өндөр"
//                   value={player.blockHeight ? `${player.blockHeight} cm` : "-"}
//                 />
//                 {/* <Info label="Байрлал" value={player.position || "-"} /> */}
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// /* ================= UI ================= */

// function TabBtn({
//   active,
//   onClick,
//   children,
// }: {
//   active: boolean;
//   onClick: () => void;
//   children: React.ReactNode;
// }) {
//   return (
//     <button
//       onClick={onClick}
//       className={`
//         px-3 py-1.5 rounded-full text-xs font-bold transition
//         ${active ? "bg-red-600 text-white" : "text-gray-300 hover:bg-white/5"}
//       `}
//       type="button"
//     >
//       {children}
//     </button>
//   );
// }

// function Info({ label, value }: { label: string; value: string }) {
//   return (
//     <div className="bg-[#121826] p-2 rounded">
//       <div className="text-gray-400 text-xs">{label}</div>
//       <div className="font-bold">{value}</div>
//     </div>
//   );
// }

// function MiniInfo({ label, value }: { label: string; value: string }) {
//   return (
//     <div className="bg-black/20 border border-white/10 p-2 rounded-lg">
//       <div className="text-gray-400 text-[11px]">{label}</div>
//       <div className="font-bold text-sm">{value}</div>
//     </div>
//   );
// }

// function Stat({
//   label,
//   value,
//   iconSrc,
// }: {
//   label: string;
//   value: string | number;
//   iconSrc: string;
// }) {
//   return (
//     <div className="flex items-center justify-between border-b border-gray-700 py-2">
//       {/* left */}
//       <div className="flex items-center gap-2">
//         <img src={iconSrc} alt={label} className="w-6 h-6 object-contain" />
//         <span className="text-gray-400">{label}</span>
//       </div>

//       {/* right */}
//       <span className="text-white font-bold">{value}</span>
//     </div>
//   );
// }

// // type Achievement = {
// //   year?: number | string;
// //   competition?: string;
// //   medal?: string; // ж: "Хүрэл медаль" эсвэл "🥉 Хүрэл медаль"
// //   trophy?: string;
// //   note?: string;
// // };

// function AchievementGroups({
//   achievements,
// }: {
//   achievements: AchievementGroup[];
// }) {
//   // group by competition
//   const groups = achievements.reduce<Record<string, AchievementEntry[]>>(
//     (acc, g) => {
//       const compKey = (g.competition?.trim() || "ТЭМЦЭЭН").toUpperCase();
//       const entries = Array.isArray(g.entries) ? g.entries : [];
//       (acc[compKey] ||= []).push(...entries);
//       return acc;
//     },
//     {},
//   );

//   const list = Object.entries(groups);

//   const normalizeYear = (y: number | string | undefined): number => {
//     if (typeof y === "number" && Number.isFinite(y)) return y;
//     const n = Number(String(y ?? "").trim());
//     return Number.isFinite(n) ? n : -1;
//   };

//   return (
//     <div className="space-y-4">
//       {list.map(([comp, entries]) => {
//         const sorted = [...entries].sort(
//           (a, b) => normalizeYear(b.year) - normalizeYear(a.year),
//         );

//         return (
//           <div
//             key={comp}
//             className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0f19]"
//           >
//             {/* HEADER */}
//             <div className="px-4 py-3 text-center font-extrabold tracking-wide bg-linear-to-b from-white/10 to-white/0">
//               {comp}
//             </div>

//             {/* ROWS */}
//             <div>
//               {sorted.map((e, i) => {
//                 const medals = (e.medals ?? [])
//                   .map((x) => x.trim())
//                   .filter(Boolean);
//                 const trophies = (e.trophies ?? [])
//                   .map((x) => x.trim())
//                   .filter(Boolean);
//                 const note = (e.note ?? "").trim();

//                 return (
//                   <div
//                     key={`${comp}-${i}`}
//                     className="px-4 py-3 border-t border-white/10"
//                   >
//                     <div className="flex items-center justify-between gap-4">
//                       {/* LEFT: YEAR */}
//                       <div className="text-white font-semibold tabular-nums">
//                         {e.year ?? "-"}
//                       </div>

//                       {/* RIGHT: medals + trophies */}
//                       <div className="text-sm font-semibold text-gray-200  flex items-center gap-1">
//                         {medals.length > 0 ? (
//                           <div className="">
//                             {medals.map((m, idx) => (
//                               <span key={`m-${idx}`} className=" ">
//                                 {m}
//                               </span>
//                             ))}
//                           </div>
//                         ) : (
//                           <div className="text-gray-400">—</div>
//                         )}

//                         {trophies.length > 0 ? (
//                           <div className="">
//                             {trophies.map((t, idx) => (
//                               <span key={`t-${idx}`} className="">
//                                 {t}
//                               </span>
//                             ))}
//                           </div>
//                         ) : null}
//                       </div>
//                     </div>

//                     {/* NOTE */}
//                     {note ? (
//                       <div className="mt-2 text-xs text-gray-400 border-t border-white/10 pt-2">
//                         {note}
//                       </div>
//                     ) : null}
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         );
//       })}
//     </div>
//   );
// }









"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Heart } from "lucide-react";

/* ================= TYPES ================= */

interface Stats {
  totalPoints: number;
  avgByMatch: number;
  attackPoints: number;
  attackEfficiency: number;
  blockPoints: number;
  blockSuccess: number;
  servePoints: number;
}

type Handedness = "right" | "left";

type AchievementEntry = {
  year?: number | string;
  medals?: string[];
  trophies?: string[];
  note?: string;
};

type AchievementGroup = {
  competition?: string;
  entries?: AchievementEntry[];
};

interface Player {
  _id: string;
  number: number;
  name: string;
  position: string;
  nationality: string;
  birthDate: string; // "YYYY-MM-DD" эсвэл "YYYY-MM" гэх мэт байж болно
  height: number;
  avatarUrl: string;

  likes?: number;
  likedBy?: string[];
  stats?: Partial<Stats>; // 👈 stats optional

  // ✅ NEW (optional) fields for tabs
  handedness?: Handedness;
  nationalTeamFromYear?: number; // шигшээд орсон он
  nationalTeamToYear?: number; // одоо хүртэл тоглож байвал хоосон байж болно
  spikeHeight?: number; // довтолгооны өндөр (cm)
  blockHeight?: number; // хаалтны өндөр (cm)
  achievements?: AchievementGroup[];
}

/* ================= HELPERS ================= */

const defaultStats: Stats = {
  totalPoints: 0,
  avgByMatch: 0,
  attackPoints: 0,
  attackEfficiency: 0,
  blockPoints: 0,
  blockSuccess: 0,
  servePoints: 0,
};

function toDateSafe(input?: string): Date | null {
  if (!input) return null;
  // allow "YYYY-MM" -> "YYYY-MM-01"
  const normalized = /^\d{4}-\d{2}$/.test(input) ? `${input}-01` : input;

  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

function calcAge(birthDate?: string): number | null {
  const d = toDateSafe(birthDate);
  if (!d) return null;

  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();

  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;

  return age >= 0 ? age : null;
}

function formatHand(h?: Handedness) {
  if (h === "right") return "Баруун";
  if (h === "left") return "Зүүн";
  return "-";
}

function fmtYearRange(from?: number, to?: number) {
  if (!from && !to) return "-";
  if (from && !to) return `${from}`;
  if (!from && to) return `- ${to}`;
  return `${from} - ${to}`;
}

/* ================= COMPONENT ================= */

type TabKey = "stats" | "achievements" | "general";

export default function PlayerPage() {
  const params = useParams();
  const raw = params?.playerId;
  const playerId =
    typeof raw === "string" ? raw : Array.isArray(raw) ? raw[0] : null;

  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [likeCount, setLikeCount] = useState(0);
  const [liked, setLiked] = useState(false);

  const [tab, setTab] = useState<TabKey>("stats");

  const getDeviceId = () => {
    const k = "deviceId";
    let v = localStorage.getItem(k);
    if (!v) {
      v = crypto.randomUUID();
      localStorage.setItem(k, v);
    }
    return v;
  };

  useEffect(() => {
    if (!playerId) return;

    const load = async (): Promise<void> => {
      try {
        const res = await fetch(
          `/api/players?playerId=${encodeURIComponent(playerId)}`,
          { cache: "no-store" },
        );

        if (!res.ok) {
          setPlayer(null);
          return;
        }

const data: unknown = await res.json();

if (!data) {
  setPlayer(null);
  return;
}

const p = data as Player;
setPlayer(p);

const deviceId = getDeviceId();

setLikeCount(p.likes ?? 0);
setLiked((p.likedBy ?? []).includes(deviceId));
      } catch (err) {
        console.error("LOAD PLAYER ERROR:", err);
        setPlayer(null);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [playerId]);

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-400">Loading player...</div>
    );
  }

  if (!player) {
    return <div className="p-6 text-center text-neutral-300">Player not found</div>;
  }

  // 🔥 SAFE STATS
  const s: Stats = {
    ...defaultStats,
    ...(player.stats || {}),
  };

  const age = calcAge(player.birthDate);

  const toggleLike = async () => {
    if (!player?._id) return;

    const deviceId = getDeviceId();
    const wasLiked = liked;

    // optimistic update
    setLiked(!wasLiked);
    setLikeCount((c) => (wasLiked ? Math.max(0, c - 1) : c + 1));

    try {
      const res = await fetch("/api/players/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId: player._id, deviceId }),
      });

      if (!res.ok) throw new Error("Like failed");

      const out = (await res.json()) as { likes: number; liked: boolean };
      setLikeCount(out.likes);
      setLiked(out.liked);
    } catch (e) {
      // rollback
      setLiked(wasLiked);
      setLikeCount((c) => (wasLiked ? c + 1 : Math.max(0, c - 1)));
    }
  };

  const achievements = player.achievements ?? [];

  return (
    <div className="min-h-screen bg-[#0b0a10] text-white px-3 py-5 pb-24 sm:p-6">
      <div
        className="
          max-w-5xl mx-auto
          grid grid-cols-1
          lg:grid-cols-[380px_1fr]
          gap-5 lg:gap-7 relative
        "
      >
        {/* LEFT — PROFILE */}
        <div
          className="
            text-center
            bg-[#12111d]
            border border-[#8f8b9d]/15
            rounded-[24px]
            p-5 lg:p-7
            shadow-[0_12px_40px_rgba(0,0,0,0.25)]
          "
        >
          <img
            src={player.avatarUrl || "/user.png"}
            alt={player.name}
            className="
              w-36 h-36
              rounded-full
              border-[5px] border-[#24222e]
              bg-gradient-to-br from-[#191820] to-[#111018]
              mx-auto
              object-cover
              lg:border-[5px]
              lg:border-[#8f8b9d]/30
              lg:shadow-[0_0_30px_rgba(0,0,0,0.25)]
            "
          />

          <div className="text-[#8f8b9d] text-4xl font-black mt-4 tracking-tight">
            {player.number}
          </div>

          <h1 className="text-2xl font-extrabold mt-1 tracking-tight">
            {player.name.toUpperCase()}
          </h1>

          <button
            onClick={toggleLike}
            className={`
              inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-bold shadow-lg backdrop-blur-md
              border border-[#8f8b9d]/25 absolute right-3 top-3 md:left-4 md:top-4 md:w-fit
              ${
                liked
                  ? "bg-[#8f8b9d]/15 text-white"
                  : "bg-gradient-to-br from-[#191820] to-[#111018] text-gray-200 hover:bg-[#292633]"
              }
            `}
          >
            <Heart
              className={liked ? "fill-[#8f8b9d] text-[#8f8b9d]" : "text-white"}
              size={16}
            />
            {/* <span>{liked ? "" : ""}</span> */}
            <span className="text-white/70">•</span>
            <span className="text-white">{likeCount}</span>
          </button>

          {/* BIO */}
          <div className="grid grid-cols-2 gap-2.5 mt-6 mb-1 text-sm">
            <Info label="Байрлал" value={player.position} />
            <Info label="Улс" value={player.nationality || "-"} />
            <Info label="Төрсөн он, сар" value={player.birthDate || "-"} />
            <Info
              label="Өндөр"
              value={player.height ? `${player.height} cm` : "-"}
            />
          </div>
        </div>

        {/* RIGHT — TABS */}
        <div
          className="
            bg-[#12111d]
            border border-[#8f8b9d]/15
            rounded-[24px]
            p-5 lg:p-7
            shadow-[0_12px_40px_rgba(0,0,0,0.25)]
          "
        >
          {/* Tabs header */}
          <div className="flex items-center justify-center gap-3 mb-5">
            <div className="flex w-full gap-1 bg-gradient-to-br from-[#191820] to-[#111018] border border-white/10 rounded-2xl p-1.5">
              <TabBtn active={tab === "stats"} onClick={() => setTab("stats")}>
                Үзүүлэлт
              </TabBtn>
              <TabBtn
                active={tab === "achievements"}
                onClick={() => setTab("achievements")}
              >
                Амжилт
              </TabBtn>
              <TabBtn
                active={tab === "general"}
                onClick={() => setTab("general")}
              >
                Ерөнхий
              </TabBtn>
            </div>
          </div>

          {/* Tab content */}
          {tab === "stats" ? (
            // ✅ EXISTING STATS (unchanged)
            <div className="space-y-1">
              <Stat
                label="Оноо"
                value={s.totalPoints}
                iconSrc="/icons/ptslogo.png"
              />
              <Stat
                label="Довтолгоо"
                value={s.attackPoints}
                iconSrc="/icons/attack.png"
              />
              <Stat
                label="Холболт"
                value={`${s.attackEfficiency}`}
                iconSrc="/icons/set.png"
              />
              <Stat
                label="Хаалт"
                value={s.blockPoints}
                iconSrc="/icons/block.png"
              />
              <Stat
                label="Хамгаалалт"
                value={`${s.blockSuccess}`}
                iconSrc="/icons/defense.png"
              />
              <Stat
                label="Давуулалт"
                value={s.servePoints}
                iconSrc="/icons/serve.png"
              />
            </div>
          ) : tab === "achievements" ? (
            <div className="space-y-3">
              {achievements.length === 0 ? (
                <div className="text-gray-400 text-sm bg-gradient-to-br from-[#191820] to-[#111018] border border-white/10 rounded-xl p-4">
                  Одоогоор амжилтын мэдээлэл алга байна.
                </div>
              ) : (
                <AchievementGroups achievements={achievements} />
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Info label="Нас" value={age != null ? `${age}` : "-"} />
                <Info label="Гар" value={formatHand(player.handedness)} />
                <Info
                  label="Шигшээд тоглосон жил"
                  value={fmtYearRange(player.nationalTeamFromYear)}
                />
                <Info
                  label="Довтолгооны өндөр"
                  value={player.spikeHeight ? `${player.spikeHeight} cm` : "-"}
                />
                <Info
                  label="Хаалтны өндөр"
                  value={player.blockHeight ? `${player.blockHeight} cm` : "-"}
                />
                {/* <Info label="Байрлал" value={player.position || "-"} /> */}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================= UI ================= */

function TabBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex-1 px-2 py-3 rounded-xl text-xs font-extrabold transition-all duration-200
        ${active ? "bg-[#8f8b9d] text-white shadow-[0_4px_18px_rgba(0,0,0,0.25)]" : "text-gray-400 hover:bg-[#8f8b9d]/10 hover:text-white"}
      `}
      type="button"
    >
      {children}
    </button>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gradient-to-br from-[#191820] to-[#111018] border border-white/[0.07] p-3 rounded-xl text-left min-w-0">
      <div className="text-gray-400 text-xs">{label}</div>
      <div className="font-bold">{value}</div>
    </div>
  );
}

function MiniInfo({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gradient-to-br from-[#191820] to-[#111018]/20 border border-white/10 p-2 rounded-lg">
      <div className="text-gray-400 text-[11px]">{label}</div>
      <div className="font-bold text-sm">{value}</div>
    </div>
  );
}

function Stat({
  label,
  value,
  iconSrc,
}: {
  label: string;
  value: string | number;
  iconSrc: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border border-white/[0.07] rounded-xl bg-gradient-to-br from-[#191820] to-[#111018] px-3 py-3 mb-2 transition-colors hover:bg-[#24222e]">
      {/* left */}
      <div className="flex items-center gap-3 min-w-0">
        <img src={iconSrc} alt={label} className="w-7 h-7 object-contain shrink-0" />
        <span className="text-gray-400">{label}</span>
      </div>

      {/* right */}
      <span className="text-white font-bold">{value}</span>
    </div>
  );
}

// type Achievement = {
//   year?: number | string;
//   competition?: string;
//   medal?: string; // ж: "Хүрэл медаль" эсвэл "🥉 Хүрэл медаль"
//   trophy?: string;
//   note?: string;
// };

function AchievementGroups({
  achievements,
}: {
  achievements: AchievementGroup[];
}) {
  // group by competition
  const groups = achievements.reduce<Record<string, AchievementEntry[]>>(
    (acc, g) => {
      const compKey = (g.competition?.trim() || "ТЭМЦЭЭН").toUpperCase();
      const entries = Array.isArray(g.entries) ? g.entries : [];
      (acc[compKey] ||= []).push(...entries);
      return acc;
    },
    {},
  );

  const list = Object.entries(groups);

  const normalizeYear = (y: number | string | undefined): number => {
    if (typeof y === "number" && Number.isFinite(y)) return y;
    const n = Number(String(y ?? "").trim());
    return Number.isFinite(n) ? n : -1;
  };

  return (
    <div className="space-y-4">
      {list.map(([comp, entries]) => {
        const sorted = [...entries].sort(
          (a, b) => normalizeYear(b.year) - normalizeYear(a.year),
        );

        return (
          <div
            key={comp}
            className="overflow-hidden rounded-2xl border border-[#8f8b9d]/15 bg-gradient-to-br from-[#191820] to-[#111018]"
          >
            {/* HEADER */}
            <div className="px-4 py-4 text-center font-extrabold tracking-wide bg-gradient-to-br from-[#191820] to-[#111018] text-[#e5e3eb]">
              {comp}
            </div>

            {/* ROWS */}
            <div>
              {sorted.map((e, i) => {
                const medals = (e.medals ?? [])
                  .map((x) => x.trim())
                  .filter(Boolean);
                const trophies = (e.trophies ?? [])
                  .map((x) => x.trim())
                  .filter(Boolean);
                const note = (e.note ?? "").trim();

                return (
                  <div
                    key={`${comp}-${i}`}
                    className="px-4 py-4 border-t border-white/[0.07] hover:bg-[#8f8b9d]/5 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-4">
                      {/* LEFT: YEAR */}
                      <div className="text-white font-semibold tabular-nums">
                        {e.year ?? "-"}
                      </div>

                      {/* RIGHT: medals + trophies */}
                      <div className="text-sm font-semibold text-gray-200  flex items-center gap-1">
                        {medals.length > 0 ? (
                          <div className="">
                            {medals.map((m, idx) => (
                              <span key={`m-${idx}`} className=" ">
                                {m}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="text-gray-400">—</div>
                        )}

                        {trophies.length > 0 ? (
                          <div className="">
                            {trophies.map((t, idx) => (
                              <span key={`t-${idx}`} className="">
                                {t}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div> 
                    </div>

                    {/* NOTE */}
                    {note ? (
                      <div className="mt-3 text-xs text-gray-400 border-t border-white/10 pt-3">
                        {note}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
