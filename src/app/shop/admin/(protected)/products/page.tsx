

// "use client";

// import { useEffect, useState } from "react";
// import Link from "next/link";
// import Image from "next/image";
// import {
//   ArrowLeft,
//   Plus,
//   Save,
//   Trash2,
//   Upload,
//   X,
//   Pencil,
//   Package,
// } from "lucide-react";
// import { money } from "../../../components/ProductCard";

// type Category = {
//   _id: string;
//   name: string;
//   active: boolean;
// };

// type Variant = {
//   _id?: string;
//   color: string;
//   size: string;
//   stock: number;
//   price: number | null;
// };

// type Product = {
//   _id: string;
//   name: string;
//   description: string;
//   price: number;
//   stock: number;
//   quality: string;
//   categoryId: Category | string;
//   images: string[];
//   realImages: string[];
//   active: boolean;
//   hasColors?: boolean;
//   hasSizes?: boolean;
//   colors?: string[];
//   sizes?: string[];
//   variants?: Variant[];
// };

// type ProductForm = {
//   hasColors: boolean;
//   hasSizes: boolean;
//   colors: string[];
//   sizes: string[];
//   variants: Variant[];
//   name: string;
//   description: string;
//   price: number;
//   stock: number;
//   quality: string;
//   categoryId: string;
//   images: string[];
//   realImages: string[];
//   active: boolean;
// };

// const emptyForm: ProductForm = {
//   hasColors: false,
//   hasSizes: false,
//   colors: [],
//   sizes: [],
//   variants: [],
//   name: "",
//   description: "",
//   price: 0,
//   stock: 0,
//   quality: "original",
//   categoryId: "",
//   images: [],
//   realImages: [],
//   active: true,
// };

// export default function AdminProductsPage() {
//   const [products, setProducts] = useState<Product[]>([]);
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [form, setForm] = useState<ProductForm>({ ...emptyForm });
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [showForm, setShowForm] = useState(false);
//   const [uploading, setUploading] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");
//   const [colorInput, setColorInput] = useState("");
//   const [sizeInput, setSizeInput] = useState("");

//   async function load() {
//     const [productRes, categoryRes] = await Promise.all([
//       fetch("/api/shop/admin/products", { cache: "no-store" }),
//       fetch("/api/shop/admin/categories", { cache: "no-store" }),
//     ]);

//     if (!productRes.ok || !categoryRes.ok) {
//       throw new Error("Мэдээлэл татахад алдаа гарлаа");
//     }

//     setProducts(await productRes.json());
//     setCategories(await categoryRes.json());
//   }

//   useEffect(() => {
//     load().catch((e) => setError(e.message));
//   }, []);

//   function update(patch: Partial<ProductForm>) {
//     setForm((prev) => ({ ...prev, ...patch }));
//   }

//   function newProduct() {
//     setEditingId(null);
//     setForm({ ...emptyForm, images: [], realImages: [], colors: [], sizes: [], variants: [] });
//     setColorInput("");
//     setSizeInput("");
//     setError("");
//     setSuccess("");
//     setShowForm(true);
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   }

//   function editProduct(product: Product) {
//     const categoryId =
//       typeof product.categoryId === "string"
//         ? product.categoryId
//         : product.categoryId?._id || "";

//     setEditingId(product._id);
//     setForm({
//       name: product.name,
//       description: product.description,
//       price: product.price,
//       stock: product.stock,
//       quality: product.quality,
//       categoryId,
//       images: [...(product.images || [])],
//       realImages: [...(product.realImages || [])],
//       active: product.active,
//       hasColors: product.hasColors ?? false,
//       hasSizes: product.hasSizes ?? false,
//       colors: [...(product.colors ?? [])],
//       sizes: [...(product.sizes ?? [])],
//       variants: (product.variants ?? []).map((v) => ({ color: v.color, size: v.size, stock: v.stock, price: v.price ?? null })),
//     });
//     setShowForm(true);
//     setError("");
//     setSuccess("");
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   }

//   function changeOptions(next: Pick<ProductForm, "hasColors" | "hasSizes" | "colors" | "sizes">) {
//     setForm((prev) => {
//       const hasColors = next.hasColors;
//       const hasSizes = next.hasSizes;
//       const colors = hasColors ? next.colors : [];
//       const sizes = hasSizes ? next.sizes : [];
//       const old = new Map(prev.variants.map((v) => [JSON.stringify([v.color, v.size]), v]));
//       const variants: Variant[] = hasColors || hasSizes
//         ? (hasColors ? colors : [""]).flatMap((color) =>
//             (hasSizes ? sizes : [""]).map((size) => {
//               const existing = old.get(JSON.stringify([color, size]));
//               return { color, size, stock: existing?.stock ?? 0, price: existing?.price ?? null };
//             })
//           )
//         : [];
//       return { ...prev, hasColors, hasSizes, colors, sizes, variants };
//     });
//   }

//   function addOption(kind: "color" | "size") {
//     const value = (kind === "color" ? colorInput : sizeInput).trim();
//     const list = kind === "color" ? form.colors : form.sizes;
//     if (!value || value.length > 50 || list.includes(value) || list.length >= 30) return;
//     changeOptions({ ...form, [kind === "color" ? "colors" : "sizes"]: [...list, value] });
//     if (kind === "color") setColorInput("");
//     else setSizeInput("");
//   }

//   function removeOption(kind: "color" | "size", value: string) {
//     const field = kind === "color" ? "colors" : "sizes";
//     changeOptions({ ...form, [field]: form[field].filter((v) => v !== value) });
//   }

//   function updateVariant(index: number, patch: Partial<Variant>) {
//     setForm((prev) => ({
//       ...prev,
//       variants: prev.variants.map((v, i) => i === index ? { ...v, ...patch } : v),
//     }));
//   }

//   async function uploadImages(
//     files: FileList | null,
//     field: "images" | "realImages"
//   ) {
//     if (!files?.length) return;

//     setUploading(true);
//     setError("");

//     try {
//       const uploaded: string[] = [];

//       for (const file of Array.from(files)) {
//         const data = new FormData();
//         data.append("file", file);

//         const res = await fetch("/api/shop/admin/upload", {
//           method: "POST",
//           body: data,
//         });

//         const result = await res.json();

//         if (!res.ok) {
//           throw new Error(result.error || "Upload failed");
//         }

//         uploaded.push(result.url);
//       }

//       setForm((prev) => ({
//         ...prev,
//         [field]: [...prev[field], ...uploaded],
//       }));
//     } catch (e) {
//       setError(
//         e instanceof Error ? e.message : "Зураг upload алдаа"
//       );
//     } finally {
//       setUploading(false);
//     }
//   }

//   function removeImage(
//     field: "images" | "realImages",
//     index: number
//   ) {
//     setForm((prev) => ({
//       ...prev,
//       [field]: prev[field].filter((_, i) => i !== index),
//     }));
//   }

//   async function save(e: React.FormEvent<HTMLFormElement>) {
//     e.preventDefault();

//     if (!form.categoryId) {
//       setError("Ангилал сонгоно уу");
//       return;
//     }

//     if ((form.hasColors && !form.colors.length) || (form.hasSizes && !form.sizes.length)) {
//       setError("Өнгө болон размерын сонголтуудаа нэмнэ үү");
//       return;
//     }

//     setSaving(true);
//     setError("");
//     setSuccess("");

//     try {
//       const res = await fetch("/api/shop/admin/products", {
//         method: editingId ? "PATCH" : "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           ...form,
//           stock: form.hasColors || form.hasSizes
//             ? form.variants.reduce((sum, v) => sum + v.stock, 0)
//             : form.stock,
//           ...(editingId ? { id: editingId } : {}),
//         }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         throw new Error(data.error || "Хадгалж чадсангүй");
//       }

//       await load();
//       setShowForm(false);
//       setEditingId(null);
//       setSuccess("Бараа амжилттай хадгалагдлаа");
//     } catch (e) {
//       setError(e instanceof Error ? e.message : "Алдаа гарлаа");
//     } finally {
//       setSaving(false);
//     }
//   }

//   async function remove(id: string) {
//     if (!confirm("Энэ барааг дэлгүүрээс нуух уу?")) return;

//     try {
//       const res = await fetch(
//         `/api/shop/admin/products?id=${id}`,
//         { method: "DELETE" }
//       );

//       if (!res.ok) throw new Error("Бараа нууж чадсангүй");

//       await load();
//     } catch (e) {
//       setError(e instanceof Error ? e.message : "Алдаа");
//     }
//   }

//   function imageUploader(
//     title: string,
//     field: "images" | "realImages"
//   ) {
//     return (
//       <div>
//         <div className="mb-3 flex items-center justify-between">
//           <h3 className="text-sm font-black">{title}</h3>
//           <span className="text-xs text-white/40">
//             {form[field].length} зураг
//           </span>
//         </div>

//         <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-[#252433] p-5 text-xs font-bold text-white/60 hover:border-violet-400">
//           <Upload size={19} />
//           {uploading ? "Upload хийж байна..." : "Зураг сонгох"}
//           <input
//             type="file"
//             accept="image/jpeg,image/png,image/webp,image/avif"
//             multiple
//             disabled={uploading}
//             onChange={(e) => {
//               void uploadImages(e.target.files, field);
//               e.target.value = "";
//             }}
//             className="hidden"
//           />
//         </label>

//         <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
//           {form[field].map((url, index) => (
//             <div
//               key={`${url}-${index}`}
//               className="relative aspect-square overflow-hidden rounded-xl bg-[#252433]"
//             >
//               <Image
//                 src={url}
//                 alt="Барааны зураг"
//                 fill
//                 unoptimized
//                 sizes="100px"
//                 className="object-contain p-1"
//               />

//               <button
//                 type="button"
//                 onClick={() => removeImage(field, index)}
//                 className="absolute right-1 top-1 rounded-full bg-red-600 p-1"
//                 aria-label="Зураг хасах"
//               >
//                 <X size={13} />
//               </button>
//             </div>
//           ))}
//         </div>
//       </div>
//     );
//   }

//   const inputClass =
//     "w-full rounded-xl border border-white/10 bg-[#252433] px-4 py-3 text-sm text-white outline-none focus:border-violet-500";

//   return (
//     <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-7">
//       <Link
//         href="/shop/admin"
//         className="mb-6 inline-flex items-center gap-2 text-xs text-white/50"
//       >
//         <ArrowLeft size={17} /> Admin
//       </Link>

//       <div className="mb-7 flex items-center justify-between gap-3">
//         <div>
//           <h1 className="text-2xl font-black">Бараа удирдах</h1>
//           <p className="mt-2 text-xs text-white/40">
//             Нийт {products.length} бараа
//           </p>
//         </div>

//         <button
//           onClick={newProduct}
//           className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-xs font-black"
//         >
//           <Plus size={17} /> Бараа нэмэх
//         </button>
//       </div>

//       {error && (
//         <div className="mb-5 rounded-xl bg-red-500/10 p-4 text-xs text-red-400">
//           {error}
//         </div>
//       )}

//       {success && (
//         <div className="mb-5 rounded-xl bg-emerald-500/10 p-4 text-xs text-emerald-400">
//           {success}
//         </div>
//       )}

//       {showForm && (
//         <form
//           onSubmit={save}
//           className="mb-8 space-y-6 rounded-3xl border border-violet-400/20 bg-[#1c1b29] p-5 sm:p-7"
//         >
//           <div className="flex items-center justify-between">
//             <h2 className="text-lg font-black">
//               {editingId ? "Бараа засах" : "Шинэ бараа"}
//             </h2>
//             <button
//               type="button"
//               onClick={() => setShowForm(false)}
//               className="rounded-lg bg-white/10 p-2"
//               aria-label="Хаах"
//             >
//               <X size={18} />
//             </button>
//           </div>

//           <div>
//             <label className="mb-2 block text-xs text-white/60">
//               Барааны нэр
//             </label>
//             <input
//               required
//               maxLength={200}
//               value={form.name}
//               onChange={(e) => update({ name: e.target.value })}
//               className={inputClass}
//               placeholder="Жишээ: Волейболын пүүз"
//             />
//           </div>

//           <div className="grid grid-cols-2 gap-3">
//             <div>
//               <label className="mb-2 block text-xs text-white/60">
//                 Үнэ (₮)
//               </label>
//               <input
//                 type="number"
//                 min={0}
//                 step={1}
//                 required
//                 value={form.price}
//                 onChange={(e) =>
//                   update({ price: Number(e.target.value) })
//                 }
//                 className={inputClass}
//               />
//             </div>

//             <div>
//               <label className="mb-2 block text-xs text-white/60">
//                 Үлдэгдэл
//               </label>
//               <input
//                 type="number"
//                 min={0}
//                 step={1}
//                 required
//                 disabled={form.hasColors || form.hasSizes}
//                 value={form.hasColors || form.hasSizes ? form.variants.reduce((sum, v) => sum + v.stock, 0) : form.stock}
//                 onChange={(e) =>
//                   update({ stock: Number(e.target.value) })
//                 }
//                 className={inputClass}
//               />
//             </div>
//           </div>

//           {/* COLOR AND SIZE VARIANTS */}
//           <div className="space-y-5 rounded-2xl border border-violet-400/20 bg-[#252433]/50 p-4">
//             <div>
//               <h3 className="text-sm font-black">Өнгө, размерын сонголт</h3>
//               <p className="mt-1 text-xs text-white/40">Хэрэгтэй сонголтуудаа идэвхжүүлээрэй.</p>
//             </div>
//             {(["color", "size"] as const).map((kind) => {
//               const enabled = kind === "color" ? form.hasColors : form.hasSizes;
//               const field = kind === "color" ? "colors" : "sizes";
//               const label = kind === "color" ? "Өнгө" : "Размер";
//               const input = kind === "color" ? colorInput : sizeInput;
//               const setInput = kind === "color" ? setColorInput : setSizeInput;
//               return (
//                 <div key={kind} className="space-y-3">
//                   <label className="flex items-center gap-3 text-sm font-bold">
//                     <input
//                       type="checkbox"
//                       checked={enabled}
//                       onChange={(e) => changeOptions({
//                         ...form,
//                         [kind === "color" ? "hasColors" : "hasSizes"]: e.target.checked,
//                       })}
//                     />
//                     {label} сонгох
//                   </label>
//                   {enabled && (
//                     <div className="space-y-3 pl-1">
//                       <div className="flex flex-wrap gap-2">
//                         {form[field].map((value) => (
//                           <span key={value} className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs">
//                             {value}
//                             <button type="button" onClick={() => removeOption(kind, value)} aria-label={`${value} хасах`}>
//                               <X size={14} />
//                             </button>
//                           </span>
//                         ))}
//                       </div>
//                       <div className="flex gap-2">
//                         <input
//                           value={input}
//                           maxLength={50}
//                           onChange={(e) => setInput(e.target.value)}
//                           onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addOption(kind); } }}
//                           placeholder={kind === "color" ? "Жишээ: Хар" : "Жишээ: XL эсвэл 42"}
//                           className={inputClass}
//                         />
//                         <button type="button" onClick={() => addOption(kind)} className="rounded-xl bg-violet-600 px-4" aria-label={`${label} нэмэх`}>
//                           <Plus size={18} />
//                         </button>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               );
//             })}
//             {(form.hasColors || form.hasSizes) && (
//               <div className="space-y-3 border-t border-white/10 pt-4">
//                 <h4 className="text-sm font-black">Хувилбар бүрийн үнэ, үлдэгдэл</h4>
//                 {form.variants.map((variant, index) => (
//                   <div key={JSON.stringify([variant.color, variant.size])} className="rounded-xl border border-white/10 bg-[#1c1b29] p-3">
//                     <p className="mb-3 text-xs font-bold text-violet-300">
//                       {[variant.color, variant.size].filter(Boolean).join(" / ")}
//                     </p>
//                     <div className="grid grid-cols-2 gap-3">
//                       <label className="text-[11px] text-white/60">
//                         Үлдэгдэл
//                         <input type="number" min={0} step={1} required value={variant.stock}
//                           onChange={(e) => updateVariant(index, { stock: Number(e.target.value) })}
//                           className={`mt-1 ${inputClass}`} />
//                       </label>
//                       <label className="text-[11px] text-white/60">
//                         Үнэ (хоосон бол үндсэн үнэ)
//                         <input type="number" min={0} step={1} value={variant.price ?? ""}
//                           placeholder={String(form.price)}
//                           onChange={(e) => updateVariant(index, { price: e.target.value === "" ? null : Number(e.target.value) })}
//                           className={`mt-1 ${inputClass}`} />
//                       </label>
//                     </div>
//                   </div>
//                 ))}
//                 <p className="text-xs font-bold text-violet-300">
//                   Нийт үлдэгдэл: {form.variants.reduce((sum, v) => sum + v.stock, 0)} ширхэг
//                 </p>
//               </div>
//             )}
//           </div>

//           <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//             <div>
//               <label className="mb-2 block text-xs text-white/60">
//                 Ангилал
//               </label>
//               <select
//                 required
//                 value={form.categoryId}
//                 onChange={(e) =>
//                   update({ categoryId: e.target.value })
//                 }
//                 className={inputClass}
//               >
//                 <option value="">Ангилал сонгох</option>
//                 {categories
//                   .filter((c) => c.active || c._id === form.categoryId)
//                   .map((c) => (
//                     <option key={c._id} value={c._id}>
//                       {c.name}
//                     </option>
//                   ))}
//               </select>
//             </div>

//             <div>
//               <label className="mb-2 block text-xs text-white/60">
//                 Барааны чанар
//               </label>
//               <select
//                 value={form.quality}
//                 onChange={(e) =>
//                   update({ quality: e.target.value })
//                 }
//                 className={inputClass}
//               >
//                 <option value="original">100% ORIGINAL</option>
//                 <option value="master_copy">MASTER COPY</option>
//                 <option value="other">БУСАД</option>
//               </select>
//             </div>
//           </div>

//           <div>
//             <label className="mb-2 block text-xs text-white/60">
//               Барааны тайлбар
//             </label>
//             <textarea
//               rows={5}
//               maxLength={10000}
//               value={form.description}
//               onChange={(e) =>
//                 update({ description: e.target.value })
//               }
//               className={inputClass}
//               placeholder="Материал, хэмжээ, онцлог..."
//             />
//           </div>

//           {imageUploader("Барааны зургууд", "images")}
//           {imageUploader("Бодит зургууд", "realImages")}

//           <label className="flex items-center gap-3 text-xs font-bold text-white/60">
//             <input
//               type="checkbox"
//               checked={form.active}
//               onChange={(e) =>
//                 update({ active: e.target.checked })
//               }
//             />
//             Дэлгүүрт харагдах
//           </label>

//           <button
//             type="submit"
//             disabled={saving || uploading}
//             className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 text-sm font-black disabled:opacity-40"
//           >
//             <Save size={19} />
//             {saving ? "Хадгалж байна..." : "Бараа хадгалах"}
//           </button>
//         </form>
//       )}

//       <div className="grid gap-3 sm:grid-cols-2">
//         {products.map((product) => (
//           <div
//             key={product._id}
//             className="flex gap-4 rounded-2xl border border-white/10 bg-[#1c1b29] p-3"
//           >
//             <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#252433]">
//               {product.images?.[0] ? (
//                 <Image
//                   src={product.images[0]}
//                   alt={product.name}
//                   fill
//                   unoptimized
//                   sizes="96px"
//                   className="object-contain p-2"
//                 />
//               ) : (
//                 <div className="flex h-full items-center justify-center text-white/20">
//                   <Package size={30} />
//                 </div>
//               )}
//             </div>

//             <div className="min-w-0 flex-1">
//               <p className="line-clamp-2 text-sm font-black">
//                 {product.name}
//               </p>

//               <p className="mt-1 text-sm font-bold text-violet-300">
//                 {money(product.price)}
//               </p>

//               <p className="mt-1 text-[11px] text-white/40">
//                 Үлдэгдэл: {product.stock} ·{" "}
//                 {product.active ? "Идэвхтэй" : "Нуусан"}
//               </p>

//               <div className="mt-3 flex gap-2">
//                 <button
//                   onClick={() => editProduct(product)}
//                   className="flex items-center gap-1 rounded-lg bg-white/10 px-3 py-2 text-[11px] font-bold"
//                 >
//                   <Pencil size={13} /> Засах
//                 </button>

//                 <button
//                   onClick={() => remove(product._id)}
//                   className="flex items-center gap-1 rounded-lg bg-red-500/10 px-3 py-2 text-[11px] font-bold text-red-400"
//                 >
//                   <Trash2 size={13} /> Нуух
//                 </button>
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>
//     </main>
//   );
// }







"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
  Pencil,
  Package,
  Flame,
} from "lucide-react";
import { money } from "../../../components/ProductCard";

type Category = {
  _id: string;
  name: string;
  active: boolean;
};

type Brand = {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  active?: boolean;
};

type Variant = {
  _id?: string;
  color: string;
  size: string;
  stock: number;
  price: number | null;
};

type ProductForm = {
  name: string;
  description: string;
  price: number;
  salePrice: number | null;
  stock: number;
  categoryId: string;
  brandId: string;
  quality: string;
  featured: boolean;
  availability: "in_stock" | "preorder";
  images: string[];
  realImages: string[];
  active: boolean;
  hasColors: boolean;
  hasSizes: boolean;
  colors: string[];
  sizes: string[];
  variants: Variant[];
};

type Product = Omit<
  ProductForm,
  "categoryId" | "brandId"
> & {
  _id: string;
  categoryId: Category | string;
  brandId?: Brand | string | null;
};

const createEmptyForm = (): ProductForm => ({
  name: "",
  description: "",
  price: 0,
  salePrice: null,
  stock: 0,
  categoryId: "",
  brandId: "",
  quality: "original",
  featured: false,
  availability: "in_stock",
  images: [],
  realImages: [],
  active: true,
  hasColors: false,
  hasSizes: false,
  colors: [],
  sizes: [],
  variants: [],
});

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#252433] px-4 py-3 text-sm text-white outline-none focus:border-violet-500";

const getId = (
  value: { _id: string } | string | null | undefined
) =>
  typeof value === "string"
    ? value
    : value?._id || "";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  const [form, setForm] = useState<ProductForm>(
    createEmptyForm
  );

  const [editingId, setEditingId] = useState<string | null>(
    null
  );
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [colorInput, setColorInput] = useState("");
  const [sizeInput, setSizeInput] = useState("");

  async function load() {
    const [productRes, categoryRes, brandRes] =
      await Promise.all([
        fetch("/api/shop/admin/products", {
          cache: "no-store",
        }),
        fetch("/api/shop/admin/categories", {
          cache: "no-store",
        }),
        fetch("/api/shop/brands", {
          cache: "no-store",
        }),
      ]);

    if (!productRes.ok || !categoryRes.ok || !brandRes.ok) {
      throw new Error("Мэдээлэл татахад алдаа гарлаа");
    }

    const [productData, categoryData, brandData] =
      await Promise.all([
        productRes.json(),
        categoryRes.json(),
        brandRes.json(),
      ]);

    setProducts(productData);
    setCategories(categoryData);
    setBrands(brandData);
  }

  useEffect(() => {
    load().catch((e) =>
      setError(
        e instanceof Error ? e.message : "Алдаа гарлаа"
      )
    );
  }, []);

  function update(patch: Partial<ProductForm>) {
    setForm((prev) => ({ ...prev, ...patch }));
  }

  function newProduct() {
    setEditingId(null);
    setForm(createEmptyForm());
    setColorInput("");
    setSizeInput("");
    setError("");
    setSuccess("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editProduct(product: Product) {
    setEditingId(product._id);

    setForm({
      name: product.name,
      description: product.description || "",
      price: product.price,
      salePrice: product.salePrice ?? null,
      stock: product.stock,
      categoryId: getId(product.categoryId),
      brandId: getId(product.brandId),
      quality: product.quality,
      featured: product.featured ?? false,
      availability: product.availability || "in_stock",
      images: [...(product.images || [])],
      realImages: [...(product.realImages || [])],
      active: product.active,
      hasColors: product.hasColors ?? false,
      hasSizes: product.hasSizes ?? false,
      colors: [...(product.colors || [])],
      sizes: [...(product.sizes || [])],
      variants: (product.variants || []).map((v) => ({
        _id: v._id,
        color: v.color,
        size: v.size,
        stock: v.stock,
        price: v.price ?? null,
      })),
    });

    setColorInput("");
    setSizeInput("");
    setShowForm(true);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function changeOptions(
    next: Pick<
      ProductForm,
      "hasColors" | "hasSizes" | "colors" | "sizes"
    >
  ) {
    setForm((prev) => {
      const hasColors = next.hasColors;
      const hasSizes = next.hasSizes;
      const colors = hasColors ? next.colors : [];
      const sizes = hasSizes ? next.sizes : [];

      const old = new Map(
        prev.variants.map((v) => [
          JSON.stringify([v.color, v.size]),
          v,
        ])
      );

      const variants: Variant[] =
        hasColors || hasSizes
          ? (hasColors ? colors : [""]).flatMap((color) =>
              (hasSizes ? sizes : [""]).map((size) => {
                const existing = old.get(
                  JSON.stringify([color, size])
                );

                return {
                  _id: existing?._id,
                  color,
                  size,
                  stock: existing?.stock ?? 0,
                  price: existing?.price ?? null,
                };
              })
            )
          : [];

      return {
        ...prev,
        hasColors,
        hasSizes,
        colors,
        sizes,
        variants,
      };
    });
  }

  function addOption(kind: "color" | "size") {
    const value = (
      kind === "color" ? colorInput : sizeInput
    ).trim();

    const list =
      kind === "color" ? form.colors : form.sizes;

    if (
      !value ||
      value.length > 50 ||
      list.includes(value) ||
      list.length >= 30
    ) {
      return;
    }

    changeOptions({
      ...form,
      [kind === "color" ? "colors" : "sizes"]: [
        ...list,
        value,
      ],
    });

    if (kind === "color") setColorInput("");
    else setSizeInput("");
  }

  function removeOption(
    kind: "color" | "size",
    value: string
  ) {
    const field =
      kind === "color" ? "colors" : "sizes";

    changeOptions({
      ...form,
      [field]: form[field].filter((v) => v !== value),
    });
  }

  function updateVariant(
    index: number,
    patch: Partial<Variant>
  ) {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) =>
        i === index ? { ...v, ...patch } : v
      ),
    }));
  }

  async function uploadImages(
    files: FileList | null,
    field: "images" | "realImages"
  ) {
    if (!files?.length) return;

    if (form[field].length + files.length > 20) {
      setError("Нэг төрлийн зураг 20-оос их байж болохгүй");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const uploaded: string[] = [];

      for (const file of Array.from(files)) {
        const data = new FormData();
        data.append("file", file);

        const res = await fetch("/api/shop/admin/upload", {
          method: "POST",
          body: data,
        });

        const result = await res.json();

        if (!res.ok) {
          throw new Error(result.error || "Upload failed");
        }

        uploaded.push(result.url);
      }

      setForm((prev) => ({
        ...prev,
        [field]: [...prev[field], ...uploaded],
      }));
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Зураг upload алдаа"
      );
    } finally {
      setUploading(false);
    }
  }

  function removeImage(
    field: "images" | "realImages",
    index: number
  ) {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.categoryId) {
      setError("Ангилал сонгоно уу");
      return;
    }

    if (
      (form.hasColors && !form.colors.length) ||
      (form.hasSizes && !form.sizes.length)
    ) {
      setError("Өнгө болон размерын сонголтуудаа нэмнэ үү");
      return;
    }

    if (
      form.salePrice !== null &&
      (form.salePrice < 0 ||
        form.salePrice >= form.price)
    ) {
      setError(
        "Хямдарсан үнэ үндсэн үнээс бага байх ёстой"
      );
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(
        "/api/shop/admin/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            brandId: form.brandId || null,
            stock:
              form.hasColors || form.hasSizes
                ? form.variants.reduce(
                    (sum, v) => sum + v.stock,
                    0
                  )
                : form.stock,
            ...(editingId ? { id: editingId } : {}),
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Хадгалж чадсангүй"
        );
      }

      await load();
      setShowForm(false);
      setEditingId(null);
      setSuccess("Бараа амжилттай хадгалагдлаа");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Алдаа гарлаа"
      );
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Энэ барааг дэлгүүрээс нуух уу?")) {
      return;
    }

    try {
      const res = await fetch(
        `/api/shop/admin/products?id=${id}`,
        { method: "DELETE" }
      );

      if (!res.ok) {
        throw new Error("Бараа нууж чадсангүй");
      }

      await load();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Алдаа"
      );
    }
  }

  function imageUploader(
    title: string,
    field: "images" | "realImages"
  ) {
    return (
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-black">{title}</h3>
          <span className="text-xs text-white/40">
            {form[field].length} зураг
          </span>
        </div>

        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-[#252433] p-5 text-xs font-bold text-white/60 hover:border-violet-400">
          <Upload size={19} />
          {uploading
            ? "Upload хийж байна..."
            : "Зураг сонгох"}

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            disabled={uploading}
            onChange={(e) => {
              void uploadImages(e.target.files, field);
              e.target.value = "";
            }}
            className="hidden"
          />
        </label>

        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {form[field].map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="relative aspect-square overflow-hidden rounded-xl bg-[#252433]"
            >
              <Image
                src={url}
                alt="Барааны зураг"
                fill
                unoptimized
                sizes="100px"
                className="object-contain p-1"
              />

              <button
                type="button"
                onClick={() =>
                  removeImage(field, index)
                }
                className="absolute right-1 top-1 rounded-full bg-red-600 p-1"
                aria-label="Зураг хасах"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const totalStock =
    form.hasColors || form.hasSizes
      ? form.variants.reduce(
          (sum, v) => sum + v.stock,
          0
        )
      : form.stock;

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-7">
      <Link
        href="/shop/admin"
        className="mb-6 inline-flex items-center gap-2 text-xs text-white/50"
      >
        <ArrowLeft size={17} />
        Admin
      </Link>

      <div className="mb-7 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">
            Бараа удирдах
          </h1>
          <p className="mt-2 text-xs text-white/40">
            Нийт {products.length} бараа
          </p>
        </div>

        <button
          type="button"
          onClick={newProduct}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-xs font-black"
        >
          <Plus size={17} />
          Бараа нэмэх
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-xl bg-red-500/10 p-4 text-xs text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-xl bg-emerald-500/10 p-4 text-xs text-emerald-400">
          {success}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={save}
          className="mb-8 space-y-6 rounded-3xl border border-violet-400/20 bg-[#1c1b29] p-5 sm:p-7"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black">
              {editingId
                ? "Бараа засах"
                : "Шинэ бараа"}
            </h2>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg bg-white/10 p-2"
              aria-label="Хаах"
            >
              <X size={18} />
            </button>
          </div>

          {/* NAME */}
          <div>
            <label className="mb-2 block text-xs text-white/60">
              Барааны нэр
            </label>

            <input
              required
              maxLength={200}
              value={form.name}
              onChange={(e) =>
                update({ name: e.target.value })
              }
              className={inputClass}
              placeholder="Жишээ: Mizuno Wave Momentum"
            />
          </div>

          {/* BRAND AND CATEGORY */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs text-white/60">
                Брэнд (заавал биш)
              </label>

              <select
                value={form.brandId}
                onChange={(e) =>
                  update({ brandId: e.target.value })
                }
                className={inputClass}
              >
                <option value="">Брэндгүй</option>

                {brands
                  .filter(
                    (b) =>
                      b.active !== false ||
                      b._id === form.brandId
                  )
                  .map((brand) => (
                    <option
                      key={brand._id}
                      value={brand._id}
                    >
                      {brand.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs text-white/60">
                Ангилал (заавал)
              </label>

              <select
                required
                value={form.categoryId}
                onChange={(e) =>
                  update({
                    categoryId: e.target.value,
                  })
                }
                className={inputClass}
              >
                <option value="">
                  Ангилал сонгох
                </option>

                {categories
                  .filter(
                    (c) =>
                      c.active ||
                      c._id === form.categoryId
                  )
                  .map((category) => (
                    <option
                      key={category._id}
                      value={category._id}
                    >
                      {category.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* PRICE */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-2 block text-xs text-white/60">
                Үндсэн үнэ (₮)
              </label>

              <input
                type="number"
                min={0}
                step={1}
                required
                value={form.price}
                onChange={(e) =>
                  update({
                    price: Number(e.target.value),
                  })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-xs text-white/60">
                Хямдарсан үнэ (₮)
              </label>

              <input
                type="number"
                min={0}
                step={1}
                value={form.salePrice ?? ""}
                placeholder="Хямдралгүй"
                onChange={(e) =>
                  update({
                    salePrice:
                      e.target.value === ""
                        ? null
                        : Number(e.target.value),
                  })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-xs text-white/60">
                Нийт үлдэгдэл
              </label>

              <input
                type="number"
                min={0}
                step={1}
                required
                disabled={
                  form.hasColors || form.hasSizes
                }
                value={totalStock}
                onChange={(e) =>
                  update({
                    stock: Number(e.target.value),
                  })
                }
                className={inputClass}
              />
            </div>
          </div>

          {form.salePrice !== null &&
            form.salePrice < form.price && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[#252433] p-3">
                <span className="text-xs text-white/40 line-through">
                  {money(form.price)}
                </span>

                <span className="text-sm font-black text-red-400">
                  {money(form.salePrice)}
                </span>

                {form.price > 0 && (
                  <span className="rounded-md bg-red-500/15 px-2 py-1 text-[10px] font-black text-red-400">
                    -
                    {Math.round(
                      ((form.price -
                        form.salePrice) /
                        form.price) *
                        100
                    )}
                    %
                  </span>
                )}
              </div>
            )}

          {/* AVAILABILITY AND FEATURED */}
          <div className="space-y-4 rounded-2xl border border-white/10 bg-[#252433]/50 p-4">
            <div>
              <h3 className="text-sm font-black">
                Барааны төлөв
              </h3>
              <p className="mt-1 text-xs text-white/40">
                Бэлэн бараа эсвэл захиалгаар
                нийлүүлэх бараа эсэхийг сонгоно.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  update({
                    availability: "in_stock",
                  })
                }
                className={`rounded-xl border p-4 text-left transition ${
                  form.availability === "in_stock"
                    ? "border-violet-500 bg-violet-500/15"
                    : "border-white/10 bg-[#1c1b29]"
                }`}
              >
                <Package
                  size={20}
                  className="mb-2 text-violet-300"
                />
                <p className="text-xs font-black">
                  Бэлэн
                </p>
                <p className="mt-1 text-[10px] text-white/40">
                  Үлдэгдлээр зарагдана
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  update({
                    availability: "preorder",
                  })
                }
                className={`rounded-xl border p-4 text-left transition ${
                  form.availability === "preorder"
                    ? "border-violet-500 bg-violet-500/15"
                    : "border-white/10 bg-[#1c1b29]"
                }`}
              >
                <Package
                  size={20}
                  className="mb-2 text-violet-300"
                />
                <p className="text-xs font-black">
                  Захиалгаар
                </p>
                <p className="mt-1 text-[10px] text-white/40">
                  Урьдчилан захиална
                </p>
              </button>
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#1c1b29] p-4">
              <span className="flex items-center gap-3">
                <Flame
                  size={20}
                  className="text-orange-400"
                />
                <span>
                  <span className="block text-xs font-black">
                    Эрэлттэй бараа
                  </span>
                  <span className="mt-1 block text-[10px] text-white/40">
                    Shop дээр badge харуулна
                  </span>
                </span>
              </span>

              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  update({
                    featured: e.target.checked,
                  })
                }
                className="h-5 w-5 accent-violet-600"
              />
            </label>
          </div>

          {/* COLOR AND SIZE */}
          <div className="space-y-5 rounded-2xl border border-violet-400/20 bg-[#252433]/50 p-4">
            <div>
              <h3 className="text-sm font-black">
                Өнгө, размерын сонголт
              </h3>
              <p className="mt-1 text-xs text-white/40">
                Хэрэгтэй сонголтуудаа
                идэвхжүүлээрэй.
              </p>
            </div>

            {(["color", "size"] as const).map(
              (kind) => {
                const enabled =
                  kind === "color"
                    ? form.hasColors
                    : form.hasSizes;

                const field =
                  kind === "color"
                    ? "colors"
                    : "sizes";

                const label =
                  kind === "color"
                    ? "Өнгө"
                    : "Размер";

                const input =
                  kind === "color"
                    ? colorInput
                    : sizeInput;

                const setInput =
                  kind === "color"
                    ? setColorInput
                    : setSizeInput;

                return (
                  <div
                    key={kind}
                    className="space-y-3"
                  >
                    <label className="flex items-center gap-3 text-sm font-bold">
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={(e) =>
                          changeOptions({
                            ...form,
                            [kind === "color"
                              ? "hasColors"
                              : "hasSizes"]:
                              e.target.checked,
                          })
                        }
                        className="accent-violet-600"
                      />
                      {label} сонгох
                    </label>

                    {enabled && (
                      <div className="space-y-3 pl-1">
                        <div className="flex flex-wrap gap-2">
                          {form[field].map(
                            (value) => (
                              <span
                                key={value}
                                className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs"
                              >
                                {value}

                                <button
                                  type="button"
                                  onClick={() =>
                                    removeOption(
                                      kind,
                                      value
                                    )
                                  }
                                  aria-label={`${value} хасах`}
                                >
                                  <X size={14} />
                                </button>
                              </span>
                            )
                          )}
                        </div>

                        <div className="flex gap-2">
                          <input
                            value={input}
                            maxLength={50}
                            onChange={(e) =>
                              setInput(
                                e.target.value
                              )
                            }
                            onKeyDown={(e) => {
                              if (
                                e.key === "Enter"
                              ) {
                                e.preventDefault();
                                addOption(kind);
                              }
                            }}
                            placeholder={
                              kind === "color"
                                ? "Жишээ: Хар"
                                : "Жишээ: XL эсвэл 42"
                            }
                            className={inputClass}
                          />

                          <button
                            type="button"
                            onClick={() =>
                              addOption(kind)
                            }
                            className="rounded-xl bg-violet-600 px-4"
                            aria-label={`${label} нэмэх`}
                          >
                            <Plus size={18} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }
            )}

            {(form.hasColors ||
              form.hasSizes) && (
              <div className="space-y-3 border-t border-white/10 pt-4">
                <h4 className="text-sm font-black">
                  Хувилбар бүрийн үнэ, үлдэгдэл
                </h4>

                {form.variants.map(
                  (variant, index) => (
                    <div
                      key={JSON.stringify([
                        variant.color,
                        variant.size,
                      ])}
                      className="rounded-xl border border-white/10 bg-[#1c1b29] p-3"
                    >
                      <p className="mb-3 text-xs font-bold text-violet-300">
                        {[
                          variant.color,
                          variant.size,
                        ]
                          .filter(Boolean)
                          .join(" / ")}
                      </p>

                      <div className="grid grid-cols-2 gap-3">
                        <label className="text-[11px] text-white/60">
                          Үлдэгдэл
                          <input
                            type="number"
                            min={0}
                            step={1}
                            required
                            value={
                              variant.stock
                            }
                            onChange={(e) =>
                              updateVariant(
                                index,
                                {
                                  stock:
                                    Number(
                                      e.target
                                        .value
                                    ),
                                }
                              )
                            }
                            className={`mt-1 ${inputClass}`}
                          />
                        </label>

                        <label className="text-[11px] text-white/60">
                          Үнэ (хоосон бол үндсэн үнэ)
                          <input
                            type="number"
                            min={0}
                            step={1}
                            value={
                              variant.price ??
                              ""
                            }
                            placeholder={String(
                              form.price
                            )}
                            onChange={(e) =>
                              updateVariant(
                                index,
                                {
                                  price:
                                    e.target
                                      .value ===
                                    ""
                                      ? null
                                      : Number(
                                          e.target
                                            .value
                                        ),
                                }
                              )
                            }
                            className={`mt-1 ${inputClass}`}
                          />
                        </label>
                      </div>
                    </div>
                  )
                )}

                <p className="text-xs font-bold text-violet-300">
                  Нийт үлдэгдэл:{" "}
                  {totalStock} ширхэг
                </p>
              </div>
            )}
          </div>

          {/* QUALITY */}
          <div>
            <label className="mb-2 block text-xs text-white/60">
              Барааны чанар
            </label>

            <select
              value={form.quality}
              onChange={(e) =>
                update({
                  quality: e.target.value,
                })
              }
              className={inputClass}
            >
              <option value="original">
                100% ORIGINAL
              </option>
              <option value="master_copy">
                MASTER COPY
              </option>
              <option value="other">
                БУСАД
              </option>
            </select>
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="mb-2 block text-xs text-white/60">
              Барааны тайлбар
            </label>

            <textarea
              rows={5}
              maxLength={10000}
              value={form.description}
              onChange={(e) =>
                update({
                  description:
                    e.target.value,
                })
              }
              className={inputClass}
              placeholder="Материал, хэмжээ, онцлог..."
            />
          </div>

          {/* IMAGES */}
          {imageUploader(
            "Барааны зургууд",
            "images"
          )}

          {imageUploader(
            "Бодит зургууд",
            "realImages"
          )}

          {/* ACTIVE */}
          <label className="flex items-center gap-3 text-xs font-bold text-white/60">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) =>
                update({
                  active: e.target.checked,
                })
              }
              className="accent-violet-600"
            />
            Дэлгүүрт харагдах
          </label>

          {/* SAVE */}
          <button
            type="submit"
            disabled={saving || uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 text-sm font-black disabled:opacity-40"
          >
            <Save size={19} />
            {saving
              ? "Хадгалж байна..."
              : "Бараа хадгалах"}
          </button>
        </form>
      )}

      {/* PRODUCT LIST */}
      <div className="grid gap-3 sm:grid-cols-2">
        {products.map((product) => {
          const hasDiscount =
            typeof product.salePrice ===
              "number" &&
            product.salePrice <
              product.price;

          const soldOut =
            product.availability !==
              "preorder" &&
            product.stock <= 0;

          return (
            <div
              key={product._id}
              className="flex gap-4 rounded-2xl border border-white/10 bg-[#1c1b29] p-3"
            >
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#252433]">
                {product.images?.[0] ? (
                  <Image
                    src={
                      product.images[0]
                    }
                    alt={product.name}
                    fill
                    unoptimized
                    sizes="96px"
                    className="object-contain p-2"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-white/20">
                    <Package size={30} />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-black">
                  {product.name}
                </p>

                <p className="mt-1 text-[11px] text-white/40">
                  {typeof product.brandId ===
                  "object"
                    ? product.brandId?.name
                    : "Брэндгүй"}
                  {" · "}
                  {typeof product.categoryId ===
                  "object"
                    ? product.categoryId
                        ?.name
                    : "Ангилал"}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`text-sm font-black ${
                      hasDiscount
                        ? "text-red-400"
                        : "text-violet-300"
                    }`}
                  >
                    {money(
                      hasDiscount
                        ? product.salePrice!
                        : product.price
                    )}
                  </span>

                  {hasDiscount && (
                    <span className="text-xs text-white/35 line-through">
                      {money(
                        product.price
                      )}
                    </span>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {product.featured && (
                    <span className="rounded-md bg-orange-500/15 px-2 py-1 text-[10px] font-bold text-orange-300">
                      Эрэлттэй
                    </span>
                  )}

                  {product.availability ===
                    "preorder" && (
                    <span className="rounded-md bg-violet-500/15 px-2 py-1 text-[10px] font-bold text-violet-300">
                      Захиалгаар
                    </span>
                  )}

                  {soldOut && (
                    <span className="rounded-md bg-red-500/15 px-2 py-1 text-[10px] font-bold text-red-400">
                      Дууссан
                    </span>
                  )}
                </div>

                <p className="mt-2 text-[11px] text-white/40">
                  Үлдэгдэл:{" "}
                  {product.stock}
                  {" · "}
                  {product.active
                    ? "Идэвхтэй"
                    : "Нуусан"}
                </p>

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      editProduct(product)
                    }
                    className="flex items-center gap-1 rounded-lg bg-white/10 px-3 py-2 text-[11px] font-bold"
                  >
                    <Pencil size={13} />
                    Засах
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      remove(product._id)
                    }
                    className="flex items-center gap-1 rounded-lg bg-red-500/10 px-3 py-2 text-[11px] font-bold text-red-400"
                  >
                    <Trash2 size={13} />
                    Нуух
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
