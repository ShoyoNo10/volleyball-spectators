// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";

// type Gender = "men" | "women";
// type TeamMini = { name: string; logo: string };
// type Score = { a: number; b: number };

// type Team = {
//   _id: string;
//   name: string;
//   code: string;
//   gender: Gender;
//   flagUrl: string;
// };

// type Game = {
//   _id: string;

//   week: string;
//   description: string;
//   gender: Gender;

//   date: string;
//   time: string;

//   teamAId: string;
//   teamBId: string;

//   teamA: TeamMini;
//   teamB: TeamMini;

//   finished: boolean;
//   liveUrl: string;

//   score: Score;
//   sets: string[];
//   errors: { a: number; b: number };
// };

// function isGender(x: unknown): x is Gender {
//   return x === "men" || x === "women";
// }

// function normalizeGame(x: unknown): Game | null {
//   if (!x || typeof x !== "object") return null;
//   const o = x as Record<string, unknown>;

//   const _id = typeof o._id === "string" ? o._id : null;
//   if (!_id) return null;

//   const teamAObj =
//     o.teamA && typeof o.teamA === "object"
//       ? (o.teamA as Record<string, unknown>)
//       : null;

//   const teamBObj =
//     o.teamB && typeof o.teamB === "object"
//       ? (o.teamB as Record<string, unknown>)
//       : null;

//   const scoreObj =
//     o.score && typeof o.score === "object"
//       ? (o.score as Record<string, unknown>)
//       : null;

//   const score: Score = {
//     a:
//       typeof scoreObj?.a === "number" && Number.isFinite(scoreObj.a)
//         ? scoreObj.a
//         : 0,
//     b:
//       typeof scoreObj?.b === "number" && Number.isFinite(scoreObj.b)
//         ? scoreObj.b
//         : 0,
//   };

//   const errorsObj =
//   o.errors && typeof o.errors === "object"
//     ? (o.errors as Record<string, unknown>)
//     : null;

// const errors: Score = {
//   a:
//     typeof errorsObj?.a === "number" && Number.isFinite(errorsObj.a)
//       ? errorsObj.a
//       : 0,
//   b:
//     typeof errorsObj?.b === "number" && Number.isFinite(errorsObj.b)
//       ? errorsObj.b
//       : 0,
// };

//   return {
//     _id,

//     week: typeof o.week === "string" ? o.week : "",
//     description: typeof o.description === "string" ? o.description : "",
//     gender: isGender(o.gender) ? o.gender : "men",

//     date: typeof o.date === "string" ? o.date : "",
//     time: typeof o.time === "string" ? o.time : "",

//     teamAId: typeof o.teamAId === "string" ? o.teamAId : "",
//     teamBId: typeof o.teamBId === "string" ? o.teamBId : "",

//     teamA: {
//       name: typeof teamAObj?.name === "string" ? teamAObj.name : "",
//       logo: typeof teamAObj?.logo === "string" ? teamAObj.logo : "",
//     },
//     teamB: {
//       name: typeof teamBObj?.name === "string" ? teamBObj.name : "",
//       logo: typeof teamBObj?.logo === "string" ? teamBObj.logo : "",
//     },

//     finished: typeof o.finished === "boolean" ? o.finished : false,
//     liveUrl: typeof o.liveUrl === "string" ? o.liveUrl : "",

//     score,
//     sets: Array.isArray(o.sets)
//       ? o.sets
//           .filter((v): v is string => typeof v === "string")
//           .map((s) => s.trim())
//           .filter(Boolean)
//       : [],
//       errors,
//   };
// }

// function normalizeTeam(x: unknown): Team | null {
//   if (!x || typeof x !== "object") return null;
//   const o = x as Record<string, unknown>;

//   if (typeof o._id !== "string") return null;
//   if (typeof o.name !== "string") return null;
//   if (typeof o.code !== "string") return null;
//   if (!isGender(o.gender)) return null;
//   if (typeof o.flagUrl !== "string") return null;

//   return {
//     _id: o._id,
//     name: o.name,
//     code: o.code,
//     gender: o.gender,
//     flagUrl: o.flagUrl,
//   };
// }

// export default function AdminSchedule() {
//   const router = useRouter();

//   const [teams, setTeams] = useState<Team[]>([]);

//   const [week, setWeek] = useState("");
//   const [description, setDescription] = useState("");
//   const [gender, setGender] = useState<Gender>("men");

//   const [date, setDate] = useState("");
//   const [time, setTime] = useState("");
//   const [liveUrl, setLiveUrl] = useState("");

//   const [teamAId, setTeamAId] = useState("");
//   const [teamBId, setTeamBId] = useState("");

//   const [creating, setCreating] = useState(false);

//   const [games, setGames] = useState<Game[]>([]);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     const auth = localStorage.getItem("adminAuth");
//     if (!auth) router.push("/admin/login");
//   }, [router]);

//   const fetchTeams = async () => {
//     const res = await fetch("/api/teams", { cache: "no-store" });
//     const data: unknown = await res.json();

//     if (Array.isArray(data)) {
//       setTeams(data.map(normalizeTeam).filter((t): t is Team => t !== null));
//     } else {
//       setTeams([]);
//     }
//   };

//   const fetchGames = async () => {
//     setLoading(true);
//     try {
//       const res = await fetch("/api/schedule", { cache: "no-store" });
//       const data: unknown = await res.json();

//       if (Array.isArray(data)) {
//         setGames(data.map(normalizeGame).filter((g): g is Game => g !== null));
//       } else {
//         setGames([]);
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchTeams();
//     fetchGames();
//   }, []);

//   const filteredTeams = useMemo(() => {
//     return teams.filter((t) => t.gender === gender);
//   }, [teams, gender]);

//   const clearCreate = () => {
//     setWeek("");
//     setDescription("");
//     setGender("men");
//     setDate("");
//     setTime("");
//     setLiveUrl("");
//     setTeamAId("");
//     setTeamBId("");
//   };

//   const createGame = async () => {
//     if (!date || !time) return alert("Date/Time хоосон байна");
//     if (!teamAId || !teamBId) return alert("2 баг сонгоно уу");
//     if (teamAId === teamBId) return alert("2 өөр баг сонгоно уу");

//     setCreating(true);

//     try {
//       const payload = {
//         week,
//         description,
//         gender,
//         date,
//         time,
//         liveUrl,
//         finished: false,
//         teamAId,
//         teamBId,
//         score: { a: 0, b: 0 },
//         sets: [],
//       };

//       const res = await fetch("/api/schedule", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       if (!res.ok) {
//         const msg = (await res.json().catch(() => ({
//           error: "Create failed",
//         }))) as { error?: string };

//         alert(msg.error ?? "Create failed");
//         return;
//       }

//       alert("✅ Created");
//       clearCreate();
//       await fetchGames();
//     } catch (e) {
//       alert(e instanceof Error ? e.message : "Create failed");
//     } finally {
//       setCreating(false);
//     }
//   };

//   const patchGame = (id: string, patch: Partial<Game>) => {
//     setGames((prev) =>
//       prev.map((g) => (g._id === id ? { ...g, ...patch } : g)),
//     );
//   };

//   const addSet = (id: string) => {
//     setGames((prev) =>
//       prev.map((g) =>
//         g._id === id ? { ...g, sets: [...g.sets, ""] } : g,
//       ),
//     );
//   };

//   const updateSet = (id: string, idx: number, value: string) => {
//     setGames((prev) =>
//       prev.map((g) => {
//         if (g._id !== id) return g;
//         const next = [...g.sets];
//         next[idx] = value;
//         return { ...g, sets: next };
//       }),
//     );
//   };

//   const removeSet = (id: string, idx: number) => {
//     setGames((prev) =>
//       prev.map((g) => {
//         if (g._id !== id) return g;
//         const next = [...g.sets];
//         next.splice(idx, 1);
//         return { ...g, sets: next };
//       }),
//     );
//   };

//   const saveGame = async (g: Game) => {
//     if (!g.teamAId || !g.teamBId) return alert("2 баг сонгоно уу");
//     if (g.teamAId === g.teamBId) return alert("2 өөр баг сонгоно уу");

//     const payload = {
//       _id: g._id,

//       week: g.week,
//       description: g.description,
//       gender: g.gender,

//       date: g.date,
//       time: g.time,
//       liveUrl: g.liveUrl,

//       teamAId: g.teamAId,
//       teamBId: g.teamBId,

//       errors: {
//   a: Number(g.errors?.a ?? 0),
//   b: Number(g.errors?.b ?? 0),
// },

//       finished: g.finished,
//       score: g.finished
//         ? { a: Number(g.score.a) || 0, b: Number(g.score.b) || 0 }
//         : { a: 0, b: 0 },
//       sets: g.finished ? g.sets.map((s) => s.trim()).filter(Boolean) : [],
//     };

//     const res = await fetch("/api/schedule", {
//       method: "PUT",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload),
//     });

//     if (!res.ok) {
//       const msg = (await res.json().catch(() => ({
//         error: "Update failed",
//       }))) as { error?: string };

//       alert(msg.error ?? "Update failed");
//       return;
//     }

//     alert("✅ Updated");
//     await fetchGames();
//   };

//   const deleteGame = async (id: string) => {
//     const ok = confirm("Энэ тоглолтыг устгах уу?");
//     if (!ok) return;

//     const res = await fetch(`/api/schedule?id=${encodeURIComponent(id)}`, {
//       method: "DELETE",
//     });

//     if (!res.ok) {
//       alert("Delete failed");
//       return;
//     }

//     alert("🗑 Deleted");
//     await fetchGames();
//   };

//   const sorted = useMemo(() => {
//     return [...games].sort((a, b) => {
//       const da = new Date(a.date).getTime();
//       const db = new Date(b.date).getTime();
//       if (da !== db) return da - db;
//       return (a.time || "").localeCompare(b.time || "");
//     });
//   }, [games]);

//   const teamsByGender = (g: Gender) => teams.filter((t) => t.gender === g);

//   return (
//     <div className="p-6 max-w-md mx-auto space-y-4">
//       <h1 className="text-xl font-bold">Admin — Schedule</h1>

//       {/* CREATE */}
//       <div className="border rounded-lg p-3 space-y-2">
//         <div className="font-bold">➕ Add Game</div>

//         <input
//           className="border p-2 w-full"
//           placeholder="Week (Week2)"
//           value={week}
//           onChange={(e) => setWeek(e.target.value)}
//         />

//         <input
//           className="border p-2 w-full"
//           placeholder="Description"
//           value={description}
//           onChange={(e) => setDescription(e.target.value)}
//         />

//         <select
//           className="border p-2 w-full"
//           value={gender}
//           onChange={(e) => {
//             const next = e.target.value as Gender;
//             setGender(next);
//             setTeamAId("");
//             setTeamBId("");
//           }}
//         >
//           <option value="men">MEN</option>
//           <option value="women">WOMEN</option>
//         </select>

//         <input
//           className="border p-2 w-full"
//           placeholder="Date (YYYY-MM-DD)"
//           value={date}
//           onChange={(e) => setDate(e.target.value)}
//         />

//         <input
//           className="border p-2 w-full"
//           placeholder="Time (HH:mm)"
//           value={time}
//           onChange={(e) => setTime(e.target.value)}
//         />

//         <input
//           className="border p-2 w-full"
//           placeholder="Live URL"
//           value={liveUrl}
//           onChange={(e) => setLiveUrl(e.target.value)}
//         />

//         <select
//           className="border p-2 w-full"
//           value={teamAId}
//           onChange={(e) => setTeamAId(e.target.value)}
//         >
//           <option value="">Team A сонгох</option>
//           {filteredTeams.map((t) => (
//             <option key={t._id} value={t._id}>
//               {t.name} ({t.code})
//             </option>
//           ))}
//         </select>

//         <select
//           className="border p-2 w-full"
//           value={teamBId}
//           onChange={(e) => setTeamBId(e.target.value)}
//         >
//           <option value="">Team B сонгох</option>
//           {filteredTeams.map((t) => (
//             <option key={t._id} value={t._id}>
//               {t.name} ({t.code})
//             </option>
//           ))}
//         </select>

//         <button
//           onClick={createGame}
//           disabled={creating}
//           className="bg-vnl text-white p-2 rounded w-full disabled:opacity-60"
//         >
//           {creating ? "Creating..." : "➕ Add Game"}
//         </button>
//       </div>

//       {/* LIST */}
//       <div className="pt-2">
//         <div className="flex items-center justify-between">
//           <h2 className="font-bold">Existing Games</h2>
//           <button className="border px-2 py-1" onClick={fetchGames}>
//             {loading ? "Loading..." : "Refresh"}
//           </button>
//         </div>

//         <div className="space-y-3 mt-3">
//           {sorted.map((g) => (
//             <div key={g._id} className="border p-3 rounded-lg space-y-2">
//               <div className="text-sm font-bold">
//                 {g.date} • {g.time} — {g.teamA.name} vs {g.teamB.name}
//               </div>

//               <input
//                 className="border p-2 w-full"
//                 placeholder="Week"
//                 value={g.week}
//                 onChange={(e) => patchGame(g._id, { week: e.target.value })}
//               />

//               <input
//                 className="border p-2 w-full"
//                 placeholder="Description"
//                 value={g.description}
//                 onChange={(e) =>
//                   patchGame(g._id, { description: e.target.value })
//                 }
//               />

//               <select
//                 className="border p-2 w-full"
//                 value={g.gender}
//                 onChange={(e) =>
//                   patchGame(g._id, {
//                     gender: e.target.value as Gender,
//                     teamAId: "",
//                     teamBId: "",
//                   })
//                 }
//               >
//                 <option value="men">MEN</option>
//                 <option value="women">WOMEN</option>
//               </select>

//               <div className="grid grid-cols-2 gap-2">
//                 <input
//                   className="border p-2 w-full"
//                   placeholder="date"
//                   value={g.date}
//                   onChange={(e) => patchGame(g._id, { date: e.target.value })}
//                 />
//                 <input
//                   className="border p-2 w-full"
//                   placeholder="time"
//                   value={g.time}
//                   onChange={(e) => patchGame(g._id, { time: e.target.value })}
//                 />
//               </div>

//               <div className="grid grid-cols-2 gap-2">
//                 <div className="space-y-2">
//                   <div className="text-xs font-bold">TEAM A</div>
//                   <select
//                     className="border p-2 w-full"
//                     value={g.teamAId}
//                     onChange={(e) =>
//                       patchGame(g._id, { teamAId: e.target.value })
//                     }
//                   >
//                     <option value="">Team A</option>
//                     {teamsByGender(g.gender).map((t) => (
//                       <option key={t._id} value={t._id}>
//                         {t.name} ({t.code})
//                       </option>
//                     ))}
//                   </select>

//                   {g.teamA.logo ? (
//                     // eslint-disable-next-line @next/next/no-img-element
//                     <img
//                       src={g.teamA.logo}
//                       alt=""
//                       className="w-10 h-10 object-cover rounded"
//                     />
//                   ) : (
//                     <div className="w-10 h-10 bg-gray-200" />
//                   )}
//                 </div>

//                 <div className="space-y-2">
//                   <div className="text-xs font-bold">TEAM B</div>
//                   <select
//                     className="border p-2 w-full"
//                     value={g.teamBId}
//                     onChange={(e) =>
//                       patchGame(g._id, { teamBId: e.target.value })
//                     }
//                   >
//                     <option value="">Team B</option>
//                     {teamsByGender(g.gender).map((t) => (
//                       <option key={t._id} value={t._id}>
//                         {t.name} ({t.code})
//                       </option>
//                     ))}
//                   </select>

//                   {g.teamB.logo ? (
//                     // eslint-disable-next-line @next/next/no-img-element
//                     <img
//                       src={g.teamB.logo}
//                       alt=""
//                       className="w-10 h-10 object-cover rounded"
//                     />
//                   ) : (
//                     <div className="w-10 h-10 bg-gray-200" />
//                   )}
//                 </div>
//               </div>

//               <div className="flex items-center gap-2">
//                 <input
//                   type="checkbox"
//                   checked={g.finished}
//                   onChange={(e) => {
//                     const fin = e.target.checked;
//                     patchGame(g._id, {
//                       finished: fin,
//                       score: fin ? g.score : { a: 0, b: 0 },
//                       sets: fin ? g.sets : [],
//                     });
//                   }}
//                 />
//                 <span className="text-sm">finished</span>
//               </div>

//               {g.finished && (
//                 <>
//                   <div className="flex items-center gap-2">
//                     <input
//                       className="border p-2 w-20"
//                       placeholder="A"
//                       value={String(g.score.a)}
//                       onChange={(e) =>
//                         patchGame(g._id, {
//                           score: {
//                             a: Number(e.target.value) || 0,
//                             b: g.score.b,
//                           },
//                         })
//                       }
//                     />
//                     <span>:</span>
//                     <input
//                       className="border p-2 w-20"
//                       placeholder="B"
//                       value={String(g.score.b)}
//                       onChange={(e) =>
//                         patchGame(g._id, {
//                           score: {
//                             a: g.score.a,
//                             b: Number(e.target.value) || 0,
//                           },
//                         })
//                       }
//                     />
//                     <span className="text-sm">match score</span>
//                   </div>

//                   <div className="flex items-center gap-2">
//   <input
//     className="border p-2 w-20"
//     placeholder="A error"
//     value={String(g.errors?.a ?? 0)}
//     onChange={(e) =>
//       patchGame(g._id, {
//         errors: {
//           a: Number(e.target.value) || 0,
//           b: g.errors?.b ?? 0,
//         },
//       })
//     }
//   />

//   <span>алдаа</span>

//   <input
//     className="border p-2 w-20"
//     placeholder="B error"
//     value={String(g.errors?.b ?? 0)}
//     onChange={(e) =>
//       patchGame(g._id, {
//         errors: {
//           a: g.errors?.a ?? 0,
//           b: Number(e.target.value) || 0,
//         },
//       })
//     }
//   />
// </div>

//                   <div className="space-y-2">
//                     <div className="flex items-center justify-between">
//                       <span className="text-sm font-bold">Sets (25:14)</span>
//                       <button
//                         className="border px-2 py-1"
//                         onClick={() => addSet(g._id)}
//                       >
//                         + set
//                       </button>
//                     </div>

//                     {g.sets.length === 0 && (
//                       <div className="text-sm text-gray-500">
//                         Sets байхгүй
//                       </div>
//                     )}

//                     {g.sets.map((s, idx) => (
//                       <div key={idx} className="flex gap-2">
//                         <input
//                           className="border p-2 w-full"
//                           placeholder="25:14"
//                           value={s}
//                           onChange={(e) =>
//                             updateSet(g._id, idx, e.target.value)
//                           }
//                         />
//                         <button
//                           className="border px-2"
//                           onClick={() => removeSet(g._id, idx)}
//                         >
//                           x
//                         </button>
//                       </div>
//                     ))}
//                   </div>
//                 </>
//               )}

//               <input
//                 className="border p-2 w-full"
//                 placeholder="Live URL"
//                 value={g.liveUrl}
//                 onChange={(e) => patchGame(g._id, { liveUrl: e.target.value })}
//               />

//               <button
//                 className="bg-vnl text-white p-2 rounded w-full"
//                 onClick={() => saveGame(g)}
//               >
//                 💾 Save changes
//               </button>

//               <button
//                 className="border p-2 w-full"
//                 onClick={() => deleteGame(g._id)}
//               >
//                 🗑 Delete game
//               </button>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Gender = "men" | "women";
type TeamMode = "database" | "custom";

type TeamMini = {
  name: string;
  logo: string;
};

type Score = {
  a: number;
  b: number;
};

type Team = {
  _id: string;
  name: string;
  code: string;
  gender: Gender;
  flagUrl: string;
};

type Game = {
  _id: string;

  week: string;
  description: string;
  gender: Gender;

  date: string;
  time: string;

  teamAId: string;
  teamBId: string;

  teamA: TeamMini;
  teamB: TeamMini;

  finished: boolean;
  liveUrl: string;

  score: Score;
  errors: Score;

  sets: string[];
};

function isGender(x: unknown): x is Gender {
  return x === "men" || x === "women";
}

function normalizeGame(x: unknown): Game | null {
  if (!x || typeof x !== "object") return null;

  const o = x as Record<string, unknown>;

  const _id = typeof o._id === "string" ? o._id : null;

  if (!_id) return null;

  const teamAObj =
    o.teamA && typeof o.teamA === "object"
      ? (o.teamA as Record<string, unknown>)
      : null;

  const teamBObj =
    o.teamB && typeof o.teamB === "object"
      ? (o.teamB as Record<string, unknown>)
      : null;

  const scoreObj =
    o.score && typeof o.score === "object"
      ? (o.score as Record<string, unknown>)
      : null;

  const errorsObj =
    o.errors && typeof o.errors === "object"
      ? (o.errors as Record<string, unknown>)
      : null;

  return {
    _id,

    week: typeof o.week === "string" ? o.week : "",

    description: typeof o.description === "string" ? o.description : "",

    gender: isGender(o.gender) ? o.gender : "men",

    date: typeof o.date === "string" ? o.date : "",

    time: typeof o.time === "string" ? o.time : "",

    teamAId: typeof o.teamAId === "string" ? o.teamAId : "",

    teamBId: typeof o.teamBId === "string" ? o.teamBId : "",

    teamA: {
      name: typeof teamAObj?.name === "string" ? teamAObj.name : "",

      logo: typeof teamAObj?.logo === "string" ? teamAObj.logo : "",
    },

    teamB: {
      name: typeof teamBObj?.name === "string" ? teamBObj.name : "",

      logo: typeof teamBObj?.logo === "string" ? teamBObj.logo : "",
    },

    finished: typeof o.finished === "boolean" ? o.finished : false,

    liveUrl: typeof o.liveUrl === "string" ? o.liveUrl : "",

    score: {
      a: typeof scoreObj?.a === "number" ? scoreObj.a : 0,

      b: typeof scoreObj?.b === "number" ? scoreObj.b : 0,
    },

    errors: {
      a: typeof errorsObj?.a === "number" ? errorsObj.a : 0,

      b: typeof errorsObj?.b === "number" ? errorsObj.b : 0,
    },

    sets: Array.isArray(o.sets)
      ? o.sets.filter((v): v is string => typeof v === "string")
      : [],
  };
}

function normalizeTeam(x: unknown): Team | null {
  if (!x || typeof x !== "object") return null;

  const o = x as Record<string, unknown>;

  if (typeof o._id !== "string") return null;
  if (typeof o.name !== "string") return null;
  if (typeof o.code !== "string") return null;
  if (!isGender(o.gender)) return null;
  if (typeof o.flagUrl !== "string") return null;

  return {
    _id: o._id,
    name: o.name,
    code: o.code,
    gender: o.gender,
    flagUrl: o.flagUrl,
  };
}

export default function AdminSchedule() {
  const router = useRouter();

  const [teams, setTeams] = useState<Team[]>([]);
  const [games, setGames] = useState<Game[]>([]);

  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const [uploadingA, setUploadingA] = useState(false);
  const [uploadingB, setUploadingB] = useState(false);

  const [week, setWeek] = useState("");
  const [description, setDescription] = useState("");

  const [gender, setGender] = useState<Gender>("men");

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [liveUrl, setLiveUrl] = useState("");

  const [teamAMode, setTeamAMode] = useState<TeamMode>("database");

  const [teamBMode, setTeamBMode] = useState<TeamMode>("database");

  const [teamAId, setTeamAId] = useState("");
  const [teamBId, setTeamBId] = useState("");

  const [customTeamA, setCustomTeamA] = useState<TeamMini>({
    name: "",
    logo: "",
  });

  const [customTeamB, setCustomTeamB] = useState<TeamMini>({
    name: "",
    logo: "",
  });

  useEffect(() => {
    const auth = localStorage.getItem("adminAuth");

    if (!auth) {
      router.push("/admin/login");
    }
  }, [router]);

  const fetchTeams = async () => {
    const res = await fetch("/api/teams", {
      cache: "no-store",
    });

    const data: unknown = await res.json();

    if (Array.isArray(data)) {
      setTeams(data.map(normalizeTeam).filter((t): t is Team => t !== null));
    }
  };

  const fetchGames = async () => {
    setLoading(true);

    try {
      const res = await fetch("/api/schedule", {
        cache: "no-store",
      });

      const data: unknown = await res.json();

      if (Array.isArray(data)) {
        setGames(data.map(normalizeGame).filter((g): g is Game => g !== null));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
    fetchGames();
  }, []);

  const filteredTeams = useMemo(() => {
    return teams.filter((t) => t.gender === gender);
  }, [teams, gender]);

  const teamsByGender = (g: Gender) => teams.filter((t) => t.gender === g);

  const uploadLogo = async (file: File) => {
    const formData = new FormData();

    formData.append("file", file);

    const res = await fetch("/api/upload/logo", {
      method: "POST",
      body: formData,
    });

    const text = await res.text();

    let data: {
      url?: string;
      error?: string;
    } = {};

    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      console.error("UPLOAD RESPONSE:", text);

      throw new Error(
        `Upload API JSON биш response буцаалаа. Status: ${res.status}`,
      );
    }

    if (!res.ok) {
      throw new Error(data.error || `Upload failed (${res.status})`);
    }

    if (!data.url) {
      throw new Error("Upload URL ирсэнгүй");
    }

    return data.url;
  };

  const clearCreate = () => {
    setWeek("");
    setDescription("");

    setGender("men");

    setDate("");
    setTime("");

    setLiveUrl("");

    setTeamAMode("database");
    setTeamBMode("database");

    setTeamAId("");
    setTeamBId("");

    setCustomTeamA({
      name: "",
      logo: "",
    });

    setCustomTeamB({
      name: "",
      logo: "",
    });
  };

  const createGame = async () => {
    if (!date || !time) {
      return alert("Date / Time оруулна уу");
    }

    if (teamAMode === "database" && !teamAId) {
      return alert("Team A сонгоно уу");
    }

    if (teamBMode === "database" && !teamBId) {
      return alert("Team B сонгоно уу");
    }

    if (teamAMode === "custom" && !customTeamA.name.trim()) {
      return alert("Team A нэр оруулна уу");
    }

    if (teamBMode === "custom" && !customTeamB.name.trim()) {
      return alert("Team B нэр оруулна уу");
    }

    if (
      teamAMode === "database" &&
      teamBMode === "database" &&
      teamAId === teamBId
    ) {
      return alert("2 өөр баг сонгоно уу");
    }

    setCreating(true);

    try {
      const payload = {
        week,
        description,
        gender,

        date,
        time,

        liveUrl,

        finished: false,

        teamAId: teamAMode === "database" ? teamAId : null,

        teamBId: teamBMode === "database" ? teamBId : null,

        teamA: teamAMode === "custom" ? customTeamA : null,

        teamB: teamBMode === "custom" ? customTeamB : null,

        score: {
          a: 0,
          b: 0,
        },

        errors: {
          a: 0,
          b: 0,
        },

        sets: [],
      };

      const res = await fetch("/api/schedule", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        return alert(data.error || "Create failed");
      }

      alert("✅ Created");

      clearCreate();

      await fetchGames();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Create failed");
    } finally {
      setCreating(false);
    }
  };

  const patchGame = (id: string, patch: Partial<Game>) => {
    setGames((prev) =>
      prev.map((g) =>
        g._id === id
          ? {
              ...g,
              ...patch,
            }
          : g,
      ),
    );
  };

  const addSet = (id: string) => {
    setGames((prev) =>
      prev.map((g) =>
        g._id === id
          ? {
              ...g,
              sets: [...g.sets, ""],
            }
          : g,
      ),
    );
  };

  const updateSet = (id: string, idx: number, value: string) => {
    setGames((prev) =>
      prev.map((g) => {
        if (g._id !== id) return g;

        const sets = [...g.sets];

        sets[idx] = value;

        return {
          ...g,
          sets,
        };
      }),
    );
  };

  const removeSet = (id: string, idx: number) => {
    setGames((prev) =>
      prev.map((g) => {
        if (g._id !== id) return g;

        const sets = [...g.sets];

        sets.splice(idx, 1);

        return {
          ...g,
          sets,
        };
      }),
    );
  };

  const saveGame = async (g: Game) => {
    if (!g.teamAId && !g.teamA.name.trim()) {
      return alert("Team A оруулна уу");
    }

    if (!g.teamBId && !g.teamB.name.trim()) {
      return alert("Team B оруулна уу");
    }

    const payload = {
      _id: g._id,

      week: g.week,
      description: g.description,

      gender: g.gender,

      date: g.date,
      time: g.time,

      liveUrl: g.liveUrl,

      teamAId: g.teamAId || null,
      teamBId: g.teamBId || null,

      teamA: !g.teamAId ? g.teamA : null,

      teamB: !g.teamBId ? g.teamB : null,

      finished: g.finished,

      score: g.finished
        ? g.score
        : {
            a: 0,
            b: 0,
          },

      errors: g.finished
        ? g.errors
        : {
            a: 0,
            b: 0,
          },

      sets: g.finished ? g.sets.map((s) => s.trim()).filter(Boolean) : [],
    };

    const res = await fetch("/api/schedule", {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      return alert(data.error || "Update failed");
    }

    alert("✅ Updated");

    await fetchGames();
  };

  const deleteGame = async (id: string) => {
    if (!confirm("Устгах уу?")) return;

    const res = await fetch(`/api/schedule?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      return alert("Delete failed");
    }

    await fetchGames();
  };

  const sorted = useMemo(() => {
    return [...games].sort((a, b) => {
      const first = `${a.date} ${a.time}`;
      const second = `${b.date} ${b.time}`;

      return first.localeCompare(second);
    });
  }, [games]);

  return (
    <div className="p-6 max-w-md mx-auto space-y-5">
      <h1 className="text-xl font-bold">Admin — Schedule</h1>

      <div className="border rounded-lg p-4 space-y-3">
        <div className="font-bold">➕ Add Game</div>

        <input
          className="border p-2 w-full rounded"
          placeholder="Week"
          value={week}
          onChange={(e) => setWeek(e.target.value)}
        />

        <input
          className="border p-2 w-full rounded"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <select
          className="border p-2 w-full rounded"
          value={gender}
          onChange={(e) => {
            setGender(e.target.value as Gender);

            setTeamAId("");
            setTeamBId("");
          }}
        >
          <option value="men">MEN</option>

          <option value="women">WOMEN</option>
        </select>

        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            className="border p-2 rounded"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <input
            type="time"
            className="border p-2 rounded"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>

        <input
          className="border p-2 w-full rounded"
          placeholder="Live URL"
          value={liveUrl}
          onChange={(e) => setLiveUrl(e.target.value)}
        />

        {/* TEAM A */}

        <div className="border rounded-lg p-3 space-y-3">
          <div className="font-bold">TEAM A</div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setTeamAMode("database");

                setCustomTeamA({
                  name: "",
                  logo: "",
                });
              }}
              className={`border p-2 rounded ${
                teamAMode === "database" ? "bg-vnl text-white" : ""
              }`}
            >
              Teams-ээс
            </button>

            <button
              type="button"
              onClick={() => {
                setTeamAMode("custom");
                setTeamAId("");
              }}
              className={`border p-2 rounded ${
                teamAMode === "custom" ? "bg-vnl text-white" : ""
              }`}
            >
              Гараар
            </button>
          </div>

          {teamAMode === "database" ? (
            <select
              className="border p-2 w-full rounded"
              value={teamAId}
              onChange={(e) => setTeamAId(e.target.value)}
            >
              <option value="">Team A сонгох</option>

              {filteredTeams.map((team) => (
                <option key={team._id} value={team._id}>
                  {team.name} ({team.code})
                </option>
              ))}
            </select>
          ) : (
            <>
              <input
                className="border p-2 w-full rounded"
                placeholder="Багийн нэр"
                value={customTeamA.name}
                onChange={(e) =>
                  setCustomTeamA((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
              />

              <input
                type="file"
                accept="image/*"
                disabled={uploadingA}
                className="border p-2 w-full rounded"
                onChange={async (e) => {
                  const file = e.target.files?.[0];

                  if (!file) return;

                  try {
                    setUploadingA(true);

                    const url = await uploadLogo(file);

                    setCustomTeamA((prev) => ({
                      ...prev,
                      logo: url,
                    }));
                  } catch (error) {
                    alert(
                      error instanceof Error ? error.message : "Upload failed",
                    );
                  } finally {
                    setUploadingA(false);

                    e.target.value = "";
                  }
                }}
              />

              {uploadingA && <div className="text-sm">Uploading...</div>}

              {customTeamA.logo && (
                <div className="flex gap-3 items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={customTeamA.logo}
                    alt=""
                    className="w-16 h-16 object-contain border rounded"
                  />

                  <button
                    type="button"
                    className="border px-3 py-1 rounded"
                    onClick={() =>
                      setCustomTeamA((prev) => ({
                        ...prev,
                        logo: "",
                      }))
                    }
                  >
                    Remove
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* TEAM B */}

        <div className="border rounded-lg p-3 space-y-3">
          <div className="font-bold">TEAM B</div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setTeamBMode("database");

                setCustomTeamB({
                  name: "",
                  logo: "",
                });
              }}
              className={`border p-2 rounded ${
                teamBMode === "database" ? "bg-vnl text-white" : ""
              }`}
            >
              Teams-ээс
            </button>

            <button
              type="button"
              onClick={() => {
                setTeamBMode("custom");
                setTeamBId("");
              }}
              className={`border p-2 rounded ${
                teamBMode === "custom" ? "bg-vnl text-white" : ""
              }`}
            >
              Гараар
            </button>
          </div>

          {teamBMode === "database" ? (
            <select
              className="border p-2 w-full rounded"
              value={teamBId}
              onChange={(e) => setTeamBId(e.target.value)}
            >
              <option value="">Team B сонгох</option>

              {filteredTeams.map((team) => (
                <option key={team._id} value={team._id}>
                  {team.name} ({team.code})
                </option>
              ))}
            </select>
          ) : (
            <>
              <input
                className="border p-2 w-full rounded"
                placeholder="Багийн нэр"
                value={customTeamB.name}
                onChange={(e) =>
                  setCustomTeamB((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
              />

              <input
                type="file"
                accept="image/*"
                disabled={uploadingB}
                className="border p-2 w-full rounded"
                onChange={async (e) => {
                  const file = e.target.files?.[0];

                  if (!file) return;

                  try {
                    setUploadingB(true);

                    const url = await uploadLogo(file);

                    setCustomTeamB((prev) => ({
                      ...prev,
                      logo: url,
                    }));
                  } catch (error) {
                    alert(
                      error instanceof Error ? error.message : "Upload failed",
                    );
                  } finally {
                    setUploadingB(false);

                    e.target.value = "";
                  }
                }}
              />

              {uploadingB && <div className="text-sm">Uploading...</div>}

              {customTeamB.logo && (
                <div className="flex gap-3 items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={customTeamB.logo}
                    alt=""
                    className="w-16 h-16 object-contain border rounded"
                  />

                  <button
                    type="button"
                    className="border px-3 py-1 rounded"
                    onClick={() =>
                      setCustomTeamB((prev) => ({
                        ...prev,
                        logo: "",
                      }))
                    }
                  >
                    Remove
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <button
          onClick={createGame}
          disabled={creating || uploadingA || uploadingB}
          className="bg-vnl text-white p-2 rounded w-full disabled:opacity-50"
        >
          {creating ? "Creating..." : "➕ Add Game"}
        </button>
      </div>

      <div>
        <div className="flex justify-between items-center">
          <h2 className="font-bold">Existing Games</h2>

          <button className="border px-3 py-1 rounded" onClick={fetchGames}>
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        <div className="space-y-4 mt-4">
          {sorted.map((g) => (
            <div key={g._id} className="border rounded-lg p-3 space-y-3">
              <div className="font-bold text-sm">
                {g.date} • {g.time}
              </div>

              <div className="font-bold">
                {g.teamA.name} vs {g.teamB.name}
              </div>

              <input
                className="border p-2 w-full rounded"
                placeholder="Week"
                value={g.week}
                onChange={(e) =>
                  patchGame(g._id, {
                    week: e.target.value,
                  })
                }
              />

              <input
                className="border p-2 w-full rounded"
                placeholder="Description"
                value={g.description}
                onChange={(e) =>
                  patchGame(g._id, {
                    description: e.target.value,
                  })
                }
              />

              <select
                className="border p-2 w-full rounded"
                value={g.gender}
                onChange={(e) =>
                  patchGame(g._id, {
                    gender: e.target.value as Gender,
                  })
                }
              >
                <option value="men">MEN</option>

                <option value="women">WOMEN</option>
              </select>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  className="border p-2 rounded"
                  value={g.date}
                  onChange={(e) =>
                    patchGame(g._id, {
                      date: e.target.value,
                    })
                  }
                />

                <input
                  type="time"
                  className="border p-2 rounded"
                  value={g.time}
                  onChange={(e) =>
                    patchGame(g._id, {
                      time: e.target.value,
                    })
                  }
                />
              </div>

              {/* EXISTING TEAM A */}

              <div className="border p-3 rounded space-y-2">
                <div className="font-bold">TEAM A</div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className={`border p-2 rounded ${
                      g.teamAId ? "bg-vnl text-white" : ""
                    }`}
                    onClick={() => {
                      const first = teamsByGender(g.gender)[0];

                      if (!first) return;

                      patchGame(g._id, {
                        teamAId: first._id,

                        teamA: {
                          name: first.name,
                          logo: first.flagUrl,
                        },
                      });
                    }}
                  >
                    Teams-ээс
                  </button>

                  <button
                    type="button"
                    className={`border p-2 rounded ${
                      !g.teamAId ? "bg-vnl text-white" : ""
                    }`}
                    onClick={() =>
                      patchGame(g._id, {
                        teamAId: "",
                      })
                    }
                  >
                    Гараар
                  </button>
                </div>

                {g.teamAId ? (
                  <select
                    className="border p-2 w-full rounded"
                    value={g.teamAId}
                    onChange={(e) => {
                      const team = teams.find((t) => t._id === e.target.value);

                      if (!team) return;

                      patchGame(g._id, {
                        teamAId: team._id,

                        teamA: {
                          name: team.name,
                          logo: team.flagUrl,
                        },
                      });
                    }}
                  >
                    {teamsByGender(g.gender).map((team) => (
                      <option key={team._id} value={team._id}>
                        {team.name} ({team.code})
                      </option>
                    ))}
                  </select>
                ) : (
                  <>
                    <input
                      className="border p-2 w-full rounded"
                      placeholder="Team A нэр"
                      value={g.teamA.name}
                      onChange={(e) =>
                        patchGame(g._id, {
                          teamA: {
                            ...g.teamA,
                            name: e.target.value,
                          },
                        })
                      }
                    />

                    <input
                      type="file"
                      accept="image/*"
                      className="border p-2 w-full rounded"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];

                        if (!file) return;

                        try {
                          const url = await uploadLogo(file);

                          patchGame(g._id, {
                            teamA: {
                              ...g.teamA,
                              logo: url,
                            },
                          });
                        } catch (error) {
                          alert(
                            error instanceof Error
                              ? error.message
                              : "Upload failed",
                          );
                        }

                        e.target.value = "";
                      }}
                    />
                  </>
                )}

                {g.teamA.logo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={g.teamA.logo}
                    alt=""
                    className="w-14 h-14 object-contain border rounded"
                  />
                )}
              </div>

              {/* EXISTING TEAM B */}

              <div className="border p-3 rounded space-y-2">
                <div className="font-bold">TEAM B</div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className={`border p-2 rounded ${
                      g.teamBId ? "bg-vnl text-white" : ""
                    }`}
                    onClick={() => {
                      const first = teamsByGender(g.gender)[0];

                      if (!first) return;

                      patchGame(g._id, {
                        teamBId: first._id,

                        teamB: {
                          name: first.name,
                          logo: first.flagUrl,
                        },
                      });
                    }}
                  >
                    Teams-ээс
                  </button>

                  <button
                    type="button"
                    className={`border p-2 rounded ${
                      !g.teamBId ? "bg-vnl text-white" : ""
                    }`}
                    onClick={() =>
                      patchGame(g._id, {
                        teamBId: "",
                      })
                    }
                  >
                    Гараар
                  </button>
                </div>

                {g.teamBId ? (
                  <select
                    className="border p-2 w-full rounded"
                    value={g.teamBId}
                    onChange={(e) => {
                      const team = teams.find((t) => t._id === e.target.value);

                      if (!team) return;

                      patchGame(g._id, {
                        teamBId: team._id,

                        teamB: {
                          name: team.name,
                          logo: team.flagUrl,
                        },
                      });
                    }}
                  >
                    {teamsByGender(g.gender).map((team) => (
                      <option key={team._id} value={team._id}>
                        {team.name} ({team.code})
                      </option>
                    ))}
                  </select>
                ) : (
                  <>
                    <input
                      className="border p-2 w-full rounded"
                      placeholder="Team B нэр"
                      value={g.teamB.name}
                      onChange={(e) =>
                        patchGame(g._id, {
                          teamB: {
                            ...g.teamB,
                            name: e.target.value,
                          },
                        })
                      }
                    />

                    <input
                      type="file"
                      accept="image/*"
                      className="border p-2 w-full rounded"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];

                        if (!file) return;

                        try {
                          const url = await uploadLogo(file);

                          patchGame(g._id, {
                            teamB: {
                              ...g.teamB,
                              logo: url,
                            },
                          });
                        } catch (error) {
                          alert(
                            error instanceof Error
                              ? error.message
                              : "Upload failed",
                          );
                        }

                        e.target.value = "";
                      }}
                    />
                  </>
                )}

                {g.teamB.logo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={g.teamB.logo}
                    alt=""
                    className="w-14 h-14 object-contain border rounded"
                  />
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={g.finished}
                  onChange={(e) =>
                    patchGame(g._id, {
                      finished: e.target.checked,
                    })
                  }
                />

                <span>Finished</span>
              </div>

              {g.finished && (
                <>
                  <div className="flex gap-2 items-center">
                    <input
                      type="number"
                      className="border p-2 w-20 rounded"
                      value={g.score.a}
                      onChange={(e) =>
                        patchGame(g._id, {
                          score: {
                            a: Number(e.target.value) || 0,

                            b: g.score.b,
                          },
                        })
                      }
                    />

                    <span>:</span>

                    <input
                      type="number"
                      className="border p-2 w-20 rounded"
                      value={g.score.b}
                      onChange={(e) =>
                        patchGame(g._id, {
                          score: {
                            a: g.score.a,

                            b: Number(e.target.value) || 0,
                          },
                        })
                      }
                    />
                  </div>

                  <div className="flex gap-2 items-center">
                    <input
                      type="number"
                      className="border p-2 w-20 rounded"
                      value={g.errors.a}
                      onChange={(e) =>
                        patchGame(g._id, {
                          errors: {
                            a: Number(e.target.value) || 0,

                            b: g.errors.b,
                          },
                        })
                      }
                    />

                    <span>алдаа</span>

                    <input
                      type="number"
                      className="border p-2 w-20 rounded"
                      value={g.errors.b}
                      onChange={(e) =>
                        patchGame(g._id, {
                          errors: {
                            a: g.errors.a,

                            b: Number(e.target.value) || 0,
                          },
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      className="border px-3 py-1 rounded"
                      onClick={() => addSet(g._id)}
                    >
                      + Set
                    </button>

                    {g.sets.map((set, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          className="border p-2 w-full rounded"
                          placeholder="25:20"
                          value={set}
                          onChange={(e) =>
                            updateSet(g._id, index, e.target.value)
                          }
                        />

                        <button
                          type="button"
                          className="border px-3 rounded"
                          onClick={() => removeSet(g._id, index)}
                        >
                          X
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <input
                className="border p-2 w-full rounded"
                placeholder="Live URL"
                value={g.liveUrl}
                onChange={(e) =>
                  patchGame(g._id, {
                    liveUrl: e.target.value,
                  })
                }
              />

              <button
                className="bg-vnl text-white p-2 rounded w-full"
                onClick={() => saveGame(g)}
              >
                💾 Save
              </button>

              <button
                className="border p-2 rounded w-full"
                onClick={() => deleteGame(g._id)}
              >
                🗑 Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
