
// "use client";

// import { useEffect, useState, type FormEvent } from "react";
// import Link from "next/link";
// import {
//   ArrowLeft,
//   CheckCircle2,
//   CreditCard,
//   Loader2,
//   MapPin,
//   Phone,
//   User,
//   Smartphone,
//   Truck,
// } from "lucide-react";

// import type { CartItem } from "../components/CartProvider";
// import { useShopCart } from "../components/CartProvider";
// import { money } from "../components/ProductCard";

// type DeliveryMethod = "pickup" | "delivery";

// type Invoice = {
//   orderId: string;
//   invoiceId: string;
//   url: string;
//   urls: {
//     name?: string;
//     description?: string;
//     logo?: string;
//     link?: string;
//   }[];
//   amount: number;
//   subtotal: number;
//   deliveryFee: number;
//   deliveryMethod: DeliveryMethod;
//   guestToken?: string;
// };

// const MIN_DELIVERY_SUBTOTAL = 50000;
// const DELIVERY_FEE = 10000;

// export default function ShopCheckoutPage() {
//   const { items, total, clearCart } = useShopCart();

//   const [customer, setCustomer] = useState({
//     name: "",
//     phone: "",
//     address: "",
//     note: "",
//   });

//   // Checkout URL: /shop/checkout?productId=...&variantId=...&quantity=1
//   const [directParams, setDirectParams] = useState<URLSearchParams | null>(
//     null,
//   );
//   const [directItem, setDirectItem] = useState<CartItem | null>(null);
//   const [directLoading, setDirectLoading] = useState(false);
//   const [directError, setDirectError] = useState("");
//   const directMode = Boolean(directParams?.get("productId"));

//   useEffect(() => {
//     const params = new URLSearchParams(window.location.search);
//     setDirectParams(params);
//     const productId = params.get("productId");
//     if (!productId) return;
//     const variantId = params.get("variantId") || "";
//     const playerName = params.get("playerName") || "";
//     const quantity = Number(params.get("quantity") || "1");
//     if (
//       !/^[0-9a-f]{24}$/i.test(productId) ||
//       (variantId && !/^[0-9a-f]{24}$/i.test(variantId)) ||
//       !Number.isSafeInteger(quantity) ||
//       quantity < 1 ||
//       quantity > 100
//     ) {
//       setDirectError("Барааны холбоос буруу байна");
//       return;
//     }
//     let cancelled = false;
//     setDirectLoading(true);
//     fetch(`/api/shop/products/${productId}`, { cache: "no-store" })
//       .then(async (res) => {
//         if (!res.ok) throw new Error("Бараа олдсонгүй");
//         return res.json();
//       })
//       .then(
//         (product: {
//           _id: string;
//           name: string;
//           price: number;
//           salePrice?: number | null;
//           stock: number;
//           images?: string[];
//           active?: boolean;
//           availability?: string;
//           hasColors?: boolean;
//           hasSizes?: boolean;
//           hasPlayerNames?: boolean;
//           variants?: {
//             _id: string;
//             color?: string;
//             size?: string;
//             playerName?: string;
//             stock: number;
//             price?: number | null;
//           }[];
//         }) => {
//           if (cancelled) return;
//           if (product.active === false || product.availability === "preorder")
//             throw new Error("Энэ барааг эндээс шууд захиалах боломжгүй");
//           const hasVariants = Boolean(
//             product.hasColors || product.hasSizes || product.hasPlayerNames,
//           );
//           const variant = product.variants?.find(
//             (v) => String(v._id) === variantId,
//           );
//           if ((hasVariants && !variant) || (!hasVariants && variantId))
//             throw new Error("Барааны хувилбарыг зөв сонгоно уу");
//           if ((variant?.playerName || "") !== playerName)
//             throw new Error("Тоглогчийн нэр сонголт буруу байна");
//           const stock = variant ? variant.stock : product.stock;
//           if (
//             !Number.isSafeInteger(stock) ||
//             stock < quantity ||
//             product.stock < quantity
//           )
//             throw new Error("Барааны үлдэгдэл хүрэлцэхгүй байна");
//           const basePrice =
//             typeof product.salePrice === "number" &&
//             product.salePrice >= 0 &&
//             product.salePrice < product.price
//               ? product.salePrice
//               : product.price;
//           const price = variant?.price != null ? variant.price : basePrice;
//           setDirectItem({
//             _id: product._id,
//             name: product.name,
//             price,
//             stock,
//             image: product.images?.[0] || "",
//             variantId: variantId || undefined,
//             color: variant?.color,
//             size: variant?.size,
//             playerName: playerName || undefined,
//             quantity,
//             cartKey: `direct:${productId}:${variantId}`,
//           });
//         },
//       )
//       .catch((err) => {
//         if (!cancelled)
//           setDirectError(err instanceof Error ? err.message : "Алдаа гарлаа");
//       })
//       .finally(() => {
//         if (!cancelled) setDirectLoading(false);
//       });
//     return () => {
//       cancelled = true;
//     };
//   }, []);

//   const checkoutItems = directMode ? (directItem ? [directItem] : []) : items;
//   const checkoutTotal = directMode
//     ? directItem
//       ? directItem.price * directItem.quantity
//       : 0
//     : total;
//   // Pickup backend хэвээр; frontend зөвхөн хүргэлт сонгоно.
//   const [deliveryMethod] = useState<DeliveryMethod>("delivery");

//   const [invoice, setInvoice] = useState<Invoice | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [checking, setChecking] = useState(false);
//   const [status, setStatus] = useState("");
//   const [error, setError] = useState("");

//   const deliveryAvailable = checkoutTotal >= MIN_DELIVERY_SUBTOTAL;

//   const deliveryFee = deliveryMethod === "delivery" ? DELIVERY_FEE : 0;

//   const estimatedTotal = checkoutTotal + deliveryFee;

//   const missingForDelivery = Math.max(0, MIN_DELIVERY_SUBTOTAL - checkoutTotal);

//   function update(field: keyof typeof customer, value: string) {
//     setCustomer((prev) => ({
//       ...prev,
//       [field]: value,
//     }));
//   }

//   async function createOrder(e: FormEvent<HTMLFormElement>) {
//     e.preventDefault();

//     if (!checkoutItems.length || loading) return;

//     if (deliveryMethod === "delivery" && !deliveryAvailable) {
//       setError(
//         "Хүргэлтээр авахын тулд барааны дүн 50,000₮-өөс багагүй байх ёстой",
//       );
//       return;
//     }

//     setLoading(true);
//     setError("");

//     try {
//       const res = await fetch("/api/shop/payment/create", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           customer,
//           deliveryMethod,
//           items: checkoutItems.map((item) => ({
//             productId: item._id,
//             variantId: item.variantId || undefined,
//             playerName: item.playerName || undefined,
//             quantity: item.quantity,
//           })),
//         }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         throw new Error(data.error || "Захиалга үүссэнгүй");
//       }

//       // Save a guest order only when the server issues an access token.
//       if (
//         typeof data.orderId === "string" &&
//         typeof data.guestToken === "string"
//       ) {
//         try {
//           const key = "volleylive_shop_guest_orders_v2";
//           type GuestOrder = { orderId: string; token: string };
//           const parsed: unknown = JSON.parse(localStorage.getItem(key) || "[]");
//           const entries: GuestOrder[] = [];
//           if (Array.isArray(parsed)) {
//             for (const entry of parsed) {
//               if (
//                 entry !== null &&
//                 typeof entry === "object" &&
//                 typeof entry.orderId === "string" &&
//                 typeof entry.token === "string"
//               ) {
//                 entries.push({ orderId: entry.orderId, token: entry.token });
//               }
//             }
//           }
//           const next = entries.filter(
//             (entry) => entry.orderId !== data.orderId,
//           );
//           next.push({ orderId: data.orderId, token: data.guestToken });
//           localStorage.setItem(key, JSON.stringify(next.slice(-100)));
//         } catch {
//           // Browsers with disabled storage can still finish checkout.
//         }
//       }
//       setInvoice(data);
//       setStatus("PENDING");
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Алдаа гарлаа");
//     } finally {
//       setLoading(false);
//     }
//   }

//   async function checkPayment() {
//     if (!invoice || checking) return;

//     setChecking(true);
//     setError("");

//     try {
//       const res = await fetch("/api/shop/payment/check", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           orderId: invoice.orderId,
//           invoiceId: invoice.invoiceId,
//         }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         throw new Error(data.error || "Төлбөр шалгагдсангүй");
//       }

//       setStatus(data.status);

//       if (data.status === "PAID") {
//         if (!directMode) clearCart();
//       } else if (data.status === "PENDING") {
//         setError("Төлбөр хараахан баталгаажаагүй байна.");
//       } else if (data.status === "REVIEW_REQUIRED") {
//         setError("Төлбөр орсон боловч захиалгыг админ шалгах шаардлагатай.");
//       } else if (data.status === "CANCELLED") {
//         setError("Захиалга цуцлагдсан байна.");
//       }
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Алдаа гарлаа");
//     } finally {
//       setChecking(false);
//     }
//   }

//   const inputClass =
//     "w-full rounded-xl border border-white/10 bg-[#252433] p-4 text-sm text-white outline-none focus:border-violet-500";

//   return (
//     <main className="mx-auto min-h-screen max-w-3xl px-4 pb-36 pt-7">
//       <Link
//         href={
//           directMode && directItem
//             ? `/shop/product/${directItem._id}`
//             : "/shop/cart"
//         }
//         className="mb-7 inline-flex items-center gap-2 text-xs text-white/50"
//       >
//         <ArrowLeft size={17} />
//         Буцах
//       </Link>

//       <p className="text-[10px] font-black tracking-widest text-violet-400">
//         VOLLEYLIVE SHOP
//       </p>

//       <h1 className="mt-2 text-3xl font-black">Захиалга</h1>

//       {status === "PAID" ? (
//         <div className="mt-8 rounded-3xl border border-emerald-500/20 bg-[#1c1b29] p-8 text-center">
//           <CheckCircle2 size={56} className="mx-auto mb-5 text-emerald-400" />

//           <h2 className="text-xl font-black">Төлбөр амжилттай!</h2>

//           <p className="mt-3 text-sm leading-6 text-white/50">
//             Таны захиалга баталгаажлаа.
//             {invoice?.deliveryMethod === "pickup"
//               ? " Бараагаа авах мэдээллийг баталгаажуулна."
//               : " Хүргэлтийн захиалгыг бэлтгэнэ."}
//           </p>

//           <p className="mt-4 break-all text-xs text-white/40">
//             Захиалгын дугаар: {invoice?.orderId}
//           </p>

//           <Link
//             href="/shop"
//             className="mt-7 inline-block rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold"
//           >
//             Дэлгүүр рүү буцах
//           </Link>
//         </div>
//       ) : invoice ? (
//         <div className="mt-8 rounded-3xl border border-white/10 bg-[#1c1b29] p-5 sm:p-6">
//           <div className="mb-6 text-center">
//             <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
//               <CreditCard size={28} />
//             </div>

//             <h2 className="text-xl font-black">Төлбөр төлөх</h2>

//             <p className="mt-2 text-xs text-white/40">
//               Банкны апп-аа сонгоод төлбөрөө хийнэ үү
//             </p>
//           </div>

//           <div className="mb-4 space-y-3 rounded-2xl border border-white/10 bg-[#252433] p-5">
//             <div className="flex justify-between text-xs text-white/50">
//               <span>Барааны дүн</span>
//               <span>{money(invoice.subtotal)}</span>
//             </div>

//             <div className="flex justify-between text-xs text-white/50">
//               <span>
//                 {invoice.deliveryMethod === "pickup" ? "Өөрөө авах" : "Хүргэлт"}
//               </span>
//               <span>{money(invoice.deliveryFee)}</span>
//             </div>

//             <div className="border-t border-white/10 pt-4 text-center">
//               <p className="text-xs text-white/40">Нийт төлөх дүн</p>

//               <p className="mt-2 text-3xl font-black">
//                 {money(invoice.amount)}
//               </p>
//             </div>
//           </div>

//           <div className="mb-5 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
//             <div className="flex items-center gap-3">
//               <div className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-amber-400" />

//               <div>
//                 <p className="text-xs font-bold text-amber-300">
//                   {status === "REVIEW_REQUIRED"
//                     ? "Захиалгыг шалгаж байна"
//                     : status === "CANCELLED"
//                       ? "Захиалга цуцлагдсан"
//                       : "Төлбөр хүлээгдэж байна"}
//                 </p>

//                 <p className="mt-1 text-[11px] text-white/40">
//                   {status === "REVIEW_REQUIRED"
//                     ? "Админ захиалгыг шалгах шаардлагатай"
//                     : "Төлбөр төлсний дараа баталгаажуулна уу"}
//                 </p>
//               </div>
//             </div>
//           </div>

//           <div>
//             <div className="mb-4 flex items-center gap-2">
//               <Smartphone size={18} className="text-violet-400" />

//               <h3 className="text-sm font-black">Төлбөрийн апп сонгох</h3>
//             </div>

//             <div className="space-y-3">
//               {(invoice.urls || [])
//                 .filter((app) => Boolean(app.link))
//                 .map((app, index) => (
//                   <button
//                     key={`${app.name}-${index}`}
//                     type="button"
//                     disabled={status !== "PENDING"}
//                     onClick={() => {
//                       if (app.link) {
//                         window.location.href = app.link;
//                       }
//                     }}
//                     className="group flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#252433] p-3 text-left transition hover:border-violet-500/40 hover:bg-[#302d43] disabled:opacity-40"
//                   >
//                     <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/5">
//                       {app.logo ? (
//                         <img
//                           src={app.logo}
//                           alt={app.name || "Банк"}
//                           className="h-10 w-10 rounded-lg object-contain"
//                         />
//                       ) : (
//                         <CreditCard size={23} className="text-violet-300" />
//                       )}
//                     </div>

//                     <div className="min-w-0 flex-1">
//                       <p className="truncate text-sm font-bold">
//                         {app.name || "Төлбөрийн апп"}
//                       </p>

//                       {app.description && (
//                         <p className="mt-1 truncate text-[11px] text-white/40">
//                           {app.description}
//                         </p>
//                       )}
//                     </div>

//                     <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-[11px] font-bold text-violet-300">
//                       Нээх
//                     </span>
//                   </button>
//                 ))}

//               {(invoice.urls || []).filter((app) => Boolean(app.link))
//                 .length === 0 && (
//                 <div className="rounded-xl border border-white/10 bg-white/5 p-5 text-center text-xs text-white/40">
//                   Төлбөрийн апп олдсонгүй
//                 </div>
//               )}
//             </div>
//           </div>

//           <button
//             type="button"
//             onClick={checkPayment}
//             disabled={
//               checking || status === "REVIEW_REQUIRED" || status === "CANCELLED"
//             }
//             className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 text-sm font-black disabled:opacity-50"
//           >
//             {checking && <Loader2 size={18} className="animate-spin" />}

//             {checking ? "Шалгаж байна..." : "Төлбөр шалгах"}
//           </button>

//           <p className="mt-5 text-center text-[10px] text-white/30">
//             Төлбөр QPay системээр хийгдэнэ
//           </p>
//         </div>
//       ) : directLoading ? (
//         <p className="mt-8 text-sm text-white/60">
//           Барааны мэдээлэл ачаалж байна...
//         </p>
//       ) : directMode && (directError || !directItem) ? (
//         <p className="mt-8 rounded-xl bg-red-500/10 p-4 text-sm text-red-300">
//           {directError || "Бараа олдсонгүй"}
//         </p>
//       ) : (
//         <form
//           onSubmit={createOrder}
//           className="mt-7 space-y-5 rounded-3xl border border-white/10 bg-[#1c1b29] p-5"
//         >
//           {/* ORDER ITEMS */}
//           <div>
//             <h2 className="mb-4 text-sm font-black">Захиалж буй бараа</h2>

//             <div className="space-y-3">
//               {checkoutItems.map((item) => (
//                 <div
//                   key={item.cartKey}
//                   className="flex items-center justify-between gap-3 rounded-xl bg-[#252433] p-3"
//                 >
//                   <div className="min-w-0">
//                     <p className="truncate text-xs font-bold">{item.name}</p>

//                     {(item.playerName || item.color || item.size) && (
//                       <p className="mt-1 text-[11px] text-violet-300">
//                         {[item.playerName, item.color, item.size]
//                           .filter(Boolean)
//                           .join(" / ")}
//                       </p>
//                     )}

//                     <p className="mt-1 text-[10px] text-white/40">
//                       {item.quantity} ширхэг
//                     </p>
//                   </div>

//                   <span className="shrink-0 text-xs font-black">
//                     {money(item.price * item.quantity)}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Pickup сонголтыг frontend-ээс түр нуусан. */}
//           <div className="border-t border-white/10 pt-5">
//             <div className="flex items-center gap-2 text-sm font-bold">
//               <Truck size={19} className="text-violet-300" />
//               Хүргэлт · {money(DELIVERY_FEE)}
//             </div>
//             {!deliveryAvailable && (
//               <p className="mt-3 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-300">
//                 Хүргэлтийн доод дүн 50,000₮. {money(missingForDelivery)} дутуу
//                 байна.
//               </p>
//             )}
//           </div>

//           {/* CUSTOMER */}
//           <div>
//             <label className="mb-2 flex items-center gap-2 text-xs text-white/60">
//               <User size={15} />
//               Хүлээн авагчийн нэр
//             </label>

//             <input
//               required
//               minLength={2}
//               maxLength={100}
//               value={customer.name}
//               onChange={(e) => update("name", e.target.value)}
//               className={inputClass}
//               placeholder="Нэр"
//             />
//           </div>

//           <div>
//             <label className="mb-2 flex items-center gap-2 text-xs text-white/60">
//               <Phone size={15} />
//               Утасны дугаар
//             </label>

//             <input
//               required
//               type="tel"
//               value={customer.phone}
//               onChange={(e) => update("phone", e.target.value)}
//               className={inputClass}
//               placeholder="99112233"
//             />
//           </div>

//           {deliveryMethod === "delivery" && (
//             <div>
//               <label className="mb-2 flex items-center gap-2 text-xs text-white/60">
//                 <MapPin size={15} />
//                 Хүргэлтийн хаяг
//               </label>

//               <textarea
//                 required
//                 minLength={5}
//                 maxLength={500}
//                 rows={3}
//                 value={customer.address}
//                 onChange={(e) => update("address", e.target.value)}
//                 className={inputClass}
//                 placeholder="Дүүрэг, хороо, байр, орц, тоот..."
//               />
//             </div>
//           )}

//           <div>
//             <label className="mb-2 block text-xs text-white/60">
//               Нэмэлт тайлбар
//             </label>

//             <textarea
//               rows={2}
//               maxLength={1000}
//               value={customer.note}
//               onChange={(e) => update("note", e.target.value)}
//               className={inputClass}
//               placeholder="Захиалгын нэмэлт мэдээлэл"
//             />
//           </div>

//           {/* TOTAL */}
//           <div className="border-t border-white/10 pt-5">
//             <div className="flex justify-between text-sm text-white/50">
//               <span>Барааны дүн</span>
//               <span>{money(checkoutTotal)}</span>
//             </div>

//             <div className="mt-3 flex justify-between text-sm text-white/50">
//               <span>
//                 {deliveryMethod === "pickup" ? "Өөрөө авах" : "Хүргэлт"}
//               </span>
//               <span>{money(deliveryFee)}</span>
//             </div>

//             <div className="mt-5 flex justify-between border-t border-white/10 pt-4">
//               <span className="font-bold">Нийт</span>
//               <span className="text-xl font-black">
//                 {money(estimatedTotal)}
//               </span>
//             </div>

//             <p className="mt-3 text-[11px] text-white/40">
//               Эцсийн дүнг сервер барааны одоогийн үнээр дахин тооцно.
//             </p>
//           </div>

//           <button
//             type="submit"
//             disabled={loading || !checkoutItems.length || !deliveryAvailable}
//             className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 text-sm font-black disabled:opacity-40"
//           >
//             {loading ? "Үүсгэж байна..." : "QPay төлбөр үүсгэх"}
//           </button>
//         </form>
//       )}

//       {error && (
//         <p className="mt-5 rounded-xl bg-red-500/10 p-4 text-xs text-red-400">
//           {error}
//         </p>
//       )}
//     </main>
//   );
// }






"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import AddressForm from "../components/AddressForm";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  Phone,
  User,
  Smartphone,
  Truck,
} from "lucide-react";

import type { CartItem } from "../components/CartProvider";
import { useShopCart } from "../components/CartProvider";
import { money } from "../components/ProductCard";

type DeliveryMethod = "pickup" | "delivery";

type Invoice = {
  orderId: string;
  invoiceId: string;
  url: string;
  urls: {
    name?: string;
    description?: string;
    logo?: string;
    link?: string;
  }[];
  amount: number;
  subtotal: number;
  deliveryFee: number;
  deliveryMethod: DeliveryMethod;
  guestToken?: string;
};

const MIN_DELIVERY_SUBTOTAL = 50000;
const DELIVERY_FEE = 10000;

export default function ShopCheckoutPage() {
  const { items, total, clearCart } = useShopCart();

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    note: "",
  });

  // Checkout URL: /shop/checkout?productId=...&variantId=...&quantity=1
  const [directParams, setDirectParams] = useState<URLSearchParams | null>(
    null,
  );
  const [directItem, setDirectItem] = useState<CartItem | null>(null);
  const [directLoading, setDirectLoading] = useState(false);
  const [directError, setDirectError] = useState("");
  const directMode = Boolean(directParams?.get("productId"));

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setDirectParams(params);
    const productId = params.get("productId");
    if (!productId) return;
    const variantId = params.get("variantId") || "";
    const playerName = params.get("playerName") || "";
    const quantity = Number(params.get("quantity") || "1");
    if (
      !/^[0-9a-f]{24}$/i.test(productId) ||
      (variantId && !/^[0-9a-f]{24}$/i.test(variantId)) ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 100
    ) {
      setDirectError("Барааны холбоос буруу байна");
      return;
    }
    let cancelled = false;
    setDirectLoading(true);
    fetch(`/api/shop/products/${productId}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Бараа олдсонгүй");
        return res.json();
      })
      .then(
        (product: {
          _id: string;
          name: string;
          price: number;
          salePrice?: number | null;
          stock: number;
          images?: string[];
          active?: boolean;
          availability?: string;
          hasColors?: boolean;
          hasSizes?: boolean;
          hasPlayerNames?: boolean;
          variants?: {
            _id: string;
            color?: string;
            size?: string;
            playerName?: string;
            stock: number;
            price?: number | null;
          }[];
        }) => {
          if (cancelled) return;
          if (product.active === false || product.availability === "preorder")
            throw new Error("Энэ барааг эндээс шууд захиалах боломжгүй");
          const hasVariants = Boolean(
            product.hasColors || product.hasSizes || product.hasPlayerNames,
          );
          const variant = product.variants?.find(
            (v) => String(v._id) === variantId,
          );
          if ((hasVariants && !variant) || (!hasVariants && variantId))
            throw new Error("Барааны хувилбарыг зөв сонгоно уу");
          if ((variant?.playerName || "") !== playerName)
            throw new Error("Тоглогчийн нэр сонголт буруу байна");
          const stock = variant ? variant.stock : product.stock;
          if (
            !Number.isSafeInteger(stock) ||
            stock < quantity ||
            product.stock < quantity
          )
            throw new Error("Барааны үлдэгдэл хүрэлцэхгүй байна");
          const basePrice =
            typeof product.salePrice === "number" &&
            product.salePrice >= 0 &&
            product.salePrice < product.price
              ? product.salePrice
              : product.price;
          const price = variant?.price != null ? variant.price : basePrice;
          setDirectItem({
            _id: product._id,
            name: product.name,
            price,
            stock,
            image: product.images?.[0] || "",
            variantId: variantId || undefined,
            color: variant?.color,
            size: variant?.size,
            playerName: playerName || undefined,
            quantity,
            cartKey: `direct:${productId}:${variantId}`,
          });
        },
      )
      .catch((err) => {
        if (!cancelled)
          setDirectError(err instanceof Error ? err.message : "Алдаа гарлаа");
      })
      .finally(() => {
        if (!cancelled) setDirectLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const checkoutItems = directMode ? (directItem ? [directItem] : []) : items;
  const checkoutTotal = directMode
    ? directItem
      ? directItem.price * directItem.quantity
      : 0
    : total;
  // Pickup backend хэвээр; frontend зөвхөн хүргэлт сонгоно.
  const [deliveryMethod] = useState<DeliveryMethod>("delivery");

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const deliveryAvailable = checkoutTotal >= MIN_DELIVERY_SUBTOTAL;

  const deliveryFee = deliveryMethod === "delivery" ? DELIVERY_FEE : 0;

  const estimatedTotal = checkoutTotal + deliveryFee;

  const missingForDelivery = Math.max(0, MIN_DELIVERY_SUBTOTAL - checkoutTotal);

  function update(field: keyof typeof customer, value: string) {
    setCustomer((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function createOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!checkoutItems.length || loading) return;
    if (!customer.address) { setError("Хаягаа бүрэн бөглөнө үү"); return; }

    if (deliveryMethod === "delivery" && !deliveryAvailable) {
      setError(
        "Хүргэлтээр авахын тулд барааны дүн 50,000₮-өөс багагүй байх ёстой",
      );
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/shop/payment/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer,
          deliveryMethod,
          items: checkoutItems.map((item) => ({
            productId: item._id,
            variantId: item.variantId || undefined,
            playerName: item.playerName || undefined,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Захиалга үүссэнгүй");
      }

      // Save a guest order only when the server issues an access token.
      if (
        typeof data.orderId === "string" &&
        typeof data.guestToken === "string"
      ) {
        try {
          const key = "volleylive_shop_guest_orders_v2";
          type GuestOrder = { orderId: string; token: string };
          const parsed: unknown = JSON.parse(localStorage.getItem(key) || "[]");
          const entries: GuestOrder[] = [];
          if (Array.isArray(parsed)) {
            for (const entry of parsed) {
              if (
                entry !== null &&
                typeof entry === "object" &&
                typeof entry.orderId === "string" &&
                typeof entry.token === "string"
              ) {
                entries.push({ orderId: entry.orderId, token: entry.token });
              }
            }
          }
          const next = entries.filter(
            (entry) => entry.orderId !== data.orderId,
          );
          next.push({ orderId: data.orderId, token: data.guestToken });
          localStorage.setItem(key, JSON.stringify(next.slice(-100)));
        } catch {
          // Browsers with disabled storage can still finish checkout.
        }
      }
      setInvoice(data);
      setStatus("PENDING");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Алдаа гарлаа");
    } finally {
      setLoading(false);
    }
  }

  async function checkPayment() {
    if (!invoice || checking) return;

    setChecking(true);
    setError("");

    try {
      const res = await fetch("/api/shop/payment/check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId: invoice.orderId,
          invoiceId: invoice.invoiceId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Төлбөр шалгагдсангүй");
      }

      setStatus(data.status);

      if (data.status === "PAID") {
        if (!directMode) clearCart();
      } else if (data.status === "PENDING") {
        setError("Төлбөр хараахан баталгаажаагүй байна.");
      } else if (data.status === "REVIEW_REQUIRED") {
        setError("Төлбөр орсон боловч захиалгыг админ шалгах шаардлагатай.");
      } else if (data.status === "CANCELLED") {
        setError("Захиалга цуцлагдсан байна.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Алдаа гарлаа");
    } finally {
      setChecking(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#252433] p-4 text-sm text-white outline-none focus:border-violet-500";

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 pb-36 pt-7">
      <Link
        href={
          directMode && directItem
            ? `/shop/product/${directItem._id}`
            : "/shop/cart"
        }
        className="mb-7 inline-flex items-center gap-2 text-xs text-white/50"
      >
        <ArrowLeft size={17} />
        Буцах
      </Link>

      <p className="text-[10px] font-black tracking-widest text-violet-400">
        VOLLEYLIVE SHOP
      </p>

      <h1 className="mt-2 text-3xl font-black">Захиалга</h1>

      {status === "PAID" ? (
        <div className="mt-8 rounded-3xl border border-emerald-500/20 bg-[#1c1b29] p-8 text-center">
          <CheckCircle2 size={56} className="mx-auto mb-5 text-emerald-400" />

          <h2 className="text-xl font-black">Төлбөр амжилттай!</h2>

          <p className="mt-3 text-sm leading-6 text-white/50">
            Таны захиалга баталгаажлаа.
            {invoice?.deliveryMethod === "pickup"
              ? " Бараагаа авах мэдээллийг баталгаажуулна."
              : " Хүргэлтийн захиалгыг бэлтгэнэ."}
          </p>

          <p className="mt-4 break-all text-xs text-white/40">
            Захиалгын дугаар: {invoice?.orderId}
          </p>

          <Link
            href="/shop"
            className="mt-7 inline-block rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold"
          >
            Дэлгүүр рүү буцах
          </Link>
        </div>
      ) : invoice ? (
        <div className="mt-8 rounded-3xl border border-white/10 bg-[#1c1b29] p-5 sm:p-6">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
              <CreditCard size={28} />
            </div>

            <h2 className="text-xl font-black">Төлбөр төлөх</h2>

            <p className="mt-2 text-xs text-white/40">
              Банкны апп-аа сонгоод төлбөрөө хийнэ үү
            </p>
          </div>

          <div className="mb-4 space-y-3 rounded-2xl border border-white/10 bg-[#252433] p-5">
            <div className="flex justify-between text-xs text-white/50">
              <span>Барааны дүн</span>
              <span>{money(invoice.subtotal)}</span>
            </div>

            <div className="flex justify-between text-xs text-white/50">
              <span>
                {invoice.deliveryMethod === "pickup" ? "Өөрөө авах" : "Хүргэлт"}
              </span>
              <span>{money(invoice.deliveryFee)}</span>
            </div>

            <div className="border-t border-white/10 pt-4 text-center">
              <p className="text-xs text-white/40">Нийт төлөх дүн</p>

              <p className="mt-2 text-3xl font-black">
                {money(invoice.amount)}
              </p>
            </div>
          </div>

          <div className="mb-5 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-amber-400" />

              <div>
                <p className="text-xs font-bold text-amber-300">
                  {status === "REVIEW_REQUIRED"
                    ? "Захиалгыг шалгаж байна"
                    : status === "CANCELLED"
                      ? "Захиалга цуцлагдсан"
                      : "Төлбөр хүлээгдэж байна"}
                </p>

                <p className="mt-1 text-[11px] text-white/40">
                  {status === "REVIEW_REQUIRED"
                    ? "Админ захиалгыг шалгах шаардлагатай"
                    : "Төлбөр төлсний дараа баталгаажуулна уу"}
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-4 flex items-center gap-2">
              <Smartphone size={18} className="text-violet-400" />

              <h3 className="text-sm font-black">Төлбөрийн апп сонгох</h3>
            </div>

            <div className="space-y-3">
              {(invoice.urls || [])
                .filter((app) => Boolean(app.link))
                .map((app, index) => (
                  <button
                    key={`${app.name}-${index}`}
                    type="button"
                    disabled={status !== "PENDING"}
                    onClick={() => {
                      if (app.link) {
                        window.location.href = app.link;
                      }
                    }}
                    className="group flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#252433] p-3 text-left transition hover:border-violet-500/40 hover:bg-[#302d43] disabled:opacity-40"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/5">
                      {app.logo ? (
                        <img
                          src={app.logo}
                          alt={app.name || "Банк"}
                          className="h-10 w-10 rounded-lg object-contain"
                        />
                      ) : (
                        <CreditCard size={23} className="text-violet-300" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">
                        {app.name || "Төлбөрийн апп"}
                      </p>

                      {app.description && (
                        <p className="mt-1 truncate text-[11px] text-white/40">
                          {app.description}
                        </p>
                      )}
                    </div>

                    <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-[11px] font-bold text-violet-300">
                      Нээх
                    </span>
                  </button>
                ))}

              {(invoice.urls || []).filter((app) => Boolean(app.link))
                .length === 0 && (
                <div className="rounded-xl border border-white/10 bg-white/5 p-5 text-center text-xs text-white/40">
                  Төлбөрийн апп олдсонгүй
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={checkPayment}
            disabled={
              checking || status === "REVIEW_REQUIRED" || status === "CANCELLED"
            }
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 text-sm font-black disabled:opacity-50"
          >
            {checking && <Loader2 size={18} className="animate-spin" />}

            {checking ? "Шалгаж байна..." : "Төлбөр шалгах"}
          </button>

          <p className="mt-5 text-center text-[10px] text-white/30">
            Төлбөр QPay системээр хийгдэнэ
          </p>
        </div>
      ) : directLoading ? (
        <p className="mt-8 text-sm text-white/60">
          Барааны мэдээлэл ачаалж байна...
        </p>
      ) : directMode && (directError || !directItem) ? (
        <p className="mt-8 rounded-xl bg-red-500/10 p-4 text-sm text-red-300">
          {directError || "Бараа олдсонгүй"}
        </p>
      ) : (
        <form
          onSubmit={createOrder}
          className="mt-7 space-y-5 rounded-3xl border border-white/10 bg-[#1c1b29] p-5"
        >
          {/* ORDER ITEMS */}
          <div>
            <h2 className="mb-4 text-sm font-black">Захиалж буй бараа</h2>

            <div className="space-y-3">
              {checkoutItems.map((item) => (
                <div
                  key={item.cartKey}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#252433] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">{item.name}</p>

                    {(item.playerName || item.color || item.size) && (
                      <p className="mt-1 text-[11px] text-violet-300">
                        {[item.playerName, item.color, item.size]
                          .filter(Boolean)
                          .join(" / ")}
                      </p>
                    )}

                    <p className="mt-1 text-[10px] text-white/40">
                      {item.quantity} ширхэг
                    </p>
                  </div>

                  <span className="shrink-0 text-xs font-black">
                    {money(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Pickup сонголтыг frontend-ээс түр нуусан. */}
          <div className="border-t border-white/10 pt-5">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Truck size={19} className="text-violet-300" />
              Хүргэлт · {money(DELIVERY_FEE)}
            </div>
            {!deliveryAvailable && (
              <p className="mt-3 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-300">
                Хүргэлтийн доод дүн 50,000₮. {money(missingForDelivery)} дутуу
                байна.
              </p>
            )}
          </div>

          {/* CUSTOMER */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-xs text-white/60">
              <User size={15} />
              Хүлээн авагчийн нэр
            </label>

            <input
              required
              minLength={2}
              maxLength={100}
              value={customer.name}
              onChange={(e) => update("name", e.target.value)}
              className={inputClass}
              placeholder="Нэр"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-xs text-white/60">
              <Phone size={15} />
              Утасны дугаар
            </label>

            <input
              required
              type="tel"
              value={customer.phone}
              onChange={(e) => update("phone", e.target.value)}
              className={inputClass}
              placeholder="99112233"
            />
          </div>

          <AddressForm onChange={(value) => update("address", value)} />

          <div>
            <label className="mb-2 block text-xs text-white/60">
              Нэмэлт тайлбар
            </label>

            <textarea
              rows={2}
              maxLength={1000}
              value={customer.note}
              onChange={(e) => update("note", e.target.value)}
              className={inputClass}
              placeholder="Захиалгын нэмэлт мэдээлэл"
            />
          </div>

          {/* TOTAL */}
          <div className="border-t border-white/10 pt-5">
            <div className="flex justify-between text-sm text-white/50">
              <span>Барааны дүн</span>
              <span>{money(checkoutTotal)}</span>
            </div>

            <div className="mt-3 flex justify-between text-sm text-white/50">
              <span>
                {deliveryMethod === "pickup" ? "Өөрөө авах" : "Хүргэлт"}
              </span>
              <span>{money(deliveryFee)}</span>
            </div>

            <div className="mt-5 flex justify-between border-t border-white/10 pt-4">
              <span className="font-bold">Нийт</span>
              <span className="text-xl font-black">
                {money(estimatedTotal)}
              </span>
            </div>

            <p className="mt-3 text-[11px] text-white/40">
              Эцсийн дүнг сервер барааны одоогийн үнээр дахин тооцно.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || !checkoutItems.length || !deliveryAvailable}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 text-sm font-black disabled:opacity-40"
          >
            {loading ? "Үүсгэж байна..." : "QPay төлбөр үүсгэх"}
          </button>
        </form>
      )}

      {error && (
        <p className="mt-5 rounded-xl bg-red-500/10 p-4 text-xs text-red-400">
          {error}
        </p>
      )}
    </main>
  );
}
