// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";

// type Gender = "men" | "women";

// type LeagueType = "domestic" | "international";

// interface StandingLeague {
//   _id: string;
//   name: string;
//   shortName?: string;
//   logo?: string;
//   type: LeagueType;
//   order: number;
//   active: boolean;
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

// export default function AdminStandings() {
//   const [data, setData] = useState<Standing[]>([]);
//   const [logoFile, setLogoFile] = useState<File | null>(null);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [saving, setSaving] = useState(false);
//   const router = useRouter();

//   const [leagues, setLeagues] = useState<StandingLeague[]>([]);

//   const [leagueName, setLeagueName] = useState("");

//   const [leagueType, setLeagueType] = useState<LeagueType>("international");

//   const [selectedLeague, setSelectedLeague] = useState<string>("all");
//   const [leagueSaving, setLeagueSaving] = useState(false);

//   const [leagueLogoFile, setLeagueLogoFile] = useState<File | null>(null);

//   const [leagueLogoPreview, setLeagueLogoPreview] = useState("");

//   useEffect(() => {
//     const auth = localStorage.getItem("adminAuth");
//     if (!auth) {
//       router.push("/admin/login");
//     }
//   }, [router]);

//   const emptyForm: Omit<Standing, "_id"> = {
//     leagueId: "",

//     gender: "men",

//     teamName: "",
//     teamCode: "",
//     logo: "",

//     played: 0,
//     won: 0,
//     lost: 0,

//     points: 0,

//     setText: "0-0",
//   };

//   const [form, setForm] = useState<Omit<Standing, "_id">>(emptyForm);

//   const loadLeagues = async () => {
//     try {
//       const res = await fetch("/api/standing-leagues", {
//         cache: "no-store",
//       });

//       const d = await res.json();

//       const list: StandingLeague[] = Array.isArray(d) ? d : [];

//       setLeagues(list);

//       // Form дээр league сонгогдоогүй бол
//       // domestic буюу Үндэсний дээд лигийг default болгоно
//       setForm((prev) => {
//         if (prev.leagueId) {
//           return prev;
//         }

//         const domestic = list.find((x) => x.type === "domestic") || list[0];

//         if (!domestic) {
//           return prev;
//         }

//         return {
//           ...prev,
//           leagueId: domestic._id,
//         };
//       });
//     } catch (err) {
//       console.error("League load error:", err);

//       setLeagues([]);
//     }
//   };

//   /* LOAD */
//   const load = async () => {
//     const res = await fetch("/api/standings");
//     const d = await res.json();
//     setData(Array.isArray(d) ? d : []);
//   };

//   useEffect(() => {
//     load();
//     loadLeagues();
//   }, []);

//   /* UPLOAD LOGO */
//   const uploadLogo = async (): Promise<string> => {
//     if (!logoFile) return form.logo;

//     const fd = new FormData();
//     fd.append("file", logoFile);

//     const res = await fetch("/api/upload/logo", { method: "POST", body: fd });
//     const data: unknown = await res.json();
//     const obj =
//       data && typeof data === "object"
//         ? (data as Record<string, unknown>)
//         : null;

//     const url =
//       (obj?.url as string | undefined) ??
//       (obj?.secure_url as string | undefined) ??
//       (obj?.secureUrl as string | undefined);

//     return url || "";
//   };

//   /* ADD / UPDATE */
//   const save = async () => {
//     try {
//       setSaving(true);

//       const logoUrl = await uploadLogo();

//       const payload = {
//         ...form,
//         teamName: form.teamName.trim(),
//         teamCode: form.teamCode.trim().toUpperCase(),
//         setText: form.setText.trim(),
//         logo: logoUrl || form.logo,
//         played: Number(form.played),
//         won: Number(form.won),
//         lost: Number(form.lost),
//         points: Number(form.points),
//       };

//       if (!payload.leagueId) {
//         alert("Лиг сонгоно уу");
//         return;
//       }

//       if (!payload.teamName || !payload.teamCode) {
//         alert("Багийн нэр / код хоосон байна");
//         return;
//       }

//       if (editingId) {
//         await fetch("/api/standings", {
//           method: "PATCH",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ id: editingId, update: payload }),
//         });
//       } else {
//         await fetch("/api/standings", {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(payload),
//         });
//       }

//       setForm(emptyForm);
//       setLogoFile(null);
//       setEditingId(null);
//       load();
//     } finally {
//       setSaving(false);
//     }
//   };

//   /* DELETE */
//   const remove = async (id: string) => {
//     if (!confirm("Устгах уу?")) return;
//     await fetch("/api/standings", {
//       method: "DELETE",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ id }),
//     });
//     load();
//   };

//   /* EDIT */
//   const edit = (t: Standing) => {
//     setEditingId(t._id);

//     setForm({
//       leagueId: t.leagueId || "",

//       gender: t.gender,

//       teamName: t.teamName,
//       teamCode: t.teamCode,
//       logo: t.logo,

//       played: t.played,
//       won: t.won,
//       lost: t.lost,

//       points: t.points,

//       setText: t.setText,
//     });

//     setLogoFile(null);
//   };

//   const reset = () => {
//     setEditingId(null);
//     setForm(emptyForm);
//     setLogoFile(null);
//   };

//   const uploadLeagueLogo = async (file: File): Promise<string> => {
//     const fd = new FormData();

//     fd.append("file", file);

//     const res = await fetch("/api/upload/logo", {
//       method: "POST",
//       body: fd,
//     });

//     if (!res.ok) {
//       throw new Error("League logo upload failed");
//     }

//     const data = await res.json();

//     return data.url;
//   };

//   const addLeague = async () => {
//     const name = leagueName.trim();

//     if (!name) {
//       alert("Лигийн нэр оруулна уу");
//       return;
//     }

//     try {
//       setLeagueSaving(true);

//       let logoUrl = "";

//       // Logo сонгосон бол эхлээд R2 руу upload
//       if (leagueLogoFile) {
//         logoUrl = await uploadLeagueLogo(leagueLogoFile);
//       }

//       const res = await fetch("/api/standing-leagues", {
//         method: "POST",

//         headers: {
//           "Content-Type": "application/json",
//         },

//         body: JSON.stringify({
//           name,
//           type: leagueType,
//           logo: logoUrl,
//         }),
//       });

//       const result = await res.json();

//       if (!res.ok) {
//         alert(result?.error || "League нэмэхэд алдаа гарлаа");
//         return;
//       }

//       // form reset
//       setLeagueName("");
//       setLeagueType("international");
//       setLeagueLogoFile(null);
//       setLeagueLogoPreview("");

//       await loadLeagues();
//     } catch (err) {
//       console.error("Add league error:", err);

//       alert("League нэмэхэд алдаа гарлаа");
//     } finally {
//       setLeagueSaving(false);
//     }
//   };

//   const deleteLeague = async (id: string) => {
//     if (!confirm("Энэ лигийг устгах уу?")) {
//       return;
//     }

//     const res = await fetch("/api/standing-leagues", {
//       method: "DELETE",

//       headers: {
//         "Content-Type": "application/json",
//       },

//       body: JSON.stringify({
//         id,
//       }),
//     });

//     if (!res.ok) {
//       alert("League устгахад алдаа гарлаа");
//       return;
//     }

//     await loadLeagues();
//   };

// const filteredStandings = data
//   .filter((team) => {
//     if (selectedLeague === "all") return true;
//     return team.leagueId === selectedLeague;
//   })
//   .sort((a, b) => b.points - a.points);

// const groupedStandings = leagues
//   .filter(
//     (league) =>
//       selectedLeague === "all" ||
//       league._id === selectedLeague
//   )
//   .map((league) => ({
//     ...league,
//     teams: filteredStandings.filter(
//       (team) => team.leagueId === league._id
//     ),
//   }));

// const unassignedTeams = filteredStandings.filter(
//   (team) => !leagues.some((l) => l._id === team.leagueId)
// );

// if (selectedLeague === "all" && unassignedTeams.length > 0) {
//   groupedStandings.push({
//     _id: "unassigned",
//     name: "Лиг оноогоогүй багууд",
//     type: "domestic",
//     order: 999,
//     active: true,
//     teams: unassignedTeams,
//   });
// }

//   /* UI helpers */
//   const card = "bg-white rounded-2xl shadow-sm border border-black/10";
//   const label = "block text-xs font-extrabold text-gray-700 mb-1";
//   const input =
//     "w-full border border-black/20 bg-white text-black placeholder:text-gray-500 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-black/20";
//   const btn =
//     "px-4 py-2 rounded-xl font-extrabold transition disabled:opacity-50";
//   const btnPrimary = `${btn} bg-black text-white hover:opacity-90`;
//   const btnSoft = `${btn} bg-gray-100 text-black border border-black/10 hover:bg-gray-200`;
//   const btnDanger = `${btn} bg-red-600 text-white hover:opacity-90`;

//   return (
//     <div className="min-h-screen bg-gray-100">
//       <div className="p-6 max-w-6xl mx-auto space-y-6">
//         {/* Header */}
//         <div>
//           <h1 className="text-3xl font-extrabold text-black">
//             Админ — Standings
//           </h1>
//           <div className="text-sm text-gray-600">
//             Баг нэмэх / засах / устгах. Logo upload ажиллана.
//           </div>
//         </div>

//         {/* LEAGUE MANAGEMENT */}
//         <div className={`${card} p-5 space-y-4`}>
//           <div>
//             <div className="text-lg font-extrabold text-black">
//               🏆 League Management
//             </div>

//             <div className="text-sm text-gray-600">
//               Үндэсний болон олон улсын лигүүдээ эндээс нэмнэ.
//             </div>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
//             <div>
//               <label className={label}>Лигийн нэр</label>

//               <input
//                 className={input}
//                 placeholder="Ж: VNL / Японы лиг"
//                 value={leagueName}
//                 onChange={(e) => setLeagueName(e.target.value)}
//               />
//             </div>
//             <div>
//               <label className={label}>Лого</label>

//               <label
//                 className="
//       h-[42px]
//       border border-black/20
//       rounded-xl
//       flex items-center
//       px-3 gap-3
//       cursor-pointer
//       bg-white
//       hover:bg-gray-50
//     "
//               >
//                 {leagueLogoPreview ? (
//                   <img
//                     src={leagueLogoPreview}
//                     alt="League logo"
//                     className="w-7 h-7 object-contain"
//                   />
//                 ) : (
//                   <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-xs">
//                     🏆
//                   </div>
//                 )}

//                 <span className="text-sm text-gray-700 truncate">
//                   {leagueLogoFile ? leagueLogoFile.name : "Лого сонгох"}
//                 </span>

//                 <input
//                   type="file"
//                   accept="image/*"
//                   className="hidden"
//                   onChange={(e) => {
//                     const file = e.target.files?.[0];

//                     if (!file) return;

//                     setLeagueLogoFile(file);

//                     setLeagueLogoPreview(URL.createObjectURL(file));
//                   }}
//                 />
//               </label>
//             </div>
//             <div>
//               <label className={label}>Төрөл</label>

//               <select
//                 className={input}
//                 value={leagueType}
//                 onChange={(e) => setLeagueType(e.target.value as LeagueType)}
//               >
//                 <option value="domestic">🇲🇳 Үндэсний</option>

//                 <option value="international">🌐 Олон улс</option>
//               </select>
//             </div>

//             <div className="flex items-end">
//               <button
//                 type="button"
//                 onClick={addLeague}
//                 disabled={leagueSaving}
//                 className={`${btnPrimary} w-full`}
//               >
//                 {leagueSaving ? "Нэмж байна..." : "+ League нэмэх"}
//               </button>
//             </div>
//           </div>

//           {leagues.length > 0 && (
//             <div className="space-y-2">
//               {leagues.map((league) => (
//                 <div
//                   key={league._id}
//                   className="flex items-center justify-between gap-3 border border-black/10 rounded-xl p-3"
//                 >
//                   <div>
//                     <div className="flex items-center gap-3">
//                       <div className="w-10 h-10 rounded-xl bg-gray-100 border border-black/10 flex items-center justify-center overflow-hidden shrink-0">
//                         {league.logo ? (
//                           <img
//                             src={league.logo}
//                             alt={league.name}
//                             className="w-full h-full object-contain p-1"
//                           />
//                         ) : (
//                           <span className="text-lg">🏆</span>
//                         )}
//                       </div>

//                       <div>
//                         <div className="font-extrabold text-black">
//                           {league.name}
//                         </div>

//                         <div className="text-xs text-gray-500">
//                           {league.type === "domestic" ? "Үндэсний" : "Олон улс"}
//                         </div>
//                       </div>
//                     </div>

//                     <div className="text-xs text-gray-500">
//                       {league.type === "domestic" ? "Үндэсний" : "Олон улс"}
//                     </div>
//                   </div>

//                   <button
//                     type="button"
//                     onClick={() => deleteLeague(league._id)}
//                     className={btnDanger}
//                   >
//                     🗑
//                   </button>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* FORM */}
//         <div className={`${card} p-5 space-y-4`}>
//           <div className="flex items-start justify-between gap-3">
//             <div>
//               <div className="text-lg font-extrabold text-black">
//                 {editingId ? "✏️ Баг засах" : "➕ Баг нэмэх"}
//               </div>
//               <div className="text-sm text-gray-600">
//                 Талбаруудыг бөглөөд хадгална.
//               </div>
//             </div>

//             <button onClick={reset} className={btnSoft}>
//               Clear
//             </button>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//             {/* League */}
//             <div>
//               <label className={label}>Лиг</label>

//               <select
//                 className={input}
//                 value={form.leagueId || ""}
//                 onChange={(e) =>
//                   setForm((p) => ({
//                     ...p,
//                     leagueId: e.target.value,
//                   }))
//                 }
//               >
//                 <option value="">Лиг сонгох</option>

//                 {leagues.map((league) => (
//                   <option key={league._id} value={league._id}>
//                     {league.type === "domestic" ? "🇲🇳 " : "🌐 "}
//                     {league.name}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             {/* Gender */}
//             <div>
//               <label className={label}>Төрөл</label>
//               <select
//                 className={input}
//                 value={form.gender}
//                 onChange={(e) =>
//                   setForm((p) => ({ ...p, gender: e.target.value as Gender }))
//                 }
//               >
//                 <option value="men">ЭРЭГТЭЙ</option>
//                 <option value="women">ЭМЭГТЭЙ</option>
//               </select>
//             </div>

//             {/* Team name */}
//             <div>
//               <label className={label}>Багийн нэр</label>
//               <input
//                 className={input}
//                 placeholder="Argentina"
//                 value={form.teamName}
//                 onChange={(e) =>
//                   setForm((p) => ({ ...p, teamName: e.target.value }))
//                 }
//               />
//             </div>

//             {/* Team code */}
//             <div>
//               <label className={label}>Багийн код</label>
//               <input
//                 className={input}
//                 placeholder="ARG"
//                 value={form.teamCode}
//                 onChange={(e) =>
//                   setForm((p) => ({ ...p, teamCode: e.target.value }))
//                 }
//               />
//             </div>

//             {/* Logo uploader + preview */}
//             <div className="md:col-span-3">
//               <label className={label}>Logo (Upload)</label>

//               <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
//                 <input
//                   type="file"
//                   accept="image/*"
//                   className="block w-full md:max-w-md text-sm"
//                   onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
//                 />

//                 <div className="flex items-center gap-3">
//                   <div className="w-12 h-12 rounded-xl border border-black/10 bg-gray-50 overflow-hidden flex items-center justify-center">
//                     {/* eslint-disable-next-line @next/next/no-img-element */}
//                     <img
//                       src={
//                         logoFile
//                           ? URL.createObjectURL(logoFile)
//                           : form.logo || "/user.png"
//                       }
//                       alt="logo"
//                       className="w-12 h-12 object-contain"
//                     />
//                   </div>

//                   <div className="text-xs text-gray-600">
//                     {logoFile
//                       ? "Шинэ зураг сонгосон"
//                       : form.logo
//                         ? "Одоо байгаа logo"
//                         : "Logo байхгүй"}
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* numbers */}
//             <div>
//               <label className={label}>Тоглосон (P)</label>
//               <input
//                 type="number"
//                 className={input}
//                 value={form.played}
//                 onChange={(e) =>
//                   setForm((p) => ({ ...p, played: Number(e.target.value) }))
//                 }
//               />
//             </div>

//             <div>
//               <label className={label}>Хожсон (W)</label>
//               <input
//                 type="number"
//                 className={input}
//                 value={form.won}
//                 onChange={(e) =>
//                   setForm((p) => ({ ...p, won: Number(e.target.value) }))
//                 }
//               />
//             </div>

//             <div>
//               <label className={label}>Хожигдсон (L)</label>
//               <input
//                 type="number"
//                 className={input}
//                 value={form.lost}
//                 onChange={(e) =>
//                   setForm((p) => ({ ...p, lost: Number(e.target.value) }))
//                 }
//               />
//             </div>

//             <div>
//               <label className={label}>Оноо</label>
//               <input
//                 type="number"
//                 className={input}
//                 value={form.points}
//                 onChange={(e) =>
//                   setForm((p) => ({ ...p, points: Number(e.target.value) }))
//                 }
//               />
//             </div>

//             <div className="md:col-span-2">
//               <label className={label}>Сет (гараар)</label>
//               <input
//                 className={input}
//                 placeholder="Ж: 3-1 / 5-3 / +2"
//                 value={form.setText}
//                 onChange={(e) =>
//                   setForm((p) => ({ ...p, setText: e.target.value }))
//                 }
//               />
//               <div className="text-xs text-gray-600 mt-1">
//                 Жишээ: “3-1” эсвэл “5-3” гэх мэтээр бөглөнө.
//               </div>
//             </div>
//           </div>

//           <div className="flex flex-col md:flex-row gap-2">
//             <button onClick={save} disabled={saving} className={btnPrimary}>
//               {saving ? "Хадгалж байна..." : editingId ? "💾 Update" : "➕ Add"}
//             </button>
//             {editingId && (
//               <button onClick={reset} className={btnSoft}>
//                 Cancel edit
//               </button>
//             )}
//           </div>
//         </div>

//         {/* LIST */}

//         {/* LIST */}
//         <div className={`${card} overflow-hidden`}>
//           {/* HEADER */}
//           <div className="px-5 py-4 border-b border-black/10">
//             <div className="flex items-center justify-between gap-3">
//               <div>
//                 <h2 className="text-lg font-extrabold text-black">
//                   🏆 Багуудын жагсаалт
//                 </h2>
//                 <p className="text-xs text-gray-500 mt-1">
//                   Лиг сонгож багуудаа удирдах
//                 </p>
//               </div>

//               <span className="px-3 py-1.5 rounded-xl bg-gray-100 text-sm font-bold text-black">
//                 {filteredStandings.length} баг
//               </span>
//             </div>
//           </div>

//           {/* LEAGUE TABS */}
//           <div className="p-4 border-b border-black/10">
//             <div className="flex items-center gap-2 overflow-x-auto pb-2">
//               <button
//                 type="button"
//                 onClick={() => setSelectedLeague("all")}
//                 className={`shrink-0 px-4 py-2.5 rounded-xl text-sm font-bold transition ${
//                   selectedLeague === "all"
//                     ? "bg-black text-white"
//                     : "bg-gray-100 text-gray-600 hover:bg-gray-200"
//                 }`}
//               >
//                 Бүгд ({data.length})
//               </button>

//               {leagues.map((league) => {
//                 const count = data.filter(
//                   (team) => team.leagueId === league._id,
//                 ).length;

//                 return (
//                   <button
//                     key={league._id}
//                     type="button"
//                     onClick={() => setSelectedLeague(league._id)}
//                     className={`shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-bold transition ${
//                       selectedLeague === league._id
//                         ? "bg-black text-white border-black"
//                         : "bg-white text-gray-700 border-black/10 hover:bg-gray-100"
//                     }`}
//                   >
//                     {league.logo ? (
//                       <img
//                         src={league.logo}
//                         alt={league.name}
//                         className="w-7 h-7 object-contain rounded-md"
//                       />
//                     ) : (
//                       <span>🏆</span>
//                     )}

//                     <span>{league.name}</span>

//                     <span
//                       className={`text-xs px-2 py-0.5 rounded-lg ${
//                         selectedLeague === league._id
//                           ? "bg-white/20 text-white"
//                           : "bg-gray-100 text-gray-500"
//                       }`}
//                     >
//                       {count}
//                     </span>
//                   </button>
//                 );
//               })}
//             </div>
//           </div>

//           {/* SELECTED LEAGUE INFO */}
//           {selectedLeague !== "all" && (
//             <div className="px-5 py-4 bg-gray-50 border-b border-black/10">
//               {leagues
//                 .filter((league) => league._id === selectedLeague)
//                 .map((league) => (
//                   <div key={league._id} className="flex items-center gap-3">
//                     <div className="w-12 h-12 rounded-xl bg-white border border-black/10 flex items-center justify-center overflow-hidden">
//                       {league.logo ? (
//                         <img
//                           src={league.logo}
//                           alt={league.name}
//                           className="w-full h-full object-contain p-1"
//                         />
//                       ) : (
//                         <span className="text-2xl">🏆</span>
//                       )}
//                     </div>

//                     <div>
//                       <h3 className="font-extrabold text-black">
//                         {league.name}
//                       </h3>

//                       <p className="text-xs text-gray-500">
//                         {league.type === "domestic"
//                           ? "🇲🇳 Үндэсний лиг"
//                           : "🌐 Олон улсын лиг"}
//                       </p>
//                     </div>
//                   </div>
//                 ))}
//             </div>
//           )}

//           {/* TABLE */}
// {/* GROUPED LEAGUE TABLES */}
// <div className="p-4 space-y-4 bg-gray-50">
//   {groupedStandings.map((league) => (
//     <details
//       key={`${selectedLeague}-${league._id}`}
//       open
//       className="group bg-white rounded-2xl border border-black/10 overflow-hidden"
//     >
//       {/* LEAGUE HEADER */}
//       <summary className="flex items-center gap-3 p-4 cursor-pointer list-none bg-gray-100 hover:bg-gray-200 transition [&::-webkit-details-marker]:hidden">

//         <div className="w-12 h-12 rounded-xl bg-white border border-black/10 flex items-center justify-center shrink-0">
//           {league.logo ? (
//             <img
//               src={league.logo}
//               alt={league.name}
//               className="w-10 h-10 object-contain"
//             />
//           ) : (
//             <span className="text-xl">🏆</span>
//           )}
//         </div>

//         <div className="flex-1 min-w-0">
//           <h3 className="font-extrabold text-black">
//             {league.name}
//           </h3>

//           <p className="text-xs text-gray-500 mt-1">
//             {league._id === "unassigned"
//               ? "Лиг сонгоогүй"
//               : league.type === "domestic"
//                 ? "Үндэсний лиг"
//                 : "Олон улсын лиг"}
//           </p>
//         </div>

//         <span className="text-xs font-bold bg-white rounded-lg px-3 py-2 text-gray-700">
//           {league.teams.length} баг
//         </span>

//         <span className="text-gray-500 transition-transform group-open:rotate-180">
//           ▼
//         </span>
//       </summary>

//       {/* GENDER GROUPS */}
//       {(["men", "women"] as const).map((gender) => {
//         const teams = league.teams.filter(
//           (team) => team.gender === gender
//         );

//         if (teams.length === 0) return null;

//         return (
//           <div key={gender} className="border-t border-black/10">

//             {/* GENDER HEADER */}
//             <div className="flex items-center justify-between px-4 py-3 bg-white">
//               <div className="flex items-center gap-2">
//                 <span
//                   className={`w-2 h-2 rounded-full ${
//                     gender === "men"
//                       ? "bg-blue-500"
//                       : "bg-purple-500"
//                   }`}
//                 />

//                 <span className="text-xs font-extrabold text-black">
//                   {gender === "men"
//                     ? "ЭРЭГТЭЙ"
//                     : "ЭМЭГТЭЙ"}
//                 </span>
//               </div>

//               <span className="text-xs text-gray-500">
//                 {teams.length} баг
//               </span>
//             </div>

//             <div className="overflow-x-auto">
//               <div className="min-w-[650px]">

//                 {/* TABLE HEADER */}
//                 <div className="grid grid-cols-[.4fr_.7fr_2fr_.6fr_.6fr_.6fr_.8fr_1fr_1.4fr] gap-2 px-4 py-3 bg-gray-50 text-[11px] font-extrabold text-gray-500 border-y border-black/5">
//                   <span>#</span>
//                   <span>LOGO</span>
//                   <span>БАГ</span>
//                   <span>P</span>
//                   <span>W</span>
//                   <span>L</span>
//                   <span>ОНОО</span>
//                   <span>SET</span>
//                   <span className="text-right">
//                     ҮЙЛДЭЛ
//                   </span>
//                 </div>

//                 {/* TEAM ROWS */}
//                 {teams.map((t, idx) => (
//                   <div
//                     key={t._id}
//                     className="grid grid-cols-[.4fr_.7fr_2fr_.6fr_.6fr_.6fr_.8fr_1fr_1.4fr] gap-2 px-4 py-3 items-center border-b border-black/5 last:border-b-0 hover:bg-gray-50 transition"
//                   >
//                     <span className="text-sm font-bold text-gray-400">
//                       {idx + 1}
//                     </span>

//                     <div className="w-10 h-10 rounded-xl border border-black/5 bg-gray-50 flex items-center justify-center">
//                       <img
//                         src={t.logo || "/user.png"}
//                         alt={t.teamCode}
//                         className="w-9 h-9 object-contain"
//                       />
//                     </div>

//                     <div className="min-w-0">
//                       <div className="text-sm font-extrabold text-black truncate">
//                         {t.teamName}
//                       </div>

//                       <div className="text-[11px] text-gray-500">
//                         {t.teamCode}
//                       </div>
//                     </div>

//                     <span className="text-sm font-bold text-black">
//                       {t.played}
//                     </span>

//                     <span className="text-sm font-bold text-green-600">
//                       {t.won}
//                     </span>

//                     <span className="text-sm font-bold text-red-500">
//                       {t.lost}
//                     </span>

//                     <span className="text-sm font-extrabold text-black">
//                       {t.points}
//                     </span>

//                     <span className="text-xs font-bold text-gray-600">
//                       {t.setText}
//                     </span>

//                     <div className="flex justify-end gap-2">
//                       <button
//                         type="button"
//                         onClick={() => {
//                           edit(t);
//                           window.scrollTo({
//                             top: 0,
//                             behavior: "smooth",
//                           });
//                         }}
//                         className="px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition"
//                       >
//                         ✏️
//                       </button>

//                       <button
//                         type="button"
//                         onClick={() => remove(t._id)}
//                         className="px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 transition"
//                       >
//                         🗑
//                       </button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         );
//       })}

//       {league.teams.length === 0 && (
//         <div className="p-8 text-center text-sm text-gray-500">
//           Энэ лигт баг бүртгэгдээгүй байна.
//         </div>
//       )}
//     </details>
//   ))}

//   {groupedStandings.length === 0 && (
//     <div className="p-8 text-center text-sm text-gray-500">
//       Бүртгэлтэй лиг байхгүй байна.
//     </div>
//   )}
// </div>
//         </div>
//       </div>
//     </div>
//   );
// }





"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Gender = "men" | "women";

type LeagueType = "domestic" | "international";

interface StandingLeague {
  groups?: string[];
  _id: string;
  name: string;
  shortName?: string;
  logo?: string;
  type: LeagueType;
  order: number;
  active: boolean;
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

export default function AdminStandings() {
  const [data, setData] = useState<Standing[]>([]);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const [leagues, setLeagues] = useState<StandingLeague[]>([]);

  const [leagueName, setLeagueName] = useState("");
  const [hasGroups, setHasGroups] = useState(false);
  const [leagueGroups, setLeagueGroups] = useState("A, B");

  const [leagueType, setLeagueType] = useState<LeagueType>("international");

  const [selectedLeague, setSelectedLeague] = useState<string>("all");
  const [leagueSaving, setLeagueSaving] = useState(false);

  const [leagueLogoFile, setLeagueLogoFile] = useState<File | null>(null);

  const [leagueLogoPreview, setLeagueLogoPreview] = useState("");

  useEffect(() => {
    const auth = localStorage.getItem("adminAuth");
    if (!auth) {
      router.push("/admin/login");
    }
  }, [router]);

  const emptyForm: Omit<Standing, "_id"> = {
    leagueId: "",
    group: "",

    gender: "men",

    teamName: "",
    teamCode: "",
    logo: "",

    played: 0,
    won: 0,
    lost: 0,

    points: 0,

    setText: "0-0",
  };

  const [form, setForm] = useState<Omit<Standing, "_id">>(emptyForm);

  const availableGroups = leagues.find(l => l._id === form.leagueId)?.groups ?? [];

  const loadLeagues = async () => {
    try {
      const res = await fetch("/api/standing-leagues", {
        cache: "no-store",
      });

      const d = await res.json();

      const list: StandingLeague[] = Array.isArray(d) ? d : [];

      setLeagues(list);

      // Form дээр league сонгогдоогүй бол
      // domestic буюу Үндэсний дээд лигийг default болгоно
      setForm((prev) => {
        if (prev.leagueId) {
          return prev;
        }

        const domestic = list.find((x) => x.type === "domestic") || list[0];

        if (!domestic) {
          return prev;
        }

        return {
          ...prev,
          leagueId: domestic._id,
        };
      });
    } catch (err) {
      console.error("League load error:", err);

      setLeagues([]);
    }
  };

  /* LOAD */
  const load = async () => {
    const res = await fetch("/api/standings");
    const d = await res.json();
    setData(Array.isArray(d) ? d : []);
  };

  useEffect(() => {
    load();
    loadLeagues();
  }, []);

  /* UPLOAD LOGO */
  const uploadLogo = async (): Promise<string> => {
    if (!logoFile) return form.logo;

    const fd = new FormData();
    fd.append("file", logoFile);

    const res = await fetch("/api/upload/logo", { method: "POST", body: fd });
    const data: unknown = await res.json();
    const obj =
      data && typeof data === "object"
        ? (data as Record<string, unknown>)
        : null;

    const url =
      (obj?.url as string | undefined) ??
      (obj?.secure_url as string | undefined) ??
      (obj?.secureUrl as string | undefined);

    return url || "";
  };

  /* ADD / UPDATE */
  const save = async () => {
    try {
      setSaving(true);

      if (availableGroups.length && !availableGroups.includes(form.group || "")) { alert("Хэсэг сонгоно уу"); return; }
      const logoUrl = await uploadLogo();

      const payload = {
        ...form,
        group: availableGroups.length ? form.group : "",
        teamName: form.teamName.trim(),
        teamCode: form.teamCode.trim().toUpperCase(),
        setText: form.setText.trim(),
        logo: logoUrl || form.logo,
        played: Number(form.played),
        won: Number(form.won),
        lost: Number(form.lost),
        points: Number(form.points),
      };

      if (!payload.leagueId) {
        alert("Лиг сонгоно уу");
        return;
      }

      if (!payload.teamName || !payload.teamCode) {
        alert("Багийн нэр / код хоосон байна");
        return;
      }

      if (editingId) {
        const res = await fetch("/api/standings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingId, update: payload }),
        });
        if (!res.ok) { alert((await res.json()).error || "Алдаа"); return; }
      } else {
        const res = await fetch("/api/standings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) { alert((await res.json()).error || "Алдаа"); return; }
      }

      setForm(emptyForm);
      setLogoFile(null);
      setEditingId(null);
      load();
    } finally {
      setSaving(false);
    }
  };

  /* DELETE */
  const remove = async (id: string) => {
    if (!confirm("Устгах уу?")) return;
    await fetch("/api/standings", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  };

  /* EDIT */
  const edit = (t: Standing) => {
    setEditingId(t._id);

    setForm({
      leagueId: t.leagueId || "",
      group: t.group || "",

      gender: t.gender,

      teamName: t.teamName,
      teamCode: t.teamCode,
      logo: t.logo,

      played: t.played,
      won: t.won,
      lost: t.lost,

      points: t.points,

      setText: t.setText,
    });

    setLogoFile(null);
  };

  const reset = () => {
    setEditingId(null);
    setForm(emptyForm);
    setLogoFile(null);
  };

  const uploadLeagueLogo = async (file: File): Promise<string> => {
    const fd = new FormData();

    fd.append("file", file);

    const res = await fetch("/api/upload/logo", {
      method: "POST",
      body: fd,
    });

    if (!res.ok) {
      throw new Error("League logo upload failed");
    }

    const data = await res.json();

    return data.url;
  };

  const addLeague = async () => {
    const name = leagueName.trim();

    if (!name) {
      alert("Лигийн нэр оруулна уу");
      return;
    }

    try {
      setLeagueSaving(true);

      let logoUrl = "";

      // Logo сонгосон бол эхлээд R2 руу upload
      if (leagueLogoFile) {
        logoUrl = await uploadLeagueLogo(leagueLogoFile);
      }

      const res = await fetch("/api/standing-leagues", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          name,
          type: leagueType,
          logo: logoUrl,
          groups: hasGroups ? leagueGroups.split(",").map(g => g.trim().toUpperCase()).filter(Boolean) : [],
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        alert(result?.error || "League нэмэхэд алдаа гарлаа");
        return;
      }

      // form reset
      setLeagueName("");
      setHasGroups(false);
      setLeagueGroups("A, B");
      setLeagueType("international");
      setLeagueLogoFile(null);
      setLeagueLogoPreview("");

      await loadLeagues();
    } catch (err) {
      console.error("Add league error:", err);

      alert("League нэмэхэд алдаа гарлаа");
    } finally {
      setLeagueSaving(false);
    }
  };

  const editLeagueGroups = async (league: StandingLeague) => {
    const value = window.prompt("Хэсгүүд (A, B, C). Хэсэггүй бол хоосон.", (league.groups || []).join(", "));
    if (value === null) return;
    const groups = [...new Set(value.split(",").map(g => g.trim().toUpperCase()).filter(Boolean))];
    if (!confirm("Хэсэг өөрчлөх үү? Оноогоогүй багуудыг дараа нь засаж онооно.")) return;
    const res = await fetch("/api/standing-leagues", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: league._id, update: { groups } }) });
    if (!res.ok) { alert("Хэсэг шинэчлэхэд алдаа гарлаа"); return; }
    await loadLeagues();
  };

  const deleteLeague = async (id: string) => {
    if (!confirm("Энэ лигийг устгах уу?")) {
      return;
    }

    const res = await fetch("/api/standing-leagues", {
      method: "DELETE",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        id,
      }),
    });

    if (!res.ok) {
      alert("League устгахад алдаа гарлаа");
      return;
    }

    await loadLeagues();
  };

const filteredStandings = data
  .filter((team) => {
    if (selectedLeague === "all") return true;
    return team.leagueId === selectedLeague;
  })
  .sort((a, b) => b.points - a.points);

const groupedStandings = leagues
  .filter(
    (league) =>
      selectedLeague === "all" ||
      league._id === selectedLeague
  )
  .map((league) => ({
    ...league,
    teams: filteredStandings.filter(
      (team) => team.leagueId === league._id
    ),
  }));

const unassignedTeams = filteredStandings.filter(
  (team) => !leagues.some((l) => l._id === team.leagueId)
);

if (selectedLeague === "all" && unassignedTeams.length > 0) {
  groupedStandings.push({
    _id: "unassigned",
    name: "Лиг оноогоогүй багууд",
    type: "domestic",
    order: 999,
    active: true,
    teams: unassignedTeams,
  });
}

  /* UI helpers */
  const card = "bg-white rounded-2xl shadow-sm border border-black/10";
  const label = "block text-xs font-extrabold text-gray-700 mb-1";
  const input =
    "w-full border border-black/20 bg-white text-black placeholder:text-gray-500 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-black/20";
  const btn =
    "px-4 py-2 rounded-xl font-extrabold transition disabled:opacity-50";
  const btnPrimary = `${btn} bg-black text-white hover:opacity-90`;
  const btnSoft = `${btn} bg-gray-100 text-black border border-black/10 hover:bg-gray-200`;
  const btnDanger = `${btn} bg-red-600 text-white hover:opacity-90`;

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-extrabold text-black">
            Админ — Standings
          </h1>
          <div className="text-sm text-gray-600">
            Баг нэмэх / засах / устгах. Logo upload ажиллана.
          </div>
        </div>

        {/* LEAGUE MANAGEMENT */}
        <div className={`${card} p-5 space-y-4`}>
          <div>
            <div className="text-lg font-extrabold text-black">
              🏆 League Management
            </div>

            <div className="text-sm text-gray-600">
              Үндэсний болон олон улсын лигүүдээ эндээс нэмнэ.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className={label}>Лигийн нэр</label>

              <input
                className={input}
                placeholder="Ж: VNL / Японы лиг"
                value={leagueName}
                onChange={(e) => setLeagueName(e.target.value)}
              />
            </div>
            <div>
              <label className={label}>Лого</label>

              <label
                className="
      h-[42px]
      border border-black/20
      rounded-xl
      flex items-center
      px-3 gap-3
      cursor-pointer
      bg-white
      hover:bg-gray-50
    "
              >
                {leagueLogoPreview ? (
                  <img
                    src={leagueLogoPreview}
                    alt="League logo"
                    className="w-7 h-7 object-contain"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-xs">
                    🏆
                  </div>
                )}

                <span className="text-sm text-gray-700 truncate">
                  {leagueLogoFile ? leagueLogoFile.name : "Лого сонгох"}
                </span>

                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];

                    if (!file) return;

                    setLeagueLogoFile(file);

                    setLeagueLogoPreview(URL.createObjectURL(file));
                  }}
                />
              </label>
            </div>
            <div>
              <label className={label}>Төрөл</label>

              <select
                className={input}
                value={leagueType}
                onChange={(e) => setLeagueType(e.target.value as LeagueType)}
              >
                <option value="domestic">🇲🇳 Үндэсний</option>

                <option value="international">🌐 Олон улс</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={addLeague}
                disabled={leagueSaving}
                className={`${btnPrimary} w-full`}
              >
                {leagueSaving ? "Нэмж байна..." : "+ League нэмэх"}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-black/10 bg-gray-50 p-3 space-y-2">
            <label className="flex gap-2 items-center text-sm font-bold text-black"><input type="checkbox" checked={hasGroups} onChange={e => setHasGroups(e.target.checked)} /> Хэсэгтэй тэмцээн</label>
            {hasGroups && <input className={input} value={leagueGroups} onChange={e => setLeagueGroups(e.target.value)} placeholder="A, B, C, D" />}
          </div>
          {leagues.length > 0 && (
            <div className="space-y-2">
              {leagues.map((league) => (
                <div
                  key={league._id}
                  className="flex items-center justify-between gap-3 border border-black/10 rounded-xl p-3"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gray-100 border border-black/10 flex items-center justify-center overflow-hidden shrink-0">
                        {league.logo ? (
                          <img
                            src={league.logo}
                            alt={league.name}
                            className="w-full h-full object-contain p-1"
                          />
                        ) : (
                          <span className="text-lg">🏆</span>
                        )}
                      </div>

                      <div>
                        <div className="font-extrabold text-black">
                          {league.name}
                        </div>

                        <div className="text-xs text-gray-500">
                          {league.type === "domestic" ? "Үндэсний" : "Олон улс"}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-gray-500">
                      {league.type === "domestic" ? "Үндэсний" : "Олон улс"}
                    </div>
                  </div>

                  <div className="flex gap-2 items-center">
                  <button type="button" className={btnSoft} onClick={() => editLeagueGroups(league)}>Хэсэг засах ({league.groups?.join(", ") || "—"})</button>
                  <button
                    type="button"
                    onClick={() => deleteLeague(league._id)}
                    className={btnDanger}
                  >
                    🗑
                  </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* FORM */}
        <div className={`${card} p-5 space-y-4`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-lg font-extrabold text-black">
                {editingId ? "✏️ Баг засах" : "➕ Баг нэмэх"}
              </div>
              <div className="text-sm text-gray-600">
                Талбаруудыг бөглөөд хадгална.
              </div>
            </div>

            <button onClick={reset} className={btnSoft}>
              Clear
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* League */}
            <div>
              <label className={label}>Лиг</label>

              <select
                className={input}
                value={form.leagueId || ""}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    leagueId: e.target.value,
                    group: "",
                  }))
                }
              >
                <option value="">Лиг сонгох</option>

                {leagues.map((league) => (
                  <option key={league._id} value={league._id}>
                    {league.type === "domestic" ? "🇲🇳 " : "🌐 "}
                    {league.name}
                  </option>
                ))}
              </select>
            </div>
            {/* Gender */}
            <div>
              <label className={label}>Төрөл</label>
              <select
                className={input}
                value={form.gender}
                onChange={(e) =>
                  setForm((p) => ({ ...p, gender: e.target.value as Gender }))
                }
              >
                <option value="men">ЭРЭГТЭЙ</option>
                <option value="women">ЭМЭГТЭЙ</option>
              </select>
            </div>

            {availableGroups.length > 0 && (
              <div><label className={label}>Хэсэг</label>
                <select className={input} value={form.group || ""} onChange={e => setForm(p => ({...p, group: e.target.value}))}>
                  <option value="">Хэсэг сонгох</option>
                  {availableGroups.map(g => <option key={g} value={g}>{g} хэсэг</option>)}
                </select>
              </div>
            )}
            {/* Team name */}
            <div>
              <label className={label}>Багийн нэр</label>
              <input
                className={input}
                placeholder="Argentina"
                value={form.teamName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, teamName: e.target.value }))
                }
              />
            </div>

            {/* Team code */}
            <div>
              <label className={label}>Багийн код</label>
              <input
                className={input}
                placeholder="ARG"
                value={form.teamCode}
                onChange={(e) =>
                  setForm((p) => ({ ...p, teamCode: e.target.value }))
                }
              />
            </div>

            {/* Logo uploader + preview */}
            <div className="md:col-span-3">
              <label className={label}>Logo (Upload)</label>

              <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
                <input
                  type="file"
                  accept="image/*"
                  className="block w-full md:max-w-md text-sm"
                  onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                />

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl border border-black/10 bg-gray-50 overflow-hidden flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        logoFile
                          ? URL.createObjectURL(logoFile)
                          : form.logo || "/user.png"
                      }
                      alt="logo"
                      className="w-12 h-12 object-contain"
                    />
                  </div>

                  <div className="text-xs text-gray-600">
                    {logoFile
                      ? "Шинэ зураг сонгосон"
                      : form.logo
                        ? "Одоо байгаа logo"
                        : "Logo байхгүй"}
                  </div>
                </div>
              </div>
            </div>

            {/* numbers */}
            <div>
              <label className={label}>Тоглосон (P)</label>
              <input
                type="number"
                className={input}
                value={form.played}
                onChange={(e) =>
                  setForm((p) => ({ ...p, played: Number(e.target.value) }))
                }
              />
            </div>

            <div>
              <label className={label}>Хожсон (W)</label>
              <input
                type="number"
                className={input}
                value={form.won}
                onChange={(e) =>
                  setForm((p) => ({ ...p, won: Number(e.target.value) }))
                }
              />
            </div>

            <div>
              <label className={label}>Хожигдсон (L)</label>
              <input
                type="number"
                className={input}
                value={form.lost}
                onChange={(e) =>
                  setForm((p) => ({ ...p, lost: Number(e.target.value) }))
                }
              />
            </div>

            <div>
              <label className={label}>Оноо</label>
              <input
                type="number"
                className={input}
                value={form.points}
                onChange={(e) =>
                  setForm((p) => ({ ...p, points: Number(e.target.value) }))
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className={label}>Сет (гараар)</label>
              <input
                className={input}
                placeholder="Ж: 3-1 / 5-3 / +2"
                value={form.setText}
                onChange={(e) =>
                  setForm((p) => ({ ...p, setText: e.target.value }))
                }
              />
              <div className="text-xs text-gray-600 mt-1">
                Жишээ: “3-1” эсвэл “5-3” гэх мэтээр бөглөнө.
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-2">
            <button onClick={save} disabled={saving} className={btnPrimary}>
              {saving ? "Хадгалж байна..." : editingId ? "💾 Update" : "➕ Add"}
            </button>
            {editingId && (
              <button onClick={reset} className={btnSoft}>
                Cancel edit
              </button>
            )}
          </div>
        </div>

        {/* LIST */}

        {/* LIST */}
        <div className={`${card} overflow-hidden`}>
          {/* HEADER */}
          <div className="px-5 py-4 border-b border-black/10">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-black">
                  🏆 Багуудын жагсаалт
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Лиг сонгож багуудаа удирдах
                </p>
              </div>

              <span className="px-3 py-1.5 rounded-xl bg-gray-100 text-sm font-bold text-black">
                {filteredStandings.length} баг
              </span>
            </div>
          </div>

          {/* LEAGUE TABS */}
          <div className="p-4 border-b border-black/10">
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => setSelectedLeague("all")}
                className={`shrink-0 px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                  selectedLeague === "all"
                    ? "bg-black text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Бүгд ({data.length})
              </button>

              {leagues.map((league) => {
                const count = data.filter(
                  (team) => team.leagueId === league._id,
                ).length;

                return (
                  <button
                    key={league._id}
                    type="button"
                    onClick={() => setSelectedLeague(league._id)}
                    className={`shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-bold transition ${
                      selectedLeague === league._id
                        ? "bg-black text-white border-black"
                        : "bg-white text-gray-700 border-black/10 hover:bg-gray-100"
                    }`}
                  >
                    {league.logo ? (
                      <img
                        src={league.logo}
                        alt={league.name}
                        className="w-7 h-7 object-contain rounded-md"
                      />
                    ) : (
                      <span>🏆</span>
                    )}

                    <span>{league.name}</span>

                    <span
                      className={`text-xs px-2 py-0.5 rounded-lg ${
                        selectedLeague === league._id
                          ? "bg-white/20 text-white"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SELECTED LEAGUE INFO */}
          {selectedLeague !== "all" && (
            <div className="px-5 py-4 bg-gray-50 border-b border-black/10">
              {leagues
                .filter((league) => league._id === selectedLeague)
                .map((league) => (
                  <div key={league._id} className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white border border-black/10 flex items-center justify-center overflow-hidden">
                      {league.logo ? (
                        <img
                          src={league.logo}
                          alt={league.name}
                          className="w-full h-full object-contain p-1"
                        />
                      ) : (
                        <span className="text-2xl">🏆</span>
                      )}
                    </div>

                    <div>
                      <h3 className="font-extrabold text-black">
                        {league.name}
                      </h3>

                      <p className="text-xs text-gray-500">
                        {league.type === "domestic"
                          ? "🇲🇳 Үндэсний лиг"
                          : "🌐 Олон улсын лиг"}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* TABLE */}
{/* GROUPED LEAGUE TABLES */}
<div className="p-4 space-y-4 bg-gray-50">
  {groupedStandings.map((league) => (
    <details
      key={`${selectedLeague}-${league._id}`}
      open
      className="group bg-white rounded-2xl border border-black/10 overflow-hidden"
    >
      {/* LEAGUE HEADER */}
      <summary className="flex items-center gap-3 p-4 cursor-pointer list-none bg-gray-100 hover:bg-gray-200 transition [&::-webkit-details-marker]:hidden">

        <div className="w-12 h-12 rounded-xl bg-white border border-black/10 flex items-center justify-center shrink-0">
          {league.logo ? (
            <img
              src={league.logo}
              alt={league.name}
              className="w-10 h-10 object-contain"
            />
          ) : (
            <span className="text-xl">🏆</span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-extrabold text-black">
            {league.name}
          </h3>

          <p className="text-xs text-gray-500 mt-1">
            {league._id === "unassigned"
              ? "Лиг сонгоогүй"
              : league.type === "domestic"
                ? "Үндэсний лиг"
                : "Олон улсын лиг"}
          </p>
        </div>

        <span className="text-xs font-bold bg-white rounded-lg px-3 py-2 text-gray-700">
          {league.teams.length} баг
        </span>

        <span className="text-gray-500 transition-transform group-open:rotate-180">
          ▼
        </span>
      </summary>

      {/* GENDER GROUPS */}
      {(["men", "women"] as const).map((gender) => {
        const teams = league.teams.filter(
          (team) => team.gender === gender
        );

        if (teams.length === 0) return null;

        return (
          <div key={gender} className="border-t border-black/10">

            {/* GENDER HEADER */}
            <div className="flex items-center justify-between px-4 py-3 bg-white">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    gender === "men"
                      ? "bg-blue-500"
                      : "bg-purple-500"
                  }`}
                />

                <span className="text-xs font-extrabold text-black">
                  {gender === "men"
                    ? "ЭРЭГТЭЙ"
                    : "ЭМЭГТЭЙ"}
                </span>
              </div>

              <span className="text-xs text-gray-500">
                {teams.length} баг
              </span>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[650px]">

                {/* TABLE HEADER */}
                <div className="grid grid-cols-[.4fr_.7fr_2fr_.6fr_.6fr_.6fr_.8fr_1fr_1.4fr] gap-2 px-4 py-3 bg-gray-50 text-[11px] font-extrabold text-gray-500 border-y border-black/5">
                  <span>#</span>
                  <span>LOGO</span>
                  <span>БАГ</span>
                  <span>P</span>
                  <span>W</span>
                  <span>L</span>
                  <span>ОНОО</span>
                  <span>SET</span>
                  <span className="text-right">
                    ҮЙЛДЭЛ
                  </span>
                </div>

                {/* TEAM ROWS */}
                {teams.map((t, idx) => (
                  <div
                    key={t._id}
                    className="grid grid-cols-[.4fr_.7fr_2fr_.6fr_.6fr_.6fr_.8fr_1fr_1.4fr] gap-2 px-4 py-3 items-center border-b border-black/5 last:border-b-0 hover:bg-gray-50 transition"
                  >
                    <span className="text-sm font-bold text-gray-400">
                      {idx + 1}
                    </span>

                    <div className="w-10 h-10 rounded-xl border border-black/5 bg-gray-50 flex items-center justify-center">
       <img
  src={t.logo || "/user.png"}
  alt={t.teamCode}
  className="w-9 h-9 object-contain"
/>
                    </div>

                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-black truncate">
                        {t.teamName}
                      </div>
<div className="text-[11px] text-gray-500">
  {t.teamCode}

  {league.groups?.length ? (
    <span className="ml-2 rounded-md bg-purple-100 px-2 py-0.5 font-bold text-purple-700">
      {t.group ? `${t.group} хэсэг` : "Хэсэг оноогоогүй"}
    </span>
  ) : null}
</div>
                    </div>

                    <span className="text-sm font-bold text-black">
                      {t.played}
                    </span>

                    <span className="text-sm font-bold text-green-600">
                      {t.won}
                    </span>

                    <span className="text-sm font-bold text-red-500">
                      {t.lost}
                    </span>

                    <span className="text-sm font-extrabold text-black">
                      {t.points}
                    </span>

                    <span className="text-xs font-bold text-gray-600">
                      {t.setText}
                    </span>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          edit(t);
                          window.scrollTo({
                            top: 0,
                            behavior: "smooth",
                          });
                        }}
                        className="px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition"
                      >
                        ✏️
                      </button>

                      <button
                        type="button"
                        onClick={() => remove(t._id)}
                        className="px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 transition"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}

      {league.teams.length === 0 && (
        <div className="p-8 text-center text-sm text-gray-500">
          Энэ лигт баг бүртгэгдээгүй байна.
        </div>
      )}
    </details>
  ))}

  {groupedStandings.length === 0 && (
    <div className="p-8 text-center text-sm text-gray-500">
      Бүртгэлтэй лиг байхгүй байна.
    </div>
  )}
</div>
        </div>
      </div>
    </div>
  );
}
