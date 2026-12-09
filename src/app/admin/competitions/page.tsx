// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";

// type Category = "international" | "leagues";

// interface Competition {
//   _id: string;
//   name: string;
//   logo: string;
//   category?: Category;
// }

// const categories = [
//   { value: "international", label: "ОЛОН УЛС" },
//   { value: "leagues", label: "ЛИГҮҮД" },
// ] as const;

// export default function AdminCompetitions() {
//   const router = useRouter();

//   const [data, setData] = useState<Competition[]>([]);
//   const [name, setName] = useState("");
//   const [category, setCategory] = useState<Category>("international");
//   const [filter, setFilter] = useState<Category>("international");
//   const [logoFile, setLogoFile] = useState<File | null>(null);
//   const [editing, setEditing] = useState<Competition | null>(null);
//   const [saving, setSaving] = useState(false);

//   const load = async () => {
//     const res = await fetch("/api/competitions", {
//       cache: "no-store",
//     });
//     const result: Competition[] = await res.json();
//     setData(Array.isArray(result) ? result : []);
//   };

//   useEffect(() => {
//     if (!localStorage.getItem("adminAuth")) {
//       router.push("/admin/login");
//     }
//   }, [router]);

//   useEffect(() => {
//     load();
//   }, []);

//   const uploadLogo = async (file: File) => {
//     const fd = new FormData();
//     fd.append("file", file);

//     const res = await fetch("/api/upload/logo", {
//       method: "POST",
//       body: fd,
//     });

//     if (!res.ok) throw new Error("Зураг upload хийхэд алдаа гарлаа");

//     const result = await res.json();
//     const url: string = result.secure_url || result.url;

//     if (!url) throw new Error("Зургийн URL олдсонгүй");
//     return url;
//   };

//   const reset = () => {
//     setName("");
//     setCategory("international");
//     setLogoFile(null);
//     setEditing(null);
//   };

//   const add = async () => {
//     if (!name.trim() || !logoFile) {
//       alert("Нэр болон зураг оруулна уу");
//       return;
//     }

//     setSaving(true);

//     try {
//       const logo = await uploadLogo(logoFile);

//       const res = await fetch("/api/competitions", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           name: name.trim(),
//           logo,
//           category,
//         }),
//       });

//       if (!res.ok) throw new Error("Нэмэхэд алдаа гарлаа");

//       reset();
//       setFilter(category);
//       await load();
//     } catch (error) {
//       alert(error instanceof Error ? error.message : "Алдаа гарлаа");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const update = async () => {
//     if (!editing) return;

//     setSaving(true);

//     try {
//       let logo = editing.logo;
//       if (logoFile) logo = await uploadLogo(logoFile);

//       const res = await fetch("/api/competitions", {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           id: editing._id,
//           name: editing.name.trim(),
//           logo,
//           category: editing.category || "international",
//         }),
//       });

//       if (!res.ok) throw new Error("Засахад алдаа гарлаа");

//       setFilter(editing.category || "international");
//       reset();
//       await load();
//     } catch (error) {
//       alert(error instanceof Error ? error.message : "Алдаа гарлаа");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const remove = async (id: string) => {
//     if (!confirm("Энэ тэмцээнийг устгах уу?")) return;

//     const res = await fetch("/api/competitions", {
//       method: "DELETE",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ id }),
//     });

//     if (!res.ok) {
//       alert("Устгахад алдаа гарлаа");
//       return;
//     }

//     if (editing?._id === id) reset();
//     await load();
//   };

//   const previewLogo = useMemo(() => {
//     if (logoFile) return URL.createObjectURL(logoFile);
//     return editing?.logo || "";
//   }, [logoFile, editing?.logo]);

//   useEffect(() => {
//     if (!logoFile || !previewLogo.startsWith("blob:")) return;
//     return () => URL.revokeObjectURL(previewLogo);
//   }, [logoFile, previewLogo]);

//   const filtered = data.filter(
//     (c) => (c.category || "international") === filter
//   );

//   const count = (value: Category) =>
//     data.filter((c) => (c.category || "international") === value).length;

//   return (
//     <div className="min-h-screen bg-slate-950 p-4 text-white sm:p-8">
//       <div className="mx-auto max-w-6xl space-y-6">
//         <div className="flex items-center justify-between gap-3">
//           <div>
//             <h1 className="text-2xl font-extrabold">
//               Competitions Admin
//             </h1>
//             <p className="mt-1 text-xs text-slate-400">
//               Тэмцээн нэмэх • засах • ангилах • устгах
//             </p>
//           </div>
//           <span className="text-xs text-slate-400">
//             Нийт: <b className="text-white">{data.length}</b>
//           </span>
//         </div>

//         <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
//           <div className="lg:col-span-2">
//             <div className="rounded-3xl border border-white/10 bg-slate-900/40 p-5">
//               <div className="mb-5 flex items-center justify-between">
//                 <h2 className="text-sm font-extrabold">
//                   {editing ? "✏️ Тэмцээн засах" : "➕ Тэмцээн нэмэх"}
//                 </h2>
//                 {editing && (
//                   <button
//                     onClick={reset}
//                     className="rounded-xl bg-white/10 px-3 py-1.5 text-xs"
//                   >
//                     Болих
//                   </button>
//                 )}
//               </div>

//               <label className="mb-2 block text-[11px] font-bold text-slate-300">
//                 ТЭМЦЭЭНИЙ НЭР
//               </label>
//               <input
//                 value={editing ? editing.name : name}
//                 onChange={(e) =>
//                   editing
//                     ? setEditing({ ...editing, name: e.target.value })
//                     : setName(e.target.value)
//                 }
//                 placeholder="Жишээ: VNL 2026"
//                 className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm outline-none focus:border-pink-500"
//               />

//               <label className="mb-2 mt-5 block text-[11px] font-bold text-slate-300">
//                 АНГИЛАЛ
//               </label>
//               <div className="grid grid-cols-2 gap-2">
//                 {categories.map((c) => {
//                   const active = editing
//                     ? (editing.category || "international") === c.value
//                     : category === c.value;

//                   return (
//                     <button
//                       key={c.value}
//                       type="button"
//                       onClick={() =>
//                         editing
//                           ? setEditing({ ...editing, category: c.value })
//                           : setCategory(c.value)
//                       }
//                       className={`rounded-xl border px-2 py-3 text-xs font-black transition ${
//                         active
//                           ? "border-pink-500 bg-pink-500 text-white"
//                           : "border-white/10 bg-white/5 text-white/50"
//                       }`}
//                     >
//                       {c.label}
//                     </button>
//                   );
//                 })}
//               </div>

//               <label className="mb-2 mt-5 block text-[11px] font-bold text-slate-300">
//                 LOGO
//               </label>
//               <label className="inline-flex cursor-pointer rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold hover:bg-white/15">
//                 Зураг сонгох
//                 <input
//                   type="file"
//                   accept="image/*"
//                   className="hidden"
//                   onChange={(e) =>
//                     setLogoFile(e.target.files?.[0] || null)
//                   }
//                 />
//               </label>
//               <p className="mt-2 truncate text-[11px] text-slate-400">
//                 {logoFile?.name || "Файл сонгоогүй"}
//               </p>

//               {previewLogo && (
//                 <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 p-3">
//                   <img
//                     src={previewLogo}
//                     alt="Preview"
//                     className="h-16 w-16 rounded-xl object-contain"
//                   />
//                   <div className="min-w-0">
//                     <p className="truncate text-sm font-bold">
//                       {editing ? editing.name : name || "Preview"}
//                     </p>
//                     <p className="mt-1 text-[10px] text-pink-400">
//                       {(editing?.category || category) === "international"
//                         ? "ОЛОН УЛС"
//                         : "ЛИГҮҮД"}
//                     </p>
//                   </div>
//                 </div>
//               )}

//               <button
//                 onClick={editing ? update : add}
//                 disabled={saving}
//                 className="mt-5 w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3 text-sm font-extrabold transition hover:opacity-90 disabled:opacity-50"
//               >
//                 {saving
//                   ? "Түр хүлээнэ үү..."
//                   : editing
//                     ? "Шинэчлэх"
//                     : "Нэмэх"}
//               </button>
//             </div>
//           </div>

//           <div className="lg:col-span-3">
//             <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5">
//               {categories.map((c) => (
//                 <button
//                   key={c.value}
//                   onClick={() => setFilter(c.value)}
//                   className={`rounded-xl px-2 py-3 text-xs font-black transition ${
//                     filter === c.value
//                       ? "bg-pink-500 text-white"
//                       : "text-white/50 hover:text-white"
//                   }`}
//                 >
//                   {c.label} ({count(c.value)})
//                 </button>
//               ))}
//             </div>

//             <div className="mb-3 flex items-center justify-between">
//               <h2 className="text-sm font-extrabold">
//                 {filter === "international" ? "Олон улс" : "Лигүүд"}
//               </h2>
//               <button
//                 onClick={load}
//                 className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold"
//               >
//                 Refresh
//               </button>
//             </div>

//             {filtered.length === 0 ? (
//               <div className="rounded-3xl border border-white/10 bg-slate-900/30 p-10 text-center text-sm text-slate-400">
//                 Энэ ангилалд тэмцээн байхгүй
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//                 {filtered.map((c) => (
//                   <div
//                     key={c._id}
//                     className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 p-4"
//                   >
//                     <div className="flex items-center gap-3">
//                       <img
//                         src={c.logo}
//                         alt={c.name}
//                         className="h-14 w-14 rounded-xl bg-black/40 object-contain"
//                       />
//                       <div className="min-w-0 flex-1">
//                         <p className="truncate text-sm font-extrabold">
//                           {c.name}
//                         </p>
//                         <p className="mt-1 text-[10px] font-bold text-pink-400">
//                           {(c.category || "international") === "international"
//                             ? "ОЛОН УЛС"
//                             : "ЛИГҮҮД"}
//                         </p>
//                       </div>
//                     </div>

//                     <div className="mt-4 flex justify-end gap-2">
//                       <button
//                         onClick={() => {
//                           setEditing({ ...c });
//                           setLogoFile(null);
//                           window.scrollTo({
//                             top: 0,
//                             behavior: "smooth",
//                           });
//                         }}
//                         className="rounded-xl bg-white/10 px-4 py-2 text-xs font-bold"
//                       >
//                         Засах
//                       </button>
//                       <button
//                         onClick={() => remove(c._id)}
//                         className="rounded-xl bg-red-500/15 px-4 py-2 text-xs font-bold text-red-300"
//                       >
//                         Устгах
//                       </button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Category = "international" | "leagues";

interface Competition {
  _id: string;
  name: string;
  logo: string;
  category?: Category;
  order?: number;
}

const categories = [
  { value: "international", label: "ОЛОН УЛС" },
  { value: "leagues", label: "ЛИГҮҮД" },
] as const;

export default function AdminCompetitions() {
  const router = useRouter();

  const [data, setData] = useState<Competition[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("international");
  const [filter, setFilter] = useState<Category>("international");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [editing, setEditing] = useState<Competition | null>(null);
  const [saving, setSaving] = useState(false);
  const [order, setOrder] = useState("999");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [orderSaving, setOrderSaving] = useState(false);
  const validOrder = (n: number) =>
    Number.isInteger(n) && n >= 1 && n <= 999999;
  const getOrder = (n?: number) => (validOrder(Number(n)) ? Number(n) : 999);

  const load = async () => {
    const res = await fetch("/api/competitions", {
      cache: "no-store",
    });
    const result: Competition[] = await res.json();
    const list = Array.isArray(result) ? result : [];
    setData(list);
    setDrafts(
      Object.fromEntries(list.map((c) => [c._id, String(getOrder(c.order))])),
    );
  };

  useEffect(() => {
    if (!localStorage.getItem("adminAuth")) {
      router.push("/admin/login");
    }
  }, [router]);

  useEffect(() => {
    load();
  }, []);

  const uploadLogo = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);

    const res = await fetch("/api/upload/logo", {
      method: "POST",
      body: fd,
    });

    if (!res.ok) throw new Error("Зураг upload хийхэд алдаа гарлаа");

    const result = await res.json();
    const url: string = result.secure_url || result.url;

    if (!url) throw new Error("Зургийн URL олдсонгүй");
    return url;
  };

  const reset = () => {
    setName("");
    setCategory("international");
    setLogoFile(null);
    setEditing(null);
    setOrder("999");
  };

  const add = async () => {
    if (!name.trim() || !logoFile) {
      alert("Нэр болон зураг оруулна уу");
      return;
    }

    if (!validOrder(Number(order))) {
      alert("Дараалал буруу байна");
      return;
    }
    setSaving(true);

    try {
      const logo = await uploadLogo(logoFile);

      const res = await fetch("/api/competitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          logo,
          category,
          order: Number(order),
        }),
      });

      if (!res.ok) throw new Error("Нэмэхэд алдаа гарлаа");

      reset();
      setFilter(category);
      await load();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Алдаа гарлаа");
    } finally {
      setSaving(false);
    }
  };

  const update = async () => {
    if (!editing) return;
    if (!validOrder(Number(order))) {
      alert("Дараалал буруу байна");
      return;
    }

    setSaving(true);

    try {
      let logo = editing.logo;
      if (logoFile) logo = await uploadLogo(logoFile);

      const res = await fetch("/api/competitions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing._id,
          name: editing.name.trim(),
          logo,
          category: editing.category || "international",
          order: Number(order),
        }),
      });

      if (!res.ok) throw new Error("Засахад алдаа гарлаа");

      setFilter(editing.category || "international");
      reset();
      await load();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Алдаа гарлаа");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Энэ тэмцээнийг устгах уу?")) return;

    const res = await fetch("/api/competitions", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    if (!res.ok) {
      alert("Устгахад алдаа гарлаа");
      return;
    }

    if (editing?._id === id) reset();
    await load();
  };

  const saveOrders = async () => {
    const items = data
      .map((c) => ({
        id: c._id,
        order: Number(drafts[c._id] ?? getOrder(c.order)),
      }))
      .filter((item, i) => item.order !== getOrder(data[i].order));
    if (!items.length) return;
    if (items.some((item) => !validOrder(item.order))) {
      alert("Дараалал 1-999999 байх ёстой");
      return;
    }
    setOrderSaving(true);
    try {
      const res = await fetch("/api/competitions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) throw new Error("Дараалал хадгалахад алдаа гарлаа");
      await load();
      reset();
      alert("Дараалал хадгалагдлаа");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Алдаа гарлаа");
    } finally {
      setOrderSaving(false);
    }
  };

  const previewLogo = useMemo(() => {
    if (logoFile) return URL.createObjectURL(logoFile);
    return editing?.logo || "";
  }, [logoFile, editing?.logo]);

  useEffect(() => {
    if (!logoFile || !previewLogo.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(previewLogo);
  }, [logoFile, previewLogo]);

  const filtered = data.filter(
    (c) => (c.category || "international") === filter,
  );

  const count = (value: Category) =>
    data.filter((c) => (c.category || "international") === value).length;

  return (
    <div className="min-h-screen bg-slate-950 p-4 text-white sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold">Competitions Admin</h1>
            <p className="mt-1 text-xs text-slate-400">
              Тэмцээн нэмэх • засах • ангилах • устгах
            </p>
          </div>
          <span className="text-xs text-slate-400">
            Нийт: <b className="text-white">{data.length}</b>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="rounded-3xl border border-white/10 bg-slate-900/40 p-5">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-sm font-extrabold">
                  {editing ? "✏️ Тэмцээн засах" : "➕ Тэмцээн нэмэх"}
                </h2>
                {editing && (
                  <button
                    onClick={reset}
                    className="rounded-xl bg-white/10 px-3 py-1.5 text-xs"
                  >
                    Болих
                  </button>
                )}
              </div>

              <label className="mb-2 block text-[11px] font-bold text-slate-300">
                ТЭМЦЭЭНИЙ НЭР
              </label>
              <input
                value={editing ? editing.name : name}
                onChange={(e) =>
                  editing
                    ? setEditing({ ...editing, name: e.target.value })
                    : setName(e.target.value)
                }
                placeholder="Жишээ: VNL 2026"
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm outline-none focus:border-pink-500"
              />

              <label className="mb-2 mt-5 block text-[11px] font-bold text-slate-300">
                АНГИЛАЛ
              </label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((c) => {
                  const active = editing
                    ? (editing.category || "international") === c.value
                    : category === c.value;

                  return (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() =>
                        editing
                          ? setEditing({ ...editing, category: c.value })
                          : setCategory(c.value)
                      }
                      className={`rounded-xl border px-2 py-3 text-xs font-black transition ${
                        active
                          ? "border-pink-500 bg-pink-500 text-white"
                          : "border-white/10 bg-white/5 text-white/50"
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>

              <label className="mb-2 mt-5 block text-[11px] font-bold text-slate-300">
                ДАРААЛАЛ
              </label>
              <input
                type="number"
                min={1}
                max={999999}
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm"
              />
              <p className="mt-1 text-xs text-slate-400">1 = хамгийн эхэнд</p>
              <label className="mb-2 mt-5 block text-[11px] font-bold text-slate-300">
                LOGO
              </label>
              <label className="inline-flex cursor-pointer rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold hover:bg-white/15">
                Зураг сонгох
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                />
              </label>
              <p className="mt-2 truncate text-[11px] text-slate-400">
                {logoFile?.name || "Файл сонгоогүй"}
              </p>

              {previewLogo && (
                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 p-3">
                  <img
                    src={previewLogo}
                    alt="Preview"
                    className="h-16 w-16 rounded-xl object-contain"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {editing ? editing.name : name || "Preview"}
                    </p>
                    <p className="mt-1 text-[10px] text-pink-400">
                      {(editing?.category || category) === "international"
                        ? "ОЛОН УЛС"
                        : "ЛИГҮҮД"}
                    </p>
                  </div>
                </div>
              )}

              <button
                onClick={editing ? update : add}
                disabled={saving || orderSaving}
                className="mt-5 w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3 text-sm font-extrabold transition hover:opacity-90 disabled:opacity-50"
              >
                {saving ? "Түр хүлээнэ үү..." : editing ? "Шинэчлэх" : "Нэмэх"}
              </button>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5">
              {categories.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setFilter(c.value)}
                  className={`rounded-xl px-2 py-3 text-xs font-black transition ${
                    filter === c.value
                      ? "bg-pink-500 text-white"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  {c.label} ({count(c.value)})
                </button>
              ))}
            </div>

            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-extrabold">
                {filter === "international" ? "Олон улс" : "Лигүүд"}
              </h2>
              <button
                disabled={saving || orderSaving}
                onClick={load}
                className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold"
              >
                Refresh
              </button>
            </div>

            <button
              onClick={saveOrders}
              disabled={saving || orderSaving}
              className="mb-4 w-full rounded-xl bg-violet-600 py-3 text-xs font-bold disabled:opacity-50"
            >
              {orderSaving ? "Хадгалж байна..." : "Дараалал хадгалах"}
            </button>
            {filtered.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-slate-900/30 p-10 text-center text-sm text-slate-400">
                Энэ ангилалд тэмцээн байхгүй
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filtered.map((c) => (
                  <div
                    key={c._id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={c.logo}
                        alt={c.name}
                        className="h-14 w-14 rounded-xl bg-black/40 object-contain"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold">
                          {c.name}
                        </p>
                        <p className="mt-1 text-[10px] font-bold text-pink-400">
                          {(c.category || "international") === "international"
                            ? "ОЛОН УЛС"
                            : "ЛИГҮҮД"}
                        </p>
                      </div>
                    </div>

                    <label className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-400">
                      Дараалал
                      <input
                        type="number"
                        min={1}
                        max={999999}
                        disabled={orderSaving || saving}
                        value={drafts[c._id] ?? String(getOrder(c.order))}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [c._id]: e.target.value,
                          }))
                        }
                        className="w-20 rounded-xl border border-white/10 bg-slate-950 px-2 py-2 text-center text-white"
                      />
                    </label>
                    <div className="mt-4 flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditing({ ...c });
                          setOrder(String(getOrder(c.order)));
                          setLogoFile(null);
                          window.scrollTo({
                            top: 0,
                            behavior: "smooth",
                          });
                        }}
                        className="rounded-xl bg-white/10 px-4 py-2 text-xs font-bold"
                      >
                        Засах
                      </button>
                      <button
                        disabled={saving || orderSaving}
                        onClick={() => remove(c._id)}
                        className="rounded-xl bg-red-500/15 px-4 py-2 text-xs font-bold text-red-300"
                      >
                        Устгах
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
