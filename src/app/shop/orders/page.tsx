// "use client";
// import { useEffect, useState } from "react";
// import Link from "next/link";
// import { ArrowLeft, Package, RefreshCw, Star } from "lucide-react";

// type OrderItem = {
//   productId: string;
//   name: string;
//   image?: string;
//   color?: string;
//   size?: string;
//   playerName?: string;
//   quantity: number;
//   price: number;
// };
// type ShopOrder = {  
//   _id: string;
//   items: OrderItem[];
//   orderType: string;
//   total: number;
//   paymentStatus: string;
//   deliveryStatus: string;
//   preorderStatus?: string;
//   depositStatus?: string;
//   depositAmount?: number;
//   remainingAmount?: number;
//   balanceStatus?: string;
//   createdAt: string;
// };
// const money = (n: number) => `${Number(n || 0).toLocaleString("en-US")}₮`;
// const paymentText: Record<string, string> = {
//   PENDING: "Төлбөр хүлээгдэж байна",
//   PAID: "Төлөгдсөн",
//   CANCELLED: "Цуцлагдсан",
//   REVIEW_REQUIRED: "Төлбөр шалгаж байна",
// };
// const deliveryText: Record<string, string> = {
//   PENDING: "Бэлтгэгдээгүй",
//   PREPARING: "Бэлтгэж байна",
//   SHIPPING: "Хүргэлтэд гарсан",
//   DELIVERED: "Хүргэгдсэн",
// };

// export default function MyShopOrdersPage() {
//   const [orders, setOrders] = useState<ShopOrder[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [loggedIn, setLoggedIn] = useState(false);
//   const [rated, setRated] = useState<Set<string>>(new Set());
//   const [editing, setEditing] = useState("");
//   const [stars, setStars] = useState(5);
//   const [comment, setComment] = useState("");
//   const [saving, setSaving] = useState(false);
//   const [reviewError, setReviewError] = useState("");
//   const reviewKey = (orderId: string, productId: string) =>
//     `${orderId}:${productId}`;
//   async function sendReview(orderId: string, productId: string) {
//     setSaving(true);
//     setReviewError("");
//     try {
//       const res = await fetch("/api/shop/reviews", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ orderId, productId, rating: stars, comment }),
//       });
//       const data = await res.json();
//       if (!res.ok) throw new Error(data.error || "Үнэлгээ хадгалагдсангүй");
//       setRated((prev) => new Set([...prev, reviewKey(orderId, productId)]));
//       setEditing("");
//       setComment("");
//       setStars(5);
//     } catch (e) {
//       setReviewError(e instanceof Error ? e.message : "Алдаа гарлаа");
//     } finally {
//       setSaving(false);
//     }
//   }
//   async function load() {
//     setLoading(true);
//     setError("");
//     try {
//       let guestOrders: { orderId: string; token: string }[] = [];
//       try {
//         const saved: unknown = JSON.parse(
//           localStorage.getItem("volleylive_shop_guest_orders_v2") || "[]",
//         );
//         if (Array.isArray(saved))
//           guestOrders = saved.filter(
//             (v): v is { orderId: string; token: string } =>
//               !!v &&
//               typeof v.orderId === "string" &&
//               typeof v.token === "string",
//           );
//       } catch {
//         /* browser storage disabled */
//       }
//       const res = await fetch("/api/shop/orders", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ guestOrders }),
//         cache: "no-store",
//       });
//       const data = await res.json();
//       if (!res.ok)
//         throw new Error(data.error || "Захиалга татахад алдаа гарлаа");
//       // Зөвхөн баталгаажсан төлбөртэй захиалгыг харуулна.
//       // Preorder-д урьдчилгаа төлөгдсөн байхад хангалттай.
//       const paidOrders: ShopOrder[] = Array.isArray(data.orders)
//         ? (data.orders as ShopOrder[]).filter((order) =>
//             order.orderType === "preorder"
//               ? order.depositStatus === "PAID"
//               : order.paymentStatus === "PAID",
//           )
//         : [];
//       setOrders(paidOrders);
//       setLoggedIn(Boolean(data.loggedIn));
//       if (data.loggedIn && paidOrders.length) {
//         const ids = paidOrders.map((o) => o._id).join(",");
//         const ratedRes = await fetch(
//           `/api/shop/reviews/mine?orderIds=${encodeURIComponent(ids)}`,
//           { cache: "no-store" },
//         );
//         if (ratedRes.ok) {
//           const ratedData = await ratedRes.json();
//           setRated(
//             new Set(
//               (ratedData.reviews || []).map(
//                 (r: { orderId: string; productId: string }) =>
//                   reviewKey(String(r.orderId), String(r.productId)),
//               ),
//             ),
//           );
//         }
//       }
//     } catch (e) {
//       setError(e instanceof Error ? e.message : "Алдаа гарлаа");
//     } finally {
//       setLoading(false);
//     }
//   }
//   useEffect(() => {
//     void load();
//   }, []);
//   return (
//     <main className="mx-auto min-h-screen max-w-2xl px-4 pb-36 pt-7 text-white">
//       <Link
//         href="/shop"
//         className="inline-flex items-center gap-2 text-sm text-white/60"
//       >
//         <ArrowLeft size={17} /> Дэлгүүр
//       </Link>
//       <div className="mt-6 flex items-center justify-between">
//         <h1 className="text-2xl font-black">Миний захиалга</h1>
//         <button
//           onClick={() => void load()}
//           aria-label="Шинэчлэх"
//           className="rounded-xl bg-white/10 p-3"
//         >
//           <RefreshCw size={18} />
//         </button>
//       </div>
//       {!loggedIn && (
//         <p className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-200">
//           Аккаунтгүй захиалгууд зөвхөн энэ браузерт хадгалагдана. Браузерын
//           мэдээллээ устгавал захиалгын түүхээ эндээс харах боломжгүй болж
//           магадгүй.
//         </p>
//       )}
//       {loading ? (
//         <p className="mt-8 text-sm text-white/50">Уншиж байна...</p>
//       ) : error ? (
//         <p className="mt-8 text-sm text-red-300">{error}</p>
//       ) : orders.length === 0 ? (
//         <div className="mt-10 rounded-2xl border border-white/10 bg-[#1c1b29] p-8 text-center">
//           <Package className="mx-auto mb-3 text-violet-300" />
//           <p className="font-bold">Захиалга олдсонгүй</p>
//           <p className="mt-2 text-xs text-white/50">
//             Нэвтэрсэн аккаунтын болон энэ браузерт хадгалсан захиалгууд энд
//             харагдана.
//           </p>
//         </div>
//       ) : (
//         <div className="mt-6 space-y-4">
//           {orders.map((order) => (
//             <section
//               key={order._id}
//               className="rounded-2xl border border-white/10 bg-[#1c1b29] p-4"
//             >
//               <div className="flex items-start justify-between gap-3">
//                 <div>
//                   <p className="text-xs text-white/40">
//                     {new Date(order.createdAt).toLocaleDateString("mn-MN")}
//                   </p>
//                   <p className="mt-1 text-xs text-violet-300">
//                     #{order._id.slice(-8).toUpperCase()}
//                   </p>
//                 </div>
//                 <p className="text-sm font-black">{money(order.total)}</p>
//               </div>
//               <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
//                 <span className="rounded-full bg-violet-500/15 px-3 py-1 text-violet-200">
//                   {order.orderType === "preorder"
//                     ? "Урьдчилсан захиалга"
//                     : "Энгийн захиалга"}
//                 </span>
//                 <span className="rounded-full bg-white/10 px-3 py-1">
//                   {paymentText[order.paymentStatus] || order.paymentStatus}
//                 </span>
//                 <span className="rounded-full bg-white/10 px-3 py-1">
//                   {deliveryText[order.deliveryStatus] || order.deliveryStatus}
//                 </span>
//               </div>
//               {order.orderType === "preorder" && (
//                 <p className="mt-3 text-xs text-white/60">
//                   Урьдчилгаа:{" "}
//                   {order.depositStatus === "PAID"
//                     ? "Төлөгдсөн"
//                     : "Хүлээгдэж байна"}{" "}
//                   · Үлдэгдэл:{" "}
//                   {order.balanceStatus === "PAID"
//                     ? "Төлөгдсөн"
//                     : "Хүлээгдэж байна"}
//                 </p>
//               )}
//               {order.orderType === "preorder" &&
//                 order.depositStatus === "PAID" &&
//                 order.preorderStatus === "ARRIVED" &&
//                 order.paymentStatus === "PENDING" &&
//                 ["NOT_DUE", "PENDING"].includes(order.balanceStatus || "") && (
//                   <div className="mt-4 rounded-xl border border-violet-500/20 bg-violet-500/10 p-4">
//                     <p className="text-xs font-bold text-emerald-400">
//                       Бараа ирсэн
//                     </p>
//                     <div className="mt-3 flex justify-between text-sm">
//                       <span>Урьдчилгаа 20%</span>
//                       <b className="text-emerald-400">
//                         {money(order.depositAmount ?? 0)} ✓
//                       </b>
//                     </div>
//                     <div className="mt-2 flex justify-between text-sm">
//                       <span>Үлдэгдэл 80%</span>
//                       <b>{money(order.remainingAmount ?? 0)}</b>
//                     </div>
//                     <Link
//                       href={`/shop/preorder/balance?orderId=${order._id}`}
//                       className="mt-4 block rounded-xl bg-violet-600 p-3 text-center text-sm font-black"
//                     >
//                       Үлдэгдэл төлбөр төлөх
//                     </Link>
//                   </div>
//                 )}
//               <div className="mt-4 space-y-3 border-t border-white/10 pt-3">
//                 {order.items.map((item, index) => (
//                   <div
//                     key={`${String(item.productId)}-${index}`}
//                     className="flex items-center justify-between gap-3"
//                   >
//                     <div className="min-w-0">
//                       <Link
//                         href={`/shop/product/${item.productId}`}
//                         className="text-sm font-semibold hover:text-violet-300"
//                       >
//                         {item.name}
//                       </Link>
//                       <p className="mt-1 text-xs text-white/50">
//                         {[item.color, item.size, item.playerName]
//                           .filter(Boolean)
//                           .join(" · ")}{" "}
//                         · {item.quantity} ширхэг
//                       </p>
//                       {loggedIn &&
//                         order.paymentStatus === "PAID" &&
//                         order.deliveryStatus === "DELIVERED" &&
//                         (order.orderType !== "preorder" ||
//                           (order.depositStatus === "PAID" &&
//                             order.balanceStatus === "PAID")) && (
//                           <div className="mt-2">
//                             {rated.has(
//                               reviewKey(order._id, String(item.productId)),
//                             ) ? (
//                               <span className="text-xs text-emerald-400">
//                                 ✓ Үнэлгээ өгсөн
//                               </span>
//                             ) : editing ===
//                               reviewKey(order._id, String(item.productId)) ? (
//                               <div className="space-y-3 rounded-xl border border-violet-500/20 bg-white/5 p-3">
//                                 <p className="text-xs font-bold">
//                                   Барааг үнэлэх
//                                 </p>
//                                 <div className="flex gap-2">
//                                   {[1, 2, 3, 4, 5].map((n) => (
//                                     <button
//                                       type="button"
//                                       key={n}
//                                       onClick={() => setStars(n)}
//                                       aria-label={`${n} од`}
//                                       className={
//                                         n <= stars
//                                           ? "text-amber-400"
//                                           : "text-white/30"
//                                       }
//                                     >
//                                       <Star
//                                         size={25}
//                                         fill={
//                                           n <= stars ? "currentColor" : "none"
//                                         }
//                                       />
//                                     </button>
//                                   ))}
//                                 </div>
//                                 <textarea
//                                   maxLength={1000}
//                                   rows={3}
//                                   value={comment}
//                                   onChange={(e) => setComment(e.target.value)}
//                                   placeholder="Сэтгэгдэл (заавал биш)"
//                                   className="w-full rounded-xl border border-white/10 bg-[#252433] p-3 text-sm outline-none"
//                                 />
//                                 {reviewError && (
//                                   <p className="text-xs text-red-300">
//                                     {reviewError}
//                                   </p>
//                                 )}
//                                 <div className="flex gap-2">
//                                   <button
//                                     type="button"
//                                     disabled={saving}
//                                     onClick={() =>
//                                       void sendReview(
//                                         order._id,
//                                         String(item.productId),
//                                       )
//                                     }
//                                     className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-bold disabled:opacity-50"
//                                   >
//                                     {saving
//                                       ? "Хадгалж байна..."
//                                       : "Үнэлгээ илгээх"}
//                                   </button>
//                                   <button
//                                     type="button"
//                                     onClick={() => {
//                                       setEditing("");
//                                       setReviewError("");
//                                     }}
//                                     className="rounded-lg bg-white/10 px-4 py-2 text-xs"
//                                   >
//                                     Болих
//                                   </button>
//                                 </div>
//                               </div>
//                             ) : (
//                               <button
//                                 type="button"
//                                 onClick={() => {
//                                   setEditing(
//                                     reviewKey(
//                                       order._id,
//                                       String(item.productId),
//                                     ),
//                                   );
//                                   setStars(5);
//                                   setComment("");
//                                   setReviewError("");
//                                 }}
//                                 className="rounded-lg border border-violet-400/30 px-3 py-2 text-xs font-bold text-violet-300"
//                               >
//                                 ★ Үнэлгээ өгөх
//                               </button>
//                             )}
//                           </div>
//                         )}
//                     </div>
//                     <p className="shrink-0 text-xs">
//                       {money(item.price * item.quantity)}
//                     </p>
//                   </div>
//                 ))}
//               </div>
//             </section>
//           ))}
//         </div>
//       )}
//     </main>
//   );
// }







"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Package, RefreshCw, Star, CheckCircle2, Truck, Wallet, ChevronRight, ShoppingBag } from "lucide-react";

type OrderItem = {
  productId: string;
  name: string;
  image?: string;
  color?: string;
  size?: string;
  playerName?: string;
  quantity: number;
  price: number;
};
type ShopOrder = {
  _id: string;
  items: OrderItem[];
  orderType: string;
  total: number;
  paymentStatus: string;
  deliveryStatus: string;
  preorderStatus?: string;
  depositStatus?: string;
  depositAmount?: number;
  remainingAmount?: number;
  balanceStatus?: string;
  createdAt: string;
};
const money = (n: number) => `${Number(n || 0).toLocaleString("en-US")}₮`;
const paymentText: Record<string, string> = {
  PENDING: "Төлбөр хүлээгдэж байна",
  PAID: "Төлөгдсөн",
  CANCELLED: "Цуцлагдсан",
  REVIEW_REQUIRED: "Төлбөр шалгаж байна",
};
const deliveryText: Record<string, string> = {
  PENDING: "Бэлтгэгдээгүй",
  PREPARING: "Бэлтгэж байна",
  SHIPPING: "Хүргэлтэд гарсан",
  DELIVERED: "Хүргэгдсэн",
};

export default function MyShopOrdersPage() {
  const [orders, setOrders] = useState<ShopOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [rated, setRated] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState("");
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const reviewKey = (orderId: string, productId: string) =>
    `${orderId}:${productId}`;
  async function sendReview(orderId: string, productId: string) {
    setSaving(true);
    setReviewError("");
    try {
      const res = await fetch("/api/shop/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, productId, rating: stars, comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Үнэлгээ хадгалагдсангүй");
      setRated((prev) => new Set([...prev, reviewKey(orderId, productId)]));
      setEditing("");
      setComment("");
      setStars(5);
    } catch (e) {
      setReviewError(e instanceof Error ? e.message : "Алдаа гарлаа");
    } finally {
      setSaving(false);
    }
  }
  async function load() {
    setLoading(true);
    setError("");
    try {
      let guestOrders: { orderId: string; token: string }[] = [];
      try {
        const saved: unknown = JSON.parse(
          localStorage.getItem("volleylive_shop_guest_orders_v2") || "[]",
        );
        if (Array.isArray(saved))
          guestOrders = saved.filter(
            (v): v is { orderId: string; token: string } =>
              !!v &&
              typeof v.orderId === "string" &&
              typeof v.token === "string",
          );
      } catch {
        /* browser storage disabled */
      }
      const res = await fetch("/api/shop/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestOrders }),
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Захиалга татахад алдаа гарлаа");
      // Зөвхөн баталгаажсан төлбөртэй захиалгыг харуулна.
      // Preorder-д урьдчилгаа төлөгдсөн байхад хангалттай.
      const paidOrders: ShopOrder[] = Array.isArray(data.orders)
        ? (data.orders as ShopOrder[]).filter((order) =>
            order.orderType === "preorder"
              ? order.depositStatus === "PAID"
              : order.paymentStatus === "PAID",
          )
        : [];
      setOrders(paidOrders);
      setLoggedIn(Boolean(data.loggedIn));
      if (data.loggedIn && paidOrders.length) {
        const ids = paidOrders.map((o) => o._id).join(",");
        const ratedRes = await fetch(
          `/api/shop/reviews/mine?orderIds=${encodeURIComponent(ids)}`,
          { cache: "no-store" },
        );
        if (ratedRes.ok) {
          const ratedData = await ratedRes.json();
          setRated(
            new Set(
              (ratedData.reviews || []).map(
                (r: { orderId: string; productId: string }) =>
                  reviewKey(String(r.orderId), String(r.productId)),
              ),
            ),
          );
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Алдаа гарлаа");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 pb-36 pt-6 sm:px-6 text-white">
      <Link
        href="/shop"
        className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] px-3 py-2 text-xs font-medium text-white/60 hover:bg-white/10"
      >
        <ArrowLeft size={17} /> Дэлгүүр
      </Link>
      <div className="mt-6 flex items-center justify-between">
        <div>
          <p className="mb-2 text-[10px] font-bold tracking-[0.24em] text-violet-400">VOLLEYLIVE SHOP</p>
          <h1 className="text-3xl font-black tracking-tight">Миний захиалга</h1>
          <p className="mt-2 text-xs text-white/45">Захиалгын түүх, төлбөр болон хүргэлт</p>
        </div>
        <button
          onClick={() => void load()}
          aria-label="Шинэчлэх"
          className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-white/70 hover:bg-white/10"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
        </button>
      </div>
      {!loading && !loggedIn && (
        <p className="mt-5 rounded-2xl bg-amber-500/[0.07] p-4 text-xs leading-relaxed text-amber-200/80">
          Аккаунтгүй захиалгууд зөвхөн энэ браузерт хадгалагдана. Браузерын
          мэдээллээ устгавал захиалгын түүхээ эндээс харах боломжгүй болж
          магадгүй.
        </p>
      )}
      {loading ? (
        <p className="mt-8 flex items-center justify-center gap-3 rounded-3xl bg-white/[0.03] p-10 text-sm text-white/50"><RefreshCw size={18} className="animate-spin text-violet-400" /> Уншиж байна...</p>
      ) : error ? (
        <p className="mt-8 text-sm text-red-300">{error}</p>
      ) : orders.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#1c1b29] p-8 text-center">
          <Package className="mx-auto mb-3 text-violet-300" />
          <p className="font-bold">Захиалга олдсонгүй</p>
          <p className="mt-2 text-xs text-white/50">
            Нэвтэрсэн аккаунтын болон энэ браузерт хадгалсан захиалгууд энд
            харагдана.
          </p>
        </div>
      ) : (
        <div className="mt-7 space-y-4">
          <div className="flex items-center justify-between px-1 text-xs text-white/45"><span>ЗАХИАЛГЫН ТҮҮХ</span><span>{orders.length} захиалга</span></div>
          {orders.map((order) => (
            <section
              key={order._id}
              className="overflow-hidden rounded-[24px] border border-white/[0.07] bg-[#1a1925] p-4 shadow-lg shadow-black/10 sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-violet-500/10 text-violet-300"><ShoppingBag size={20} /></div>
                <div>
                  <p className="text-xs text-white/40">
                    {new Date(order.createdAt).toLocaleDateString("mn-MN")}
                  </p>
                  <p className="mt-1 text-xs text-violet-300">
                    #{order._id.slice(-8).toUpperCase()}
                  </p>
                </div>
                </div>
                <div className="text-right"><p className="text-[10px] text-white/40">НИЙТ ДҮН</p><p className="mt-1 text-lg font-black tracking-tight">{money(order.total)}</p></div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                <span className="rounded-full bg-violet-500/15 px-3 py-1 text-violet-200">
                  {order.orderType === "preorder"
                    ? "Урьдчилсан захиалга"
                    : "Энгийн захиалга"}
                </span>
                <span className={`rounded-full px-3 py-1 ${order.paymentStatus === "PAID" ? "bg-emerald-500/10 text-emerald-300" : "bg-amber-500/10 text-amber-200"}`}>
                  {paymentText[order.paymentStatus] || order.paymentStatus}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-3 py-1 text-white/70">
                  <Truck size={12} /> {deliveryText[order.deliveryStatus] || order.deliveryStatus}
                </span>
              </div>
              {/* {order.orderType === "preorder" && (
                <p className="mt-3 rounded-xl bg-black/15 px-3 py-2.5 text-xs leading-relaxed text-white/60">
                  {({ ORDERED: "Захиалсан", SOURCING: "Татаж байна", ARRIVED: "Бараа ирсэн", COMPLETED: "Дууссан", CANCELLED: "Цуцлагдсан" } as Record<string, string>)[order.preorderStatus || ""] || "Урьдчилсан захиалга"} · Урьдчилгаа:{" "}
                  {order.depositStatus === "PAID"
                    ? "Төлөгдсөн"
                    : "Хүлээгдэж байна"}{" "}
                  · Үлдэгдэл:{" "}
                  {order.balanceStatus === "PAID"
                    ? "Төлөгдсөн"
                    : "Хүлээгдэж байна"}
                </p>
              )} */}
              {order.orderType === "preorder" &&
                order.depositStatus === "PAID" &&
                order.preorderStatus === "ARRIVED" &&
                order.paymentStatus === "PENDING" &&
                ["NOT_DUE", "PENDING"].includes(order.balanceStatus || "") && (
                  <div className="mt-4 rounded-2xl border border-violet-400/15 bg-gradient-to-br from-violet-500/[0.13] to-[#201b30] p-4">
                    <p className="flex items-center gap-2 text-sm font-bold text-emerald-400">
                      <CheckCircle2 size={17} /> Бараа ирсэн
                    </p>
                    <div className="mt-3 flex justify-between text-sm">
                      <span>Урьдчилгаа 20%</span>
                      <b className="text-emerald-400">
                        {money(order.depositAmount ?? 0)} ✓
                      </b>
                    </div>
                    <div className="mt-2 flex justify-between text-sm">
                      <span>Үлдэгдэл 80%</span>
                      <b>{money(order.remainingAmount ?? 0)}</b>
                    </div>
                    <Link
                      href={`/shop/preorder/balance?orderId=${order._id}`}
                      className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-violet-600 p-3.5 text-center text-sm font-black shadow-lg shadow-violet-950/30 hover:bg-violet-500"
                    >
                      <Wallet size={17} /> Үлдэгдэл төлбөр төлөх <ChevronRight size={16} />
                    </Link>
                  </div>
                )}
              <div className="mt-4 space-y-2 border-t border-white/[0.06] pt-4">
                {order.items.map((item, index) => (
                  <div
                    key={`${String(item.productId)}-${index}`}
                    className="flex items-start gap-3 rounded-2xl bg-black/15 p-3"
                  >
                    <Link href={`/shop/product/${item.productId}`} className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-white/[0.05] text-white/25">
                      {item.image ? <img src={item.image} alt={item.name} loading="lazy" className="h-full w-full object-cover" /> : <Package size={24} />}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/shop/product/${item.productId}`}
                        className="text-sm font-semibold hover:text-violet-300"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-white/50">
                        {[item.color, item.size, item.playerName]
                          .filter(Boolean)
                          .join(" · ")}{" "}
                        · {item.quantity} ширхэг
                      </p>
                      {loggedIn &&
                        order.paymentStatus === "PAID" &&
                        order.deliveryStatus === "DELIVERED" &&
                        (order.orderType !== "preorder" ||
                          (order.depositStatus === "PAID" &&
                            order.balanceStatus === "PAID")) && (
                          <div className="mt-2">
                            {rated.has(
                              reviewKey(order._id, String(item.productId)),
                            ) ? (
                              <span className="text-xs text-emerald-400">
                                ✓ Үнэлгээ өгсөн
                              </span>
                            ) : editing ===
                              reviewKey(order._id, String(item.productId)) ? (
                              <div className="space-y-3 rounded-xl border border-violet-500/20 bg-white/5 p-3">
                                <p className="text-xs font-bold">
                                  Барааг үнэлэх
                                </p>
                                <div className="flex gap-2">
                                  {[1, 2, 3, 4, 5].map((n) => (
                                    <button
                                      type="button"
                                      key={n}
                                      onClick={() => setStars(n)}
                                      aria-label={`${n} од`}
                                      className={
                                        n <= stars
                                          ? "text-amber-400"
                                          : "text-white/30"
                                      }
                                    >
                                      <Star
                                        size={25}
                                        fill={
                                          n <= stars ? "currentColor" : "none"
                                        }
                                      />
                                    </button>
                                  ))}
                                </div>
                                <textarea
                                  maxLength={1000}
                                  rows={3}
                                  value={comment}
                                  onChange={(e) => setComment(e.target.value)}
                                  placeholder="Сэтгэгдэл (заавал биш)"
                                  className="w-full rounded-xl border border-white/10 bg-[#252433] p-3 text-sm outline-none"
                                />
                                {reviewError && (
                                  <p className="text-xs text-red-300">
                                    {reviewError}
                                  </p>
                                )}
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() =>
                                      void sendReview(
                                        order._id,
                                        String(item.productId),
                                      )
                                    }
                                    className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-bold disabled:opacity-50"
                                  >
                                    {saving
                                      ? "Хадгалж байна..."
                                      : "Үнэлгээ илгээх"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditing("");
                                      setReviewError("");
                                    }}
                                    className="rounded-lg bg-white/10 px-4 py-2 text-xs"
                                  >
                                    Болих
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditing(
                                    reviewKey(
                                      order._id,
                                      String(item.productId),
                                    ),
                                  );
                                  setStars(5);
                                  setComment("");
                                  setReviewError("");
                                }}
                                className="rounded-lg border border-violet-400/30 px-3 py-2 text-xs font-bold text-violet-300"
                              >
                                ★ Үнэлгээ өгөх
                              </button>
                            )}
                          </div>
                        )}
                    </div>
                    <p className="shrink-0 pt-1 text-xs font-bold text-white/90">
                      {money(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
