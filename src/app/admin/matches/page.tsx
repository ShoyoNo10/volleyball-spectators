// "use client";

// import { useCallback, useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";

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
//   competition: string;
// }

// type MatchForm = Omit<Match, "_id">;

// export default function AdminMatches() {
//   const [matches, setMatches] = useState<Match[]>([]);
//   const [uploading, setUploading] = useState(false);
//   const [savingEdit, setSavingEdit] = useState(false);

//   const [logoAFile, setLogoAFile] = useState<File | null>(null);
//   const [logoBFile, setLogoBFile] = useState<File | null>(null);

//   // edit state
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [editLogoAFile, setEditLogoAFile] = useState<File | null>(null);
//   const [editLogoBFile, setEditLogoBFile] = useState<File | null>(null);

//   const [form, setForm] = useState<MatchForm>({
//     date: "",
//     teamA: "",
//     teamB: "",
//     logoA: "",
//     logoB: "",
//     gender: "",
//     time: "",
//     status: "upcoming",
//     liveUrl: "",
//     competition: "VNL 2026",
//   });

//   const [editForm, setEditForm] = useState<MatchForm>({
//     date: "",
//     teamA: "",
//     teamB: "",
//     logoA: "",
//     logoB: "",
//     gender: "",
//     time: "",
//     status: "upcoming",
//     liveUrl: "",
//     competition: "VNL 2026",
//   });

//   const router = useRouter();

//   useEffect(() => {
//     const auth = localStorage.getItem("adminAuth");
//     if (!auth) {
//       router.push("/admin/login");
//     }
//   }, [router]);

//   const load = useCallback(async () => {
//     try {
//       const res = await fetch("/api/matches", { cache: "no-store" });
//       const data: unknown = await res.json();
//       setMatches(Array.isArray(data) ? (data as Match[]) : []);
//     } catch {
//       setMatches([]);
//     }
//   }, []);

//   useEffect(() => {
//     load();
//   }, [load]);

//   const uploadLogo = async (file: File): Promise<string> => {
//     const fd = new FormData();
//     fd.append("file", file);

//     const res = await fetch("/api/upload/logo", {
//       method: "POST",
//       body: fd,
//     });

//     if (!res.ok) throw new Error("Upload failed");

//     const data: unknown = await res.json();
//     const obj =
//       data && typeof data === "object" ? (data as Record<string, unknown>) : null;

//     const url =
//       (obj?.url as string | undefined) ??
//       (obj?.secure_url as string | undefined) ??
//       (obj?.secureUrl as string | undefined);

//     if (!url) throw new Error("Upload url not found");
//     return url;
//   };

//   const addMatch = async () => {
//     try {
//       setUploading(true);

//       let logoA = form.logoA;
//       let logoB = form.logoB;

//       if (logoAFile) logoA = await uploadLogo(logoAFile);
//       if (logoBFile) logoB = await uploadLogo(logoBFile);

//       const payload: MatchForm = {
//         ...form,
//         logoA,
//         logoB,
//         competition: form.competition || "VNL",
//       };

//       const res = await fetch("/api/matches", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       if (!res.ok) throw new Error("Create failed");

//       setForm({
//         date: "",
//         teamA: "",
//         teamB: "",
//         logoA: "",
//         logoB: "",
//         gender: "",
//         time: "",
//         status: "upcoming",
//         liveUrl: "",
//         competition: "VNL 2026",
//       });

//       setLogoAFile(null);
//       setLogoBFile(null);
//       await load();
//     } finally {
//       setUploading(false);
//     }
//   };

//   const remove = async (id: string) => {
//     if (!confirm("Устгах уу?")) return;

//     await fetch("/api/matches", {
//       method: "DELETE",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ id }),
//     });

//     await load();
//   };

//   const updateStatus = async (id: string, status: MatchStatus) => {
//     await fetch("/api/matches", {
//       method: "PATCH",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ id, status }),
//     });

//     await load();
//   };

//   const openEditor = (match: Match) => {
//     setEditingId(match._id);
//     setEditLogoAFile(null);
//     setEditLogoBFile(null);

//     setEditForm({
//       date: match.date || "",
//       teamA: match.teamA || "",
//       teamB: match.teamB || "",
//       logoA: match.logoA || "",
//       logoB: match.logoB || "",
//       gender: match.gender || "",
//       time: match.time || "",
//       status: match.status || "upcoming",
//       liveUrl: match.liveUrl || "",
//       competition: match.competition || "VNL",
//     });
//   };

//   const closeEditor = () => {
//     setEditingId(null);
//     setEditLogoAFile(null);
//     setEditLogoBFile(null);

//     setEditForm({
//       date: "",
//       teamA: "",
//       teamB: "",
//       logoA: "",
//       logoB: "",
//       gender: "",
//       time: "",
//       status: "upcoming",
//       liveUrl: "",
//       competition: "VNL 2026",
//     });
//   };

//   const saveEdit = async () => {
//     if (!editingId) return;

//     try {
//       setSavingEdit(true);

//       let nextLogoA = editForm.logoA;
//       let nextLogoB = editForm.logoB;

//       if (editLogoAFile) nextLogoA = await uploadLogo(editLogoAFile);
//       if (editLogoBFile) nextLogoB = await uploadLogo(editLogoBFile);

//       const payload = {
//         id: editingId,
//         date: editForm.date,
//         time: editForm.time,
//         teamA: editForm.teamA,
//         teamB: editForm.teamB,
//         logoA: nextLogoA,
//         logoB: nextLogoB,
//         gender: editForm.gender,
//         status: editForm.status,
//         liveUrl: editForm.liveUrl,
//         competition: editForm.competition || "VNL",
//       };

//       const res = await fetch("/api/matches", {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       if (!res.ok) throw new Error("Update failed");

//       closeEditor();
//       await load();
//     } finally {
//       setSavingEdit(false);
//     }
//   };

//   const editingMatch = useMemo(
//     () => matches.find((m) => m._id === editingId) || null,
//     [matches, editingId]
//   );

//   const card = "bg-white rounded-2xl shadow-sm border border-black/10";
//   const label = "block text-sm font-bold text-black mb-1";
//   const input =
//     "w-full border border-black/20 bg-white text-black placeholder:text-gray-500 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-black/20";
//   const btn = "px-4 py-2 rounded-xl font-bold transition disabled:opacity-50";
//   const btnPrimary = `${btn} bg-black text-white hover:opacity-90`;
//   const btnSoft = `${btn} bg-gray-100 text-black border border-black/10 hover:bg-gray-200`;
//   const btnDanger = `${btn} bg-red-600 text-white hover:opacity-90`;

//   const genderText = (gender: string) => {
//     return gender?.toLowerCase() === "women" ? "ЭМЭГТЭЙ" : "ЭРЭГТЭЙ";
//   };

//   return (
//     <div className="min-h-screen bg-gray-100">
//       <div className="p-6 max-w-6xl mx-auto space-y-6">
//         {/* Header */}
//         <div>
//           <h1 className="text-3xl font-extrabold text-black">Админ — Тоглолтууд</h1>
//           <div className="text-sm text-gray-600">
//             Тоглолт нэмэх, статус солих, live линк оруулах, бүх мэдээлэл засах.
//           </div>
//         </div>

//         {/* FORM */}
//         <div className={`${card} p-4 space-y-3`}>
//           <div className="text-lg font-extrabold text-black">➕ Тоглолт нэмэх</div>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//             <div>
//               <label className={label}>Огноо</label>
//               <input
//                 type="date"
//                 className={input}
//                 value={form.date}
//                 onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
//               />
//             </div>

//             <div>
//               <label className={label}>Цаг</label>
//               <input
//                 type="time"
//                 className={input}
//                 value={form.time}
//                 onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}
//               />
//             </div>

//             <div>
//               <label className={label}>Төрөл</label>
//               <select
//                 className={input}
//                 value={form.gender}
//                 onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
//               >
//                 <option value="">Сонгох...</option>
//                 <option value="men">ЭРЭГТЭЙ</option>
//                 <option value="women">ЭМЭГТЭЙ</option>
//               </select>
//             </div>

//             <div>
//               <label className={label}>Team A</label>
//               <input
//                 className={input}
//                 placeholder="Ж: Japan"
//                 value={form.teamA}
//                 onChange={(e) => setForm((p) => ({ ...p, teamA: e.target.value }))}
//               />
//             </div>

//             <div>
//               <label className={label}>Team B</label>
//               <input
//                 className={input}
//                 placeholder="Ж: Brazil"
//                 value={form.teamB}
//                 onChange={(e) => setForm((p) => ({ ...p, teamB: e.target.value }))}
//               />
//             </div>

//             <div>
//               <label className={label}>Тэмцээн</label>
//               <input
//                 className={input}
//                 placeholder="Ж: VNL 2026"
//                 value={form.competition}
//                 onChange={(e) =>
//                   setForm((p) => ({ ...p, competition: e.target.value }))
//                 }
//               />
//             </div>

//             <div className={`${card} p-3`}>
//               <div className="text-sm font-extrabold text-black">Logo A</div>
//               <input
//                 type="file"
//                 accept="image/*"
//                 className="mt-2 block w-full text-sm"
//                 onChange={(e) => setLogoAFile(e.target.files?.[0] || null)}
//               />
//             </div>

//             <div className={`${card} p-3`}>
//               <div className="text-sm font-extrabold text-black">Logo B</div>
//               <input
//                 type="file"
//                 accept="image/*"
//                 className="mt-2 block w-full text-sm"
//                 onChange={(e) => setLogoBFile(e.target.files?.[0] || null)}
//               />
//             </div>

//             <div className={`${card} p-3`}>
//               <div className="text-sm font-extrabold text-black">Status (шинэ)</div>
//               <select
//                 className={`${input} mt-2`}
//                 value={form.status}
//                 onChange={(e) =>
//                   setForm((p) => ({ ...p, status: e.target.value as MatchStatus }))
//                 }
//               >
//                 <option value="upcoming">UPCOMING</option>
//                 <option value="live">LIVE</option>
//                 <option value="finished">FINISHED</option>
//               </select>
//             </div>
//           </div>

//           <button disabled={uploading} onClick={addMatch} className={btnPrimary}>
//             {uploading ? "Оруулж байна..." : "➕ Тоглолт нэмэх"}
//           </button>
//         </div>

//         {/* LIST */}
//         <div className={`${card} overflow-hidden`}>
//           <div className="px-4 py-3 border-b border-black/10 flex items-center justify-between">
//             <div className="text-lg font-extrabold text-black">Жагсаалт</div>
//             <div className="text-sm text-gray-600">{matches.length} тоглолт</div>
//           </div>

//           <div className="divide-y divide-black/10">
//             {matches.length === 0 ? (
//               <div className="px-4 py-6 text-center text-gray-600">
//                 Одоогоор мэдээлэл алга.
//               </div>
//             ) : (
//               matches.map((m) => (
//                 <div
//                   key={m._id}
//                   className="px-4 py-3 flex items-start justify-between gap-4"
//                 >
//                   <div className="min-w-0 flex-1">
//                     <div className="flex items-center gap-3 mb-2">
//                       <div className="w-10 h-10 rounded-full overflow-hidden border border-black/10 bg-gray-100 shrink-0">
//                         {m.logoA ? (
//                           <img
//                             src={m.logoA}
//                             alt={m.teamA}
//                             className="w-full h-full object-cover"
//                           />
//                         ) : (
//                           <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-500">
//                             A
//                           </div>
//                         )}
//                       </div>

//                       <div className="font-extrabold text-black truncate">
//                         {m.teamA} <span className="text-gray-400">vs</span> {m.teamB}
//                       </div>

//                       <div className="w-10 h-10 rounded-full overflow-hidden border border-black/10 bg-gray-100 shrink-0">
//                         {m.logoB ? (
//                           <img
//                             src={m.logoB}
//                             alt={m.teamB}
//                             className="w-full h-full object-cover"
//                           />
//                         ) : (
//                           <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-500">
//                             B
//                           </div>
//                         )}
//                       </div>
//                     </div>

//                     <div className="text-sm text-gray-700">
//                       <b>{m.competition || "VNL"}</b> • {m.date} • {m.time} •{" "}
//                       {genderText(m.gender)}
//                     </div>

//                     <div className="text-sm text-gray-600 mt-1">
//                       Live:{" "}
//                       {m.liveUrl ? (
//                         <a
//                           href={m.liveUrl}
//                           target="_blank"
//                           rel="noopener noreferrer"
//                           className="text-blue-600 underline break-all"
//                         >
//                           {m.liveUrl}
//                         </a>
//                       ) : (
//                         <span className="text-gray-500">Линк байхгүй</span>
//                       )}
//                     </div>
//                   </div>

//                   <div className="flex flex-col md:flex-row gap-2 items-stretch md:items-center shrink-0">
//                     <select
//                       value={m.status}
//                       onChange={(e) => updateStatus(m._id, e.target.value as MatchStatus)}
//                       className="border border-black/20 rounded-xl px-3 py-2 bg-white text-black font-bold"
//                     >
//                       <option value="live">LIVE</option>
//                       <option value="upcoming">UPCOMING</option>
//                       <option value="finished">FINISHED</option>
//                     </select>

//                     <button onClick={() => openEditor(m)} className={btnSoft}>
//                       ✏️ Засах
//                     </button>

//                     <button onClick={() => remove(m._id)} className={btnDanger}>
//                       🗑
//                     </button>
//                   </div>
//                 </div>
//               ))
//             )}
//           </div>
//         </div>

//         {/* EDIT MODAL */}
//         {editingId && (
//           <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
//             <div className="bg-white rounded-2xl w-full max-w-3xl overflow-hidden max-h-[90vh] overflow-y-auto">
//               <div className="px-5 py-4 border-b border-black/10">
//                 <div className="text-lg font-extrabold text-black">Тоглолт засах</div>
//                 <div className="text-sm text-gray-600">
//                   {editingMatch ? (
//                     <>
//                       <b>{editingMatch.teamA}</b> vs <b>{editingMatch.teamB}</b>
//                     </>
//                   ) : (
//                     "..."
//                   )}
//                 </div>
//               </div>

//               <div className="p-5 space-y-4">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                   <div>
//                     <label className={label}>Огноо</label>
//                     <input
//                       type="date"
//                       className={input}
//                       value={editForm.date}
//                       onChange={(e) =>
//                         setEditForm((p) => ({ ...p, date: e.target.value }))
//                       }
//                     />
//                   </div>

//                   <div>
//                     <label className={label}>Цаг</label>
//                     <input
//                       type="time"
//                       className={input}
//                       value={editForm.time}
//                       onChange={(e) =>
//                         setEditForm((p) => ({ ...p, time: e.target.value }))
//                       }
//                     />
//                   </div>

//                   <div>
//                     <label className={label}>Team A</label>
//                     <input
//                       className={input}
//                       value={editForm.teamA}
//                       onChange={(e) =>
//                         setEditForm((p) => ({ ...p, teamA: e.target.value }))
//                       }
//                     />
//                   </div>

//                   <div>
//                     <label className={label}>Team B</label>
//                     <input
//                       className={input}
//                       value={editForm.teamB}
//                       onChange={(e) =>
//                         setEditForm((p) => ({ ...p, teamB: e.target.value }))
//                       }
//                     />
//                   </div>

//                   <div>
//                     <label className={label}>Төрөл</label>
//                     <select
//                       className={input}
//                       value={editForm.gender}
//                       onChange={(e) =>
//                         setEditForm((p) => ({ ...p, gender: e.target.value }))
//                       }
//                     >
//                       <option value="">Сонгох...</option>
//                       <option value="men">ЭРЭГТЭЙ</option>
//                       <option value="women">ЭМЭГТЭЙ</option>
//                     </select>
//                   </div>

//                   <div>
//                     <label className={label}>Status</label>
//                     <select
//                       className={input}
//                       value={editForm.status}
//                       onChange={(e) =>
//                         setEditForm((p) => ({
//                           ...p,
//                           status: e.target.value as MatchStatus,
//                         }))
//                       }
//                     >
//                       <option value="upcoming">UPCOMING</option>
//                       <option value="live">LIVE</option>
//                       <option value="finished">FINISHED</option>
//                     </select>
//                   </div>

//                   <div className="md:col-span-2">
//                     <label className={label}>Тэмцээн</label>
//                     <input
//                       className={input}
//                       placeholder="Ж: VNL 2026"
//                       value={editForm.competition}
//                       onChange={(e) =>
//                         setEditForm((p) => ({ ...p, competition: e.target.value }))
//                       }
//                     />
//                   </div>

//                   <div className="md:col-span-2">
//                     <label className={label}>Live URL</label>
//                     <input
//                       className={input}
//                       placeholder="https://..."
//                       value={editForm.liveUrl}
//                       onChange={(e) =>
//                         setEditForm((p) => ({ ...p, liveUrl: e.target.value }))
//                       }
//                     />
//                     <div className="text-xs text-gray-600 mt-1">
//                       Хоосон байвал линкгүй гэж үзнэ.
//                     </div>
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div className={`${card} p-3`}>
//                     <div className="text-sm font-extrabold text-black mb-2">
//                       Logo A
//                     </div>

//                     {editForm.logoA ? (
//                       <div className="w-20 h-20 rounded-xl overflow-hidden border border-black/10 bg-gray-100 mb-3">
//                         <img
//                           src={editForm.logoA}
//                           alt={editForm.teamA || "logoA"}
//                           className="w-full h-full object-cover"
//                         />
//                       </div>
//                     ) : null}

//                     <input
//                       type="file"
//                       accept="image/*"
//                       className="block w-full text-sm"
//                       onChange={(e) => setEditLogoAFile(e.target.files?.[0] || null)}
//                     />
//                   </div>

//                   <div className={`${card} p-3`}>
//                     <div className="text-sm font-extrabold text-black mb-2">
//                       Logo B
//                     </div>

//                     {editForm.logoB ? (
//                       <div className="w-20 h-20 rounded-xl overflow-hidden border border-black/10 bg-gray-100 mb-3">
//                         <img
//                           src={editForm.logoB}
//                           alt={editForm.teamB || "logoB"}
//                           className="w-full h-full object-cover"
//                         />
//                       </div>
//                     ) : null}

//                     <input
//                       type="file"
//                       accept="image/*"
//                       className="block w-full text-sm"
//                       onChange={(e) => setEditLogoBFile(e.target.files?.[0] || null)}
//                     />
//                   </div>
//                 </div>
//               </div>

//               <div className="px-5 py-4 border-t border-black/10 flex justify-end gap-2">
//                 <button className={btnSoft} onClick={closeEditor}>
//                   Болих
//                 </button>
//                 <button
//                   className={btnPrimary}
//                   onClick={saveEdit}
//                   disabled={savingEdit}
//                 >
//                   {savingEdit ? "Хадгалж байна..." : "Хадгалах"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }






"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type MatchStatus = "live" | "upcoming" | "finished";

interface Match {
  _id: string;
  date: string;
  teamA: string;
  teamB: string;
  gender: string;
  time: string;
  status: MatchStatus;
  liveUrl: string;
  competition: string;
  coverImage: string;
}

type MatchForm = Omit<Match, "_id">;

const emptyForm: MatchForm = {
  date: "",
  teamA: "",
  teamB: "",
  gender: "",
  time: "",
  status: "upcoming",
  liveUrl: "",
  competition: "VNL 2026",
  coverImage: "",
};

export default function AdminMatches() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [form, setForm] = useState<MatchForm>(emptyForm);
  const [editForm, setEditForm] = useState<MatchForm>(emptyForm);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [editCoverFile, setEditCoverFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem("adminAuth")) router.push("/admin/login");
  }, [router]);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/matches", { cache: "no-store" });
      const data = await res.json();
      setMatches(Array.isArray(data) ? data : []);
    } catch {
      setMatches([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const uploadImage = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);

    // existing uploader can still be reused even though this is no longer a logo
    const res = await fetch("/api/upload/logo", {
      method: "POST",
      body: fd,
    });

    if (!res.ok) throw new Error("Upload failed");
    const data = await res.json();
    const url = data?.url ?? data?.secure_url ?? data?.secureUrl;
    if (!url) throw new Error("Upload url not found");
    return url as string;
  };

  const addMatch = async () => {
    try {
      setUploading(true);
      let coverImage = form.coverImage;
      if (coverFile) coverImage = await uploadImage(coverFile);

      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          coverImage,
          competition: form.competition || "VNL",
        }),
      });

      if (!res.ok) throw new Error("Create failed");
      setForm(emptyForm);
      setCoverFile(null);
      await load();
    } finally {
      setUploading(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Устгах уу?")) return;
    await fetch("/api/matches", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await load();
  };

  const updateStatus = async (id: string, status: MatchStatus) => {
    await fetch("/api/matches", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await load();
  };

  const openEditor = (match: Match) => {
    setEditingId(match._id);
    setEditCoverFile(null);
    setEditForm({
      date: match.date || "",
      teamA: match.teamA || "",
      teamB: match.teamB || "",
      gender: match.gender || "",
      time: match.time || "",
      status: match.status || "upcoming",
      liveUrl: match.liveUrl || "",
      competition: match.competition || "VNL",
      coverImage: match.coverImage || "",
    });
  };

  const closeEditor = () => {
    setEditingId(null);
    setEditCoverFile(null);
    setEditForm(emptyForm);
  };

  const saveEdit = async () => {
    if (!editingId) return;

    try {
      setSavingEdit(true);
      let coverImage = editForm.coverImage;
      if (editCoverFile) coverImage = await uploadImage(editCoverFile);

      const res = await fetch("/api/matches", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          ...editForm,
          coverImage,
          competition: editForm.competition || "VNL",
        }),
      });

      if (!res.ok) throw new Error("Update failed");
      closeEditor();
      await load();
    } finally {
      setSavingEdit(false);
    }
  };

  const editingMatch = useMemo(
    () => matches.find((m) => m._id === editingId) || null,
    [matches, editingId],
  );

  const card = "bg-white rounded-2xl shadow-sm border border-black/10";
  const label = "block text-sm font-bold text-black mb-1";
  const input = "w-full border border-black/20 bg-white text-black placeholder:text-gray-500 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-black/20";
  const btn = "px-4 py-2 rounded-xl font-bold transition disabled:opacity-50";
  const btnPrimary = `${btn} bg-black text-white hover:opacity-90`;
  const btnSoft = `${btn} bg-gray-100 text-black border border-black/10 hover:bg-gray-200`;
  const btnDanger = `${btn} bg-red-600 text-white hover:opacity-90`;

  const genderText = (gender: string) =>
    gender?.toLowerCase() === "women" ? "ЭМЭГТЭЙ" : "ЭРЭГТЭЙ";

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <div>
          <h1 className="text-3xl font-extrabold text-black">Админ — Тоглолтууд</h1>
          <div className="text-sm text-gray-600">2 багийн logo биш, тоглолт бүрт нэг cover зураг ашиглана.</div>
        </div>

        <div className={`${card} space-y-4 p-4`}>
          <div className="text-lg font-extrabold text-black">➕ Тоглолт нэмэх</div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Field label="Огноо">
              <input type="date" className={input} value={form.date} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} />
            </Field>
            <Field label="Цаг">
              <input type="time" className={input} value={form.time} onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))} />
            </Field>
            <Field label="Төрөл">
              <select className={input} value={form.gender} onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}>
                <option value="">Сонгох...</option>
                <option value="men">ЭРЭГТЭЙ</option>
                <option value="women">ЭМЭГТЭЙ</option>
              </select>
            </Field>
            <Field label="Team A">
              <input className={input} placeholder="Ж: Japan" value={form.teamA} onChange={(e) => setForm((p) => ({ ...p, teamA: e.target.value }))} />
            </Field>
            <Field label="Team B">
              <input className={input} placeholder="Ж: Brazil" value={form.teamB} onChange={(e) => setForm((p) => ({ ...p, teamB: e.target.value }))} />
            </Field>
            <Field label="Тэмцээн">
              <input className={input} placeholder="Ж: VNL 2026" value={form.competition} onChange={(e) => setForm((p) => ({ ...p, competition: e.target.value }))} />
            </Field>
            <Field label="Status">
              <select className={input} value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as MatchStatus }))}>
                <option value="upcoming">UPCOMING</option>
                <option value="live">LIVE</option>
                <option value="finished">FINISHED</option>
              </select>
            </Field>
            <Field label="Live URL">
              <input className={input} placeholder="https://..." value={form.liveUrl} onChange={(e) => setForm((p) => ({ ...p, liveUrl: e.target.value }))} />
            </Field>
            <div className={`${card} p-3`}>
              <div className="text-sm font-extrabold text-black">Тоглолтын cover зураг</div>
              <div className="mt-1 text-xs text-gray-500">16:9 зураг хамгийн гоё харагдана.</div>
              <input type="file" accept="image/*" className="mt-2 block w-full text-sm" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} />
            </div>
          </div>

          <button disabled={uploading} onClick={addMatch} className={btnPrimary}>
            {uploading ? "Оруулж байна..." : "➕ Тоглолт нэмэх"}
          </button>
        </div>

        <div className={`${card} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
            <div className="text-lg font-extrabold text-black">Жагсаалт</div>
            <div className="text-sm text-gray-600">{matches.length} тоглолт</div>
          </div>

          <div className="divide-y divide-black/10">
            {matches.length === 0 ? (
              <div className="px-4 py-6 text-center text-gray-600">Одоогоор мэдээлэл алга.</div>
            ) : (
              matches.map((m) => (
                <div key={m._id} className="flex items-start justify-between gap-4 px-4 py-3">
                  <div className="flex min-w-0 flex-1 gap-3">
                    <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-gray-100">
                      {m.coverImage ? (
                        <img src={m.coverImage} alt={`${m.teamA} vs ${m.teamB}`} className="absolute inset-0 h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-500">NO COVER</div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="truncate font-extrabold text-black">{m.teamA} <span className="text-gray-400">vs</span> {m.teamB}</div>
                      <div className="mt-1 text-sm text-gray-700"><b>{m.competition || "VNL"}</b> • {m.date} • {m.time} • {genderText(m.gender)}</div>
                      <div className="mt-1 break-all text-sm text-gray-600">Live: {m.liveUrl || "Линк байхгүй"}</div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-stretch gap-2 md:flex-row md:items-center">
                    <select value={m.status} onChange={(e) => updateStatus(m._id, e.target.value as MatchStatus)} className="rounded-xl border border-black/20 bg-white px-3 py-2 font-bold text-black">
                      <option value="live">LIVE</option>
                      <option value="upcoming">UPCOMING</option>
                      <option value="finished">FINISHED</option>
                    </select>
                    <button onClick={() => openEditor(m)} className={btnSoft}>✏️ Засах</button>
                    <button onClick={() => remove(m._id)} className={btnDanger}>🗑</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {editingId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white">
              <div className="border-b border-black/10 px-5 py-4">
                <div className="text-lg font-extrabold text-black">Тоглолт засах</div>
                <div className="text-sm text-gray-600">{editingMatch ? `${editingMatch.teamA} vs ${editingMatch.teamB}` : "..."}</div>
              </div>

              <div className="space-y-4 p-5">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <Field label="Огноо"><input type="date" className={input} value={editForm.date} onChange={(e) => setEditForm((p) => ({ ...p, date: e.target.value }))} /></Field>
                  <Field label="Цаг"><input type="time" className={input} value={editForm.time} onChange={(e) => setEditForm((p) => ({ ...p, time: e.target.value }))} /></Field>
                  <Field label="Team A"><input className={input} value={editForm.teamA} onChange={(e) => setEditForm((p) => ({ ...p, teamA: e.target.value }))} /></Field>
                  <Field label="Team B"><input className={input} value={editForm.teamB} onChange={(e) => setEditForm((p) => ({ ...p, teamB: e.target.value }))} /></Field>
                  <Field label="Төрөл"><select className={input} value={editForm.gender} onChange={(e) => setEditForm((p) => ({ ...p, gender: e.target.value }))}><option value="">Сонгох...</option><option value="men">ЭРЭГТЭЙ</option><option value="women">ЭМЭГТЭЙ</option></select></Field>
                  <Field label="Status"><select className={input} value={editForm.status} onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value as MatchStatus }))}><option value="upcoming">UPCOMING</option><option value="live">LIVE</option><option value="finished">FINISHED</option></select></Field>
                  <Field label="Тэмцээн"><input className={input} value={editForm.competition} onChange={(e) => setEditForm((p) => ({ ...p, competition: e.target.value }))} /></Field>
                  <Field label="Live URL"><input className={input} value={editForm.liveUrl} onChange={(e) => setEditForm((p) => ({ ...p, liveUrl: e.target.value }))} /></Field>
                </div>

                <div className={`${card} p-3`}>
                  <div className="text-sm font-extrabold text-black">Cover зураг</div>
                  {editForm.coverImage && <div className="relative mt-3 aspect-video w-56 overflow-hidden rounded-xl bg-gray-100"><img src={editForm.coverImage} alt="cover" className="absolute inset-0 h-full w-full object-cover" /></div>}
                  <input type="file" accept="image/*" className="mt-3 block w-full text-sm" onChange={(e) => setEditCoverFile(e.target.files?.[0] || null)} />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-black/10 px-5 py-4">
                <button className={btnSoft} onClick={closeEditor}>Болих</button>
                <button className={btnPrimary} onClick={saveEdit} disabled={savingEdit}>{savingEdit ? "Хадгалж байна..." : "Хадгалах"}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-bold text-black">{label}</label>
      {children}
    </div>
  );
}