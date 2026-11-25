
// "use client";

// import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react";
// import { useSearchParams } from "next/navigation";
// import Link from "next/link";
// import AddressForm from "../components/AddressForm";
// import Image from "next/image";
// import {
//   ArrowLeft,
//   CheckCircle2,
//   Loader2,
//   Package,
//   CreditCard,
//   ShieldCheck,
//   Smartphone,
//   Landmark,
// } from "lucide-react";

// type Variant = {
//   _id?: string;
//   color?: string;
//   size?: string;
//   playerName?: string;
//   price?: number | null;
//   stock?: number;
// };
// type Product = {
//   _id: string;
//   name: string;
//   price: number;
//   salePrice?: number | null;
//   stock?: number;
//   images?: string[];
//   availability?: string;
//   active?: boolean;
//   variants?: Variant[];
//   hasColors?: boolean;
//   hasSizes?: boolean;
//   hasPlayerNames?: boolean;
//   playerNames?: string[];
// };
// type BankUrl = {
//   name?: string;
//   description?: string;
//   logo?: string;
//   link?: string;
// };
// type Invoice = {
//   orderId: string;
//   invoiceId: string;
//   qrImage?: string;
//   qrText?: string;
//   url?: string;
//   urls?: BankUrl[];
//   subtotal: number;
//   deliveryFee: number;
//   total: number;
//   depositAmount: number;
//   remainingAmount: number;
//   guestToken?: string;
// };

// const money = (n: number) => `${Math.round(n).toLocaleString("en-US")}₮`;
// const field =
//   "w-full min-w-0 rounded-xl border border-white/10 bg-[#252433] px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-violet-400";

// function Checkout() {
//   const params = useSearchParams();
//   const productId = params.get("productId") || "";
//   const variantId = params.get("variantId") || "";
//   const playerName = params.get("playerName") || "";
//   const quantity = Number(params.get("quantity") || "1");
//   const validQty =
//     Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= 100;

//   const [product, setProduct] = useState<Product | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [name, setName] = useState("");
//   const [phone, setPhone] = useState("");
//   const [address, setAddress] = useState("");
//   const [note, setNote] = useState("");
//   const [method] = useState<"pickup" | "delivery">("delivery");
//   const [creating, setCreating] = useState(false);
//   const [checking, setChecking] = useState(false);
//   const [invoice, setInvoice] = useState<Invoice | null>(null);
//   const [paid, setPaid] = useState(false);
//   const [review, setReview] = useState(false);

//   useEffect(() => {
//     if (!/^[0-9a-f]{24}$/i.test(productId) || !validQty) {
//       setLoading(false);
//       setError("Барааны холбоос буруу байна");
//       return;
//     }
//     let cancelled = false;
//     fetch(`/api/shop/products/${productId}`, { cache: "no-store" })
//       .then(async (r) => {
//         if (!r.ok) throw new Error("Бараа олдсонгүй");
//         return (await r.json()) as Product;
//       })
//       .then((p) => {
//         if (!cancelled) setProduct(p);
//       })
//       .catch((e) => {
//         if (!cancelled)
//           setError(e instanceof Error ? e.message : "Бараа ачаалж чадсангүй");
//       })
//       .finally(() => {
//         if (!cancelled) setLoading(false);
//       });
//     return () => {
//       cancelled = true;
//     };
//   }, [productId, validQty]);

//   const variant = product?.variants?.find((v) => v._id === variantId);
//   const requiresVariant = Boolean(
//     product?.hasColors || product?.hasSizes || product?.hasPlayerNames,
//   );
//   const requiresPlayerName = product?.hasPlayerNames === true;
//   const allowedNames = product?.playerNames || [];
//   const hasUnnamedVariant = Boolean(
//     product?.variants?.some((v) => (v.playerName || "") === ""),
//   );
//   const validPlayerName = requiresPlayerName
//     ? playerName
//       ? allowedNames.includes(playerName)
//       : hasUnnamedVariant
//     : !playerName;
//   const selectedStock = requiresVariant ? variant?.stock : product?.stock;
//   const canPreorder =
//     product?.availability === "preorder" ||
//     (product?.availability === "in_stock" && selectedStock === 0);
//   const validProduct = Boolean(
//     product &&
//     product.active !== false &&
//     canPreorder &&
//     (!requiresVariant || variant) &&
//     (requiresVariant || !variantId) &&
//     validPlayerName &&
//     (!requiresVariant || (variant?.playerName || "") === playerName),
//   );

//   const unitPrice = useMemo(() => {
//     if (!product) return 0;
//     const discounted =
//       typeof product.salePrice === "number" &&
//       product.salePrice >= 0 &&
//       product.salePrice < product.price
//         ? product.salePrice
//         : product.price;
//     return variant?.price != null ? variant.price : discounted;
//   }, [product, variant]);
//   const subtotal = unitPrice * (validQty ? quantity : 0);
//   const deliveryFee = method === "delivery" ? 10000 : 0;
//   const total = subtotal + deliveryFee;
//   const deposit = Math.ceil(total / 2);

//   async function createOrder(e: FormEvent<HTMLFormElement>) {
//     e.preventDefault();
//     if (!validProduct || !validQty || creating || invoice) return;
//     if (!address) { setError("Хаягаа бүрэн бөглөнө үү"); return; }
//     setError("");
//     setCreating(true);
//     try {
//       const response = await fetch("/api/shop/preorder/create", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           productId,
//           ...(variantId ? { variantId } : {}),
//           ...(requiresPlayerName ? { playerName } : {}),
//           quantity,
//           deliveryMethod: method,
//           customer: { name, phone, address, note },
//         }),
//       });
//       const data = await response.json();
//       if (!response.ok)
//         throw new Error(data.error || "Invoice үүсгэж чадсангүй");
//       if (data.orderId && data.guestToken) {
//         try {
//           const key = "volleylive_shop_guest_orders_v2";
//           const saved = JSON.parse(localStorage.getItem(key) || "[]");
//           const orders = Array.isArray(saved) ? saved : [];
//           const updated = orders.filter(
//             (item) => item?.orderId !== data.orderId,
//           );
//           updated.unshift({ orderId: data.orderId, token: data.guestToken });
//           localStorage.setItem(key, JSON.stringify(updated.slice(0, 100)));
//         } catch (err) {
//           console.error("Guest order хадгалах алдаа:", err);
//         }
//       }
//       setInvoice(data as Invoice);
//     } catch (e) {
//       setError(e instanceof Error ? e.message : "Алдаа гарлаа");
//     } finally {
//       setCreating(false);
//     }
//   }

//   async function checkPayment() {
//     if (!invoice || checking) return;
//     setChecking(true);
//     setError("");
//     try {
//       const response = await fetch("/api/shop/preorder/check", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           orderId: invoice.orderId,
//           invoiceId: invoice.invoiceId,
//           guestToken: invoice.guestToken,
//         }),
//       });
//       const data = await response.json();
//       if (!response.ok)
//         throw new Error(data.error || "Төлбөр шалгаж чадсангүй");
//       if (data.status === "REVIEW_REQUIRED") {
//         setReview(true);
//         return;
//       }
//       if (
//         data.status === "DEPOSIT_PAID" ||
//         data.status === "FULLY_PAID" ||
//         data.status === "PAID" ||
//         data.depositStatus === "PAID"
//       ) {
//         setPaid(true);
//         return;
//       }
//       setError(
//         "Төлбөр хараахан баталгаажаагүй байна. Төлсний дараа дахин шалгана уу.",
//       );
//     } catch (e) {
//       setError(e instanceof Error ? e.message : "Алдаа гарлаа");
//     } finally {
//       setChecking(false);
//     }
//   }

//   return (
//     <main className="mx-auto w-full min-w-0 max-w-2xl px-4 pb-36 pt-6 text-white sm:px-6">
//       <Link
//         href={productId ? `/shop/product/${productId}` : "/shop"}
//         className="mb-5 inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
//       >
//         <ArrowLeft size={17} /> Буцах
//       </Link>
//       <div className="mb-6">
//         <h1 className="text-xl font-black tracking-tight sm:text-2xl">
//           Preorder захиалга
//         </h1>
//         <p className="mt-2 text-sm leading-6 text-white/50">
//           Эхлээд 50%-ийг QPay-аар төлнө. Бараа ирсний дараа үлдэгдэл 50%-ийг
//           төлнө.
//         </p>
//       </div>

//       {loading ? (
//         <div className="animate-pulse rounded-2xl bg-white/5 p-12" />
//       ) : !validProduct ? (
//         <div className="rounded-2xl border border-white/10 bg-[#1c1b29] p-5 text-sm text-amber-300">
//           {error || "Энэ бараанд preorder хийх боломжгүй байна"}
//         </div>
//       ) : (
//         <>
//           <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#1c1b29] p-4 sm:p-5">
//             <div className="flex min-w-0 items-start gap-4">
//               <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#12111d] sm:h-28 sm:w-28">
//                 {product?.images?.[0] ? (
//                   <Image
//                     src={product.images[0]}
//                     alt={product.name}
//                     fill
//                     unoptimized
//                     sizes="112px"
//                     className="object-contain p-2"
//                   />
//                 ) : (
//                   <div className="flex h-full items-center justify-center text-violet-300/60">
//                     <Package size={30} />
//                   </div>
//                 )}
//               </div>
//               <div className="min-w-0 flex-1">
//                 <p className="break-words text-sm font-bold leading-5 sm:text-base">
//                   {product!.name}
//                 </p>
//                 <p className="mt-1.5 text-sm font-semibold text-violet-300">
//                   {money(unitPrice)}
//                 </p>
//                 <div className="mt-3 flex flex-wrap gap-1.5">
//                   {requiresPlayerName && (
//                     <span className="max-w-full break-words rounded-lg bg-white/[0.07] px-2.5 py-1.5 text-[11px] text-white/70">
//                       Нэр:{" "}
//                       <b className="text-white">{playerName || "Нэргүй"}</b>
//                     </span>
//                   )}
//                   {variant?.color && (
//                     <span className="rounded-lg bg-white/[0.07] px-2.5 py-1.5 text-[11px] text-white/70">
//                       Өнгө: <b className="text-white">{variant.color}</b>
//                     </span>
//                   )}
//                   {variant?.size && (
//                     <span className="rounded-lg bg-white/[0.07] px-2.5 py-1.5 text-[11px] text-white/70">
//                       Размер: <b className="text-white">{variant.size}</b>
//                     </span>
//                   )}
//                   <span className="rounded-lg bg-violet-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-violet-200">
//                     {quantity} ширхэг
//                   </span>
//                 </div>
//               </div>
//             </div>
//             <div className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
//               <div className="flex items-center justify-between gap-4 text-white/60">
//                 <span>Барааны дүн</span>
//                 <span className="shrink-0 tabular-nums">{money(subtotal)}</span>
//               </div>
//               <div className="flex items-center justify-between gap-4 text-white/60">
//                 <span>Хүргэлт</span>
//                 <span className="shrink-0 tabular-nums">
//                   {money(deliveryFee)}
//                 </span>
//               </div>
//               <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3 font-bold">
//                 <span>Нийт</span>
//                 <span className="shrink-0 tabular-nums">{money(total)}</span>
//               </div>
//               <div className="flex items-center justify-between gap-4 rounded-xl bg-violet-500/10 px-3 py-3 font-black text-violet-200">
//                 <span>Одоо төлөх 50%</span>
//                 <span className="shrink-0 tabular-nums">{money(deposit)}</span>
//               </div>
//               <div className="flex items-center justify-between gap-4 text-xs text-white/60 sm:text-sm">
//                 <span>Дараа төлөх үлдэгдэл</span>
//                 <span className="shrink-0 tabular-nums">
//                   {money(total - deposit)}
//                 </span>
//               </div>
//             </div>
//           </section>

//           {paid ? (
//             <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-6 text-center">
//               <CheckCircle2
//                 className="mx-auto mb-3 text-emerald-400"
//                 size={38}
//               />
//               <h2 className="font-black">Урьдчилгаа төлөгдлөө!</h2>
//               <p className="mt-2 break-words text-sm leading-6 text-white/60">
//                 Захиалгын дугаар: {invoice?.orderId}. Бараа ирсний дараа
//                 үлдэгдэл төлбөрийн мэдээллийг авна.
//               </p>
//             </div>
//           ) : review ? (
//             <div className="mt-5 rounded-xl bg-amber-400/10 p-5 text-sm leading-6 text-amber-200">
//               Төлбөрийг гараар тулгах шаардлагатай байна. Давтан төлбөр хийхгүй,
//               захиалгын дугаараа хадгална уу:{" "}
//               <span className="break-all">{invoice?.orderId}</span>
//             </div>
//           ) : invoice ? (
//             <section className="mt-5 rounded-2xl border border-white/10 bg-[#1c1b29] p-4 sm:p-5">
//               <h2 className="font-black">
//                 QPay урьдчилгаа · {money(invoice.depositAmount)}
//               </h2>
//               <p className="mt-2 break-all text-xs text-white/50">
//                 Захиалгын дугаар: {invoice.orderId}
//               </p>
//               <div className="mt-5 flex items-center gap-2 text-sm font-bold text-white">
//                 <Smartphone size={17} className="text-violet-300" />
//                 Төлбөрийн апп сонгох
//               </div>
//               <p className="mt-1 text-xs leading-5 text-white/45">
//                 Банкны апп дээр дарж урьдчилгаа төлбөрөө төлнө үү.
//               </p>
//               <div className="mt-4 space-y-2.5">
//                 {(invoice.urls || [])
//                   .filter((app) => app.link)
//                   .map((app, i) => (
//                     <a
//                       key={`${app.name || "bank"}-${i}`}
//                       href={app.link}
//                       className="group flex min-w-0 items-center gap-3 rounded-2xl border border-white/[0.08] bg-gradient-to-r from-[#242331] to-[#181720] px-3 py-3 transition hover:border-violet-400/40 hover:bg-white/[0.06] active:scale-[0.99]"
//                     >
//                       <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.06]">
//                         {app.logo ? (
//                           // QPay банкны логог өөрийн URL-аас харуулна.
//                           // eslint-disable-next-line @next/next/no-img-element
//                           <img
//                             src={app.logo}
//                             alt={app.name || "Банк"}
//                             className="h-10 w-10 rounded-lg object-contain"
//                           />
//                         ) : (
//                           <Landmark size={22} className="text-violet-300" />
//                         )}
//                       </span>
//                       <span className="min-w-0 flex-1">
//                         <span className="block truncate text-sm font-bold text-white">
//                           {app.name || "Төлбөрийн апп"}
//                         </span>
//                         {app.description && (
//                           <span className="mt-1 block truncate text-[11px] text-white/45">
//                             {app.description}
//                           </span>
//                         )}
//                       </span>
//                       <span className="shrink-0 rounded-lg border border-violet-400/20 bg-violet-500/10 px-3 py-2 text-xs font-bold text-violet-200 group-hover:bg-violet-500/20">
//                         Нээх
//                       </span>
//                     </a>
//                   ))}
//                 {!(invoice.urls || []).some((app) => app.link) && (
//                   <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 text-center text-xs text-white/60">
//                     Банкны аппын холбоос ирсэнгүй. Доорх QPay холбоосоор төлөх
//                     боломжтой.
//                   </div>
//                 )}
//                 {invoice.url && (
//                   <a
//                     href={invoice.url}
//                     className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#252433] px-4 py-3 text-sm font-bold text-white/80"
//                   >
//                     <CreditCard size={16} /> QPay нээх
//                   </a>
//                 )}
//               </div>
//               <button
//                 type="button"
//                 onClick={checkPayment}
//                 disabled={checking}
//                 className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-4 text-sm font-black transition hover:bg-violet-500 disabled:opacity-50"
//               >
//                 {checking && <Loader2 className="animate-spin" size={17} />}
//                 Төлбөр шалгах
//               </button>
//               <p className="mt-3 flex items-center justify-center gap-2 text-center text-[11px] text-white/35">
//                 <ShieldCheck size={13} /> Төлбөр QPay системээр хийгдэнэ
//               </p>
//             </section>
//           ) : (
//             <form
//               onSubmit={createOrder}
//               className="mt-5 space-y-4 rounded-2xl border border-white/10 bg-[#1c1b29] p-4 sm:p-5"
//             >
//               <h2 className="text-base font-black">Захиалагчийн мэдээлэл</h2>
//               <div className="space-y-2">
//                 <label className="text-xs font-semibold text-white/60">
//                   Нэр
//                 </label>
//                 <input
//                   required
//                   minLength={2}
//                   maxLength={100}
//                   value={name}
//                   onChange={(e) => setName(e.target.value)}
//                   placeholder="Нэрээ оруулна уу"
//                   className={field}
//                 />
//               </div>
//               <div className="space-y-2">
//                 <label className="text-xs font-semibold text-white/60">
//                   Утасны дугаар
//                 </label>
//                 <input
//                   required
//                   value={phone}
//                   onChange={(e) => setPhone(e.target.value)}
//                   placeholder="Утасны дугаар"
//                   inputMode="tel"
//                   className={field}
//                 />
//               </div>
//               {/* Pickup сонголтыг түр нуусан. */}
//               <AddressForm onChange={setAddress} />
//               <div className="space-y-2">
//                 <label className="text-xs font-semibold text-white/60">
//                   Нэмэлт тайлбар (заавал биш)
//                 </label>
//                 <textarea
//                   value={note}
//                   maxLength={1000}
//                   onChange={(e) => setNote(e.target.value)}
//                   placeholder="Нэмэлт тайлбар"
//                   className={field}
//                   rows={2}
//                 />
//               </div>
//               <div className="flex items-start gap-2 rounded-xl bg-white/[0.04] p-3 text-xs leading-5 text-white/50">
//                 <ShieldCheck
//                   size={17}
//                   className="mt-0.5 shrink-0 text-violet-300"
//                 />
//                 <span>
//                   Одоо нийт дүнгийн 50%-ийг төлж, бараа ирсний дараа үлдэгдлийг
//                   төлнө.
//                 </span>
//               </div>
//               <button
//                 type="submit"
//                 disabled={
//                   creating || (method === "delivery" && subtotal < 50000)
//                 }
//                 className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-3 py-4 text-sm font-black disabled:opacity-40"
//               >
//                 {creating ? (
//                   <Loader2 className="animate-spin" size={18} />
//                 ) : (
//                   <CreditCard size={18} />
//                 )}
//                 50% урьдчилгаа төлөх · {money(deposit)}
//               </button>
//               {method === "delivery" && subtotal < 50000 && (
//                 <p className="text-xs text-amber-300">
//                   Хүргэлтийн доод дүн 50,000₮
//                 </p>
//               )}
//             </form>
//           )}
//         </>
//       )}
//       {error && validProduct && (
//         <p className="mt-4 rounded-xl bg-amber-400/10 p-3 text-sm text-amber-200">
//           {error}
//         </p>
//       )}
//     </main>
//   );
// }

// export default function PreorderPage() {
//   return (
//     <Suspense
//       fallback={<div className="p-8 text-white/60">Уншиж байна...</div>}
//     >
//       <Checkout />
//     </Suspense>
//   );
// }









"use client";

import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import AddressForm from "../components/AddressForm";
import Image from "next/image";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Package,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Landmark,
} from "lucide-react";

type Variant = {
  _id?: string;
  color?: string;
  size?: string;
  playerName?: string;
  price?: number | null;
  stock?: number;
};
type Product = {
  _id: string;
  name: string;
  price: number;
  salePrice?: number | null;
  stock?: number;
  images?: string[];
  availability?: string;
  active?: boolean;
  variants?: Variant[];
  hasColors?: boolean;
  hasSizes?: boolean;
  hasPlayerNames?: boolean;
  playerNames?: string[];
};
type BankUrl = {
  name?: string;
  description?: string;
  logo?: string;
  link?: string;
};
type Invoice = {
  orderId: string;
  invoiceId: string;
  qrImage?: string;
  qrText?: string;
  url?: string;
  urls?: BankUrl[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  depositAmount: number;
  remainingAmount: number;
  guestToken?: string;
};

const money = (n: number) => `${Math.round(n).toLocaleString("en-US")}₮`;
const field =
  "w-full min-w-0 rounded-xl border border-white/10 bg-[#252433] px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-violet-400";

function Checkout() {
  const params = useSearchParams();
  const productId = params.get("productId") || "";
  const variantId = params.get("variantId") || "";
  const playerName = params.get("playerName") || "";
  const quantity = Number(params.get("quantity") || "1");
  const validQty =
    Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= 100;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [method] = useState<"pickup" | "delivery">("delivery");
  const [creating, setCreating] = useState(false);
  const [checking, setChecking] = useState(false);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [paid, setPaid] = useState(false);
  const [review, setReview] = useState(false);

  useEffect(() => {
    if (!/^[0-9a-f]{24}$/i.test(productId) || !validQty) {
      setLoading(false);
      setError("Барааны холбоос буруу байна");
      return;
    }
    let cancelled = false;
    fetch(`/api/shop/products/${productId}`, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error("Бараа олдсонгүй");
        return (await r.json()) as Product;
      })
      .then((p) => {
        if (!cancelled) setProduct(p);
      })
      .catch((e) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Бараа ачаалж чадсангүй");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productId, validQty]);

  const variant = product?.variants?.find((v) => v._id === variantId);
  const requiresVariant = Boolean(
    product?.hasColors || product?.hasSizes || product?.hasPlayerNames,
  );
  const requiresPlayerName = product?.hasPlayerNames === true;
  const allowedNames = product?.playerNames || [];
  const hasUnnamedVariant = Boolean(
    product?.variants?.some((v) => (v.playerName || "") === ""),
  );
  const validPlayerName = requiresPlayerName
    ? playerName
      ? allowedNames.includes(playerName)
      : hasUnnamedVariant
    : !playerName;
  const selectedStock = requiresVariant ? variant?.stock : product?.stock;
  const canPreorder =
    product?.availability === "preorder" ||
    (product?.availability === "in_stock" && selectedStock === 0);
  const validProduct = Boolean(
    product &&
    product.active !== false &&
    canPreorder &&
    (!requiresVariant || variant) &&
    (requiresVariant || !variantId) &&
    validPlayerName &&
    (!requiresVariant || (variant?.playerName || "") === playerName),
  );

  const unitPrice = useMemo(() => {
    if (!product) return 0;
    const discounted =
      typeof product.salePrice === "number" &&
      product.salePrice >= 0 &&
      product.salePrice < product.price
        ? product.salePrice
        : product.price;
    return variant?.price != null ? variant.price : discounted;
  }, [product, variant]);
  const subtotal = unitPrice * (validQty ? quantity : 0);
  const deliveryFee = method === "delivery" ? 10000 : 0;
  const total = subtotal + deliveryFee;
  const deposit = Math.ceil(total / 5);

  async function createOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validProduct || !validQty || creating || invoice) return;
    if (!address) { setError("Хаягаа бүрэн бөглөнө үү"); return; }
    setError("");
    setCreating(true);
    try {
      const response = await fetch("/api/shop/preorder/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          ...(variantId ? { variantId } : {}),
          ...(requiresPlayerName ? { playerName } : {}),
          quantity,
          deliveryMethod: method,
          customer: { name, phone, address, note },
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Invoice үүсгэж чадсангүй");
      if (data.orderId && data.guestToken) {
        try {
          const key = "volleylive_shop_guest_orders_v2";
          const saved = JSON.parse(localStorage.getItem(key) || "[]");
          const orders = Array.isArray(saved) ? saved : [];
          const updated = orders.filter(
            (item) => item?.orderId !== data.orderId,
          );
          updated.unshift({ orderId: data.orderId, token: data.guestToken });
          localStorage.setItem(key, JSON.stringify(updated.slice(0, 100)));
        } catch (err) {
          console.error("Guest order хадгалах алдаа:", err);
        }
      }
      setInvoice(data as Invoice);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Алдаа гарлаа");
    } finally {
      setCreating(false);
    }
  }

  async function checkPayment() {
    if (!invoice || checking) return;
    setChecking(true);
    setError("");
    try {
      const response = await fetch("/api/shop/preorder/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: invoice.orderId,
          invoiceId: invoice.invoiceId,
          guestToken: invoice.guestToken,
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Төлбөр шалгаж чадсангүй");
      if (data.status === "REVIEW_REQUIRED") {
        setReview(true);
        return;
      }
      if (
        data.status === "DEPOSIT_PAID" ||
        data.status === "FULLY_PAID" ||
        data.status === "PAID" ||
        data.depositStatus === "PAID"
      ) {
        setPaid(true);
        return;
      }
      setError(
        "Төлбөр хараахан баталгаажаагүй байна. Төлсний дараа дахин шалгана уу.",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Алдаа гарлаа");
    } finally {
      setChecking(false);
    }
  }

  return (
    <main className="mx-auto w-full min-w-0 max-w-2xl px-4 pb-36 pt-6 text-white sm:px-6">
      <Link
        href={productId ? `/shop/product/${productId}` : "/shop"}
        className="mb-5 inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
      >
        <ArrowLeft size={17} /> Буцах
      </Link>
      <div className="mb-6">
        <h1 className="text-xl font-black tracking-tight sm:text-2xl">
          Preorder захиалга
        </h1>
        <p className="mt-2 text-sm leading-6 text-white/50">
          Эхлээд 20%-ийг QPay-аар төлнө. Бараа ирсний дараа үлдэгдэл 80%-ийг
          төлнө.
        </p>
      </div>

      {loading ? (
        <div className="animate-pulse rounded-2xl bg-white/5 p-12" />
      ) : !validProduct ? (
        <div className="rounded-2xl border border-white/10 bg-[#1c1b29] p-5 text-sm text-amber-300">
          {error || "Энэ бараанд preorder хийх боломжгүй байна"}
        </div>
      ) : (
        <>
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#1c1b29] p-4 sm:p-5">
            <div className="flex min-w-0 items-start gap-4">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#12111d] sm:h-28 sm:w-28">
                {product?.images?.[0] ? (
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    fill
                    unoptimized
                    sizes="112px"
                    className="object-contain p-2"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-violet-300/60">
                    <Package size={30} />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-bold leading-5 sm:text-base">
                  {product!.name}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-violet-300">
                  {money(unitPrice)}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {requiresPlayerName && (
                    <span className="max-w-full break-words rounded-lg bg-white/[0.07] px-2.5 py-1.5 text-[11px] text-white/70">
                      Нэр:{" "}
                      <b className="text-white">{playerName || "Нэргүй"}</b>
                    </span>
                  )}
                  {variant?.color && (
                    <span className="rounded-lg bg-white/[0.07] px-2.5 py-1.5 text-[11px] text-white/70">
                      Өнгө: <b className="text-white">{variant.color}</b>
                    </span>
                  )}
                  {variant?.size && (
                    <span className="rounded-lg bg-white/[0.07] px-2.5 py-1.5 text-[11px] text-white/70">
                      Размер: <b className="text-white">{variant.size}</b>
                    </span>
                  )}
                  <span className="rounded-lg bg-violet-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-violet-200">
                    {quantity} ширхэг
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
              <div className="flex items-center justify-between gap-4 text-white/60">
                <span>Барааны дүн</span>
                <span className="shrink-0 tabular-nums">{money(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-white/60">
                <span>Хүргэлт</span>
                <span className="shrink-0 tabular-nums">
                  {money(deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3 font-bold">
                <span>Нийт</span>
                <span className="shrink-0 tabular-nums">{money(total)}</span>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-xl bg-violet-500/10 px-3 py-3 font-black text-violet-200">
                <span>Одоо төлөх 20%</span>
                <span className="shrink-0 tabular-nums">{money(deposit)}</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-xs text-white/60 sm:text-sm">
                <span>Дараа төлөх үлдэгдэл</span>
                <span className="shrink-0 tabular-nums">
                  {money(total - deposit)}
                </span>
              </div>
            </div>
          </section>

          {paid ? (
            <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-6 text-center">
              <CheckCircle2
                className="mx-auto mb-3 text-emerald-400"
                size={38}
              />
              <h2 className="font-black">Урьдчилгаа төлөгдлөө!</h2>
              <p className="mt-2 break-words text-sm leading-6 text-white/60">
                Захиалгын дугаар: {invoice?.orderId}. Бараа ирсний дараа
                үлдэгдэл төлбөрийн мэдээллийг авна.
              </p>
            </div>
          ) : review ? (
            <div className="mt-5 rounded-xl bg-amber-400/10 p-5 text-sm leading-6 text-amber-200">
              Төлбөрийг гараар тулгах шаардлагатай байна. Давтан төлбөр хийхгүй,
              захиалгын дугаараа хадгална уу:{" "}
              <span className="break-all">{invoice?.orderId}</span>
            </div>
          ) : invoice ? (
            <section className="mt-5 rounded-2xl border border-white/10 bg-[#1c1b29] p-4 sm:p-5">
              <h2 className="font-black">
                QPay урьдчилгаа · {money(invoice.depositAmount)}
              </h2>
              <p className="mt-2 break-all text-xs text-white/50">
                Захиалгын дугаар: {invoice.orderId}
              </p>
              <div className="mt-5 flex items-center gap-2 text-sm font-bold text-white">
                <Smartphone size={17} className="text-violet-300" />
                Төлбөрийн апп сонгох
              </div>
              <p className="mt-1 text-xs leading-5 text-white/45">
                Банкны апп дээр дарж урьдчилгаа төлбөрөө төлнө үү.
              </p>
              <div className="mt-4 space-y-2.5">
                {(invoice.urls || [])
                  .filter((app) => app.link)
                  .map((app, i) => (
                    <a
                      key={`${app.name || "bank"}-${i}`}
                      href={app.link}
                      className="group flex min-w-0 items-center gap-3 rounded-2xl border border-white/[0.08] bg-gradient-to-r from-[#242331] to-[#181720] px-3 py-3 transition hover:border-violet-400/40 hover:bg-white/[0.06] active:scale-[0.99]"
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.06]">
                        {app.logo ? (
                          // QPay банкны логог өөрийн URL-аас харуулна.
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={app.logo}
                            alt={app.name || "Банк"}
                            className="h-10 w-10 rounded-lg object-contain"
                          />
                        ) : (
                          <Landmark size={22} className="text-violet-300" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-white">
                          {app.name || "Төлбөрийн апп"}
                        </span>
                        {app.description && (
                          <span className="mt-1 block truncate text-[11px] text-white/45">
                            {app.description}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 rounded-lg border border-violet-400/20 bg-violet-500/10 px-3 py-2 text-xs font-bold text-violet-200 group-hover:bg-violet-500/20">
                        Нээх
                      </span>
                    </a>
                  ))}
                {!(invoice.urls || []).some((app) => app.link) && (
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 text-center text-xs text-white/60">
                    Банкны аппын холбоос ирсэнгүй. Доорх QPay холбоосоор төлөх
                    боломжтой.
                  </div>
                )}
                {invoice.url && (
                  <a
                    href={invoice.url}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#252433] px-4 py-3 text-sm font-bold text-white/80"
                  >
                    <CreditCard size={16} /> QPay нээх
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={checkPayment}
                disabled={checking}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-4 text-sm font-black transition hover:bg-violet-500 disabled:opacity-50"
              >
                {checking && <Loader2 className="animate-spin" size={17} />}
                Төлбөр шалгах
              </button>
              <p className="mt-3 flex items-center justify-center gap-2 text-center text-[11px] text-white/35">
                <ShieldCheck size={13} /> Төлбөр QPay системээр хийгдэнэ
              </p>
            </section>
          ) : (
            <form
              onSubmit={createOrder}
              className="mt-5 space-y-4 rounded-2xl border border-white/10 bg-[#1c1b29] p-4 sm:p-5"
            >
              <h2 className="text-base font-black">Захиалагчийн мэдээлэл</h2>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-white/60">
                  Нэр
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Нэрээ оруулна уу"
                  className={field}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-white/60">
                  Утасны дугаар
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Утасны дугаар"
                  inputMode="tel"
                  className={field}
                />
              </div>
              {/* Pickup сонголтыг түр нуусан. */}
              <AddressForm onChange={setAddress} />
              <div className="space-y-2">
                <label className="text-xs font-semibold text-white/60">
                  Нэмэлт тайлбар (заавал биш)
                </label>
                <textarea
                  value={note}
                  maxLength={1000}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Нэмэлт тайлбар"
                  className={field}
                  rows={2}
                />
              </div>
              <div className="flex items-start gap-2 rounded-xl bg-white/[0.04] p-3 text-xs leading-5 text-white/50">
                <ShieldCheck
                  size={17}
                  className="mt-0.5 shrink-0 text-violet-300"
                />
                <span>
                  Одоо нийт дүнгийн 20%-ийг төлж, бараа ирсний дараа үлдэгдлийг
                  төлнө.
                </span>
              </div>
              <button
                type="submit"
                disabled={
                  creating || (method === "delivery" && subtotal < 50000)
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-3 py-4 text-sm font-black disabled:opacity-40"
              >
                {creating ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <CreditCard size={18} />
                )}
                20% урьдчилгаа төлөх · {money(deposit)}
              </button>
              {method === "delivery" && subtotal < 50000 && (
                <p className="text-xs text-amber-300">
                  Хүргэлтийн доод дүн 50,000₮
                </p>
              )}
            </form>
          )}
        </>
      )}
      {error && validProduct && (
        <p className="mt-4 rounded-xl bg-amber-400/10 p-3 text-sm text-amber-200">
          {error}
        </p>
      )}
    </main>
  );
}

export default function PreorderPage() {
  return (
    <Suspense
      fallback={<div className="p-8 text-white/60">Уншиж байна...</div>}
    >
      <Checkout />
    </Suspense>
  );
}
