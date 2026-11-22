





// "use client";

// import { useEffect, useState } from "react";
// import Link from "next/link";
// import {
//   ArrowLeft,
//   Package,
//   Phone,
//   MapPin,
//   Truck,
//   RefreshCw,
// } from "lucide-react";
// import { money } from "../../../components/ProductCard";

// type Order = {
//   _id: string;
//   orderType?: "regular" | "preorder";
//   items: {
//     name: string;
//     color?: string;
//     size?: string;
//     quantity: number;
//     price: number;
//   }[];
//   customer: {
//     name: string;
//     phone: string;
//     address: string;
//     note?: string;
//   };
//   deliveryMethod?: "pickup" | "delivery";
//   total: number;
//   paymentStatus: string;
//   depositStatus?: string;
//   balanceStatus?: string;
//   preorderStatus?: string;
//   deliveryStatus: string;
//   createdAt: string;
//   paidAt?: string;
//   paymentError?: string;
// };

// const deliveryOptions = [
//   { value: "PENDING", label: "Шинэ захиалга" },
//   { value: "PREPARING", label: "Бэлтгэж байна" },
//   { value: "SHIPPING", label: "Хүргэлтэд гарсан" },
//   { value: "DELIVERED", label: "Хүргэгдсэн" },
// ];

// export default function ShopDeliveriesPage() {
//   const [orders, setOrders] = useState<Order[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [savingId, setSavingId] = useState("");
//   const [error, setError] = useState("");

//   async function load() {
//     setLoading(true);

//     try {
//       const res = await fetch("/api/shop/admin/orders", {
//         cache: "no-store",
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         throw new Error(
//           data.error || "Захиалга татахад алдаа гарлаа"
//         );
//       }

//       setOrders(Array.isArray(data) ? data : []);
//       setError("");
//     } catch (err) {
//       setError(
//         err instanceof Error ? err.message : "Алдаа"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     void load();
//   }, []);

//   async function updateStatus(
//     id: string,
//     deliveryStatus: string
//   ) {
//     setSavingId(id);
//     setError("");

//     try {
//       const res = await fetch("/api/shop/admin/orders", {
//         method: "PATCH",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           id,
//           deliveryStatus,
//         }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         throw new Error(
//           data.error || "Төлөв өөрчлөхөд алдаа гарлаа"
//         );
//       }

//       setOrders((prev) =>
//         prev.map((order) =>
//           order._id === id
//             ? { ...order, deliveryStatus }
//             : order
//         )
//       );
//     } catch (err) {
//       setError(
//         err instanceof Error ? err.message : "Алдаа"
//       );
//     } finally {
//       setSavingId("");
//     }
//   }

//   const paid = orders.filter(
//     (o) => o.paymentStatus === "PAID"
//   );

//   const review = orders.filter(
//     (o) => o.paymentStatus === "REVIEW_REQUIRED"
//   );

//   const delivered = paid.filter(
//     (o) => o.deliveryStatus === "DELIVERED"
//   );

//   return (
//     <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-7 text-white">
//       <Link
//         href="/shop/admin"
//         className="mb-6 inline-flex items-center gap-2 text-xs text-white/50"
//       >
//         <ArrowLeft size={17} />
//         Admin
//       </Link>

//       <div className="mb-7 flex items-center justify-between">
//         <div>
//           <p className="text-[10px] font-black tracking-widest text-violet-400">
//             VOLLEYLIVE SHOP
//           </p>
//           <h1 className="mt-2 text-2xl font-black">
//             Захиалга, хүргэлт
//           </h1>
//         </div>

//         <button
//           type="button"
//           onClick={() => void load()}
//           disabled={loading}
//           className="rounded-xl bg-white/10 p-3 disabled:opacity-40"
//           aria-label="Шинэчлэх"
//         >
//           <RefreshCw size={19} />
//         </button>
//       </div>

//       <div className="mb-7 grid grid-cols-2 gap-3">
//         <div className="rounded-2xl bg-[#1c1b29] p-5">
//           <Package
//             size={23}
//             className="mb-3 text-violet-300"
//           />
//           <p className="text-2xl font-black">
//             {paid.length}
//           </p>
//           <p className="mt-1 text-xs text-white/40">
//             Төлөгдсөн захиалга
//           </p>
//         </div>

//         <div className="rounded-2xl bg-[#1c1b29] p-5">
//           <Truck
//             size={23}
//             className="mb-3 text-emerald-400"
//           />
//           <p className="text-2xl font-black">
//             {delivered.length}
//           </p>
//           <p className="mt-1 text-xs text-white/40">
//             Хүргэгдсэн
//           </p>
//         </div>
//       </div>

//       {review.length > 0 && (
//         <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
//           <p className="text-sm font-bold text-amber-300">
//             {review.length} захиалга шалгах шаардлагатай
//           </p>
//           <p className="mt-2 text-xs text-white/50">
//             Төлбөрийн зөрүүтэй захиалгыг
//             хүргэлтэд гаргаж болохгүй.
//           </p>
//         </div>
//       )}

//       {error && (
//         <p className="mb-5 rounded-xl bg-red-500/10 p-4 text-xs text-red-400">
//           {error}
//         </p>
//       )}

//       {loading ? (
//         <p className="py-12 text-center text-sm text-white/40">
//           Уншиж байна...
//         </p>
//       ) : orders.length === 0 ? (
//         <div className="rounded-3xl bg-[#1c1b29] py-20 text-center">
//           <Package
//             size={45}
//             className="mx-auto mb-4 text-white/20"
//           />
//           <p className="font-bold">
//             Одоогоор захиалга байхгүй
//           </p>
//         </div>
//       ) : (
//         <div className="space-y-4">
//           {orders.map((order) => {
//             const isPreorder =
//               order.orderType === "preorder";

//             const canDeliver =
//               order.paymentStatus === "PAID" &&
//               (!isPreorder ||
//                 (order.depositStatus === "PAID" &&
//                   order.balanceStatus === "PAID" &&
//                   order.preorderStatus === "ARRIVED"));

//             return (
//               <div
//                 key={order._id}
//                 className="rounded-2xl border border-white/10 bg-[#1c1b29] p-5"
//               >
//                 <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
//                   <div>
//                     <p className="text-xs font-black">
//                       #{order._id.slice(-8).toUpperCase()}
//                     </p>
//                     <p className="mt-1 text-[11px] text-white/40">
//                       {new Date(
//                         order.createdAt
//                       ).toLocaleString("mn-MN")}
//                     </p>
//                   </div>

//                   <div className="flex flex-wrap gap-2">
//                     <span
//                       className={`rounded-lg px-3 py-1.5 text-[10px] font-black ${
//                         isPreorder
//                           ? "bg-violet-500/15 text-violet-300"
//                           : "bg-white/10 text-white/70"
//                       }`}
//                     >
//                       {isPreorder
//                         ? "PREORDER"
//                         : "ЭНГИЙН"}
//                     </span>

//                     <span
//                       className={`rounded-lg px-3 py-1.5 text-[10px] font-black ${
//                         order.paymentStatus === "PAID"
//                           ? "bg-emerald-500/10 text-emerald-400"
//                           : "bg-amber-500/10 text-amber-300"
//                       }`}
//                     >
//                       {order.paymentStatus === "PAID"
//                         ? "ТӨЛӨГДСӨН"
//                         : "ШАЛГАХ"}
//                     </span>
//                   </div>
//                 </div>

//                 <div className="space-y-3 text-sm">
//                   <p className="flex items-center gap-2">
//                     <Package
//                       size={16}
//                       className="text-violet-300"
//                     />
//                     <span className="font-bold">
//                       {order.customer.name}
//                     </span>
//                   </p>

//                   <a
//                     href={`tel:${order.customer.phone}`}
//                     className="flex items-center gap-2 text-white/70"
//                   >
//                     <Phone size={16} />
//                     {order.customer.phone}
//                   </a>

//                   <p className="flex items-start gap-2 text-white/70">
//                     <MapPin
//                       size={16}
//                       className="mt-0.5 shrink-0"
//                     />
//                     <span className="break-words">
//                       {order.customer.address}
//                     </span>
//                   </p>

//                   {order.customer.note && (
//                     <p className="rounded-xl bg-white/5 p-3 text-xs text-white/60">
//                       {order.customer.note}
//                     </p>
//                   )}

//                   <p className="text-xs text-white/40">
//                     {order.deliveryMethod === "pickup"
//                       ? "Өөрөө ирж авах"
//                       : "Хүргэлт"}
//                   </p>
//                 </div>

//                 <div className="my-5 border-y border-white/10 py-4">
//                   {order.items.map((item, index) => (
//                     <div
//                       key={index}
//                       className="mb-2 flex justify-between gap-3 text-xs"
//                     >
//                       <span className="text-white/70">
//                         {item.name}
//                         {item.color
//                           ? ` · ${item.color}`
//                           : ""}
//                         {item.size
//                           ? ` · ${item.size}`
//                           : ""}
//                         {" × "}
//                         {item.quantity}
//                       </span>
//                       <span className="shrink-0 font-bold">
//                         {money(
//                           item.price * item.quantity
//                         )}
//                       </span>
//                     </div>
//                   ))}

//                   {isPreorder && (
//                     <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs">
//                       <div className="flex justify-between">
//                         <span className="text-white/50">
//                           Урьдчилгаа
//                         </span>
//                         <b className="text-emerald-400">
//                           {order.depositStatus === "PAID"
//                             ? "Төлсөн"
//                             : "Төлөөгүй"}
//                         </b>
//                       </div>
//                       <div className="flex justify-between">
//                         <span className="text-white/50">
//                           Үлдэгдэл
//                         </span>
//                         <b className="text-emerald-400">
//                           {order.balanceStatus === "PAID"
//                             ? "Төлсөн"
//                             : "Төлөөгүй"}
//                         </b>
//                       </div>
//                     </div>
//                   )}

//                   <div className="mt-4 flex justify-between">
//                     <span className="text-sm font-bold">
//                       Нийт
//                     </span>
//                     <span className="text-lg font-black text-violet-300">
//                       {money(order.total)}
//                     </span>
//                   </div>
//                 </div>

//                 {canDeliver ? (
//                   <div>
//                     <label className="mb-2 block text-xs text-white/50">
//                       Хүргэлтийн төлөв
//                     </label>

//                     <select
//                       value={order.deliveryStatus}
//                       disabled={savingId === order._id}
//                       onChange={(e) =>
//                         void updateStatus(
//                           order._id,
//                           e.target.value
//                         )
//                       }
//                       className="w-full rounded-xl border border-white/10 bg-[#252433] p-3.5 text-sm font-bold outline-none disabled:opacity-50"
//                     >
//                       {deliveryOptions.map((option) => (
//                         <option
//                           key={option.value}
//                           value={option.value}
//                         >
//                           {option.label}
//                         </option>
//                       ))}
//                     </select>
//                   </div>
//                 ) : (
//                   <p className="rounded-xl bg-amber-500/10 p-3 text-xs text-amber-300">
//                     Төлбөрийг шалгах шаардлагатай.
//                     Хүргэлтийн төлөв өөрчлөх боломжгүй.
//                     {order.paymentError
//                       ? ` ${order.paymentError}`
//                       : ""}
//                   </p>
//                 )}
//               </div>
//             );
//           })}
//         </div>
//       )}
//     </main>
//   );
// }










"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  Phone,
  MapPin,
  Truck,
  RefreshCw,
} from "lucide-react";
import { money } from "../../../components/ProductCard";

type Order = {
  _id: string;
  orderType?: "regular" | "preorder";
  items: {
    name: string;
    color?: string;
    size?: string;
    playerName?: string;
    quantity: number;
    price: number;
  }[];
  customer: {
    name: string;
    phone: string;
    address: string;
    note?: string;
  };
  deliveryMethod?: "pickup" | "delivery";
  total: number;
  paymentStatus: string;
  depositStatus?: string;
  balanceStatus?: string;
  preorderStatus?: string;
  deliveryStatus: string;
  createdAt: string;
  paidAt?: string;
  paymentError?: string;
};

const deliveryOptions = [
  { value: "PENDING", label: "Шинэ захиалга" },
  { value: "PREPARING", label: "Бэлтгэж байна" },
  { value: "SHIPPING", label: "Хүргэлтэд гарсан" },
  { value: "DELIVERED", label: "Хүргэгдсэн" },
];

export default function ShopDeliveriesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);

    try {
      const res = await fetch("/api/shop/admin/orders", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Захиалга татахад алдаа гарлаа"
        );
      }

      setOrders(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Алдаа"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function updateStatus(
    id: string,
    deliveryStatus: string
  ) {
    setSavingId(id);
    setError("");

    try {
      const res = await fetch("/api/shop/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          deliveryStatus,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Төлөв өөрчлөхөд алдаа гарлаа"
        );
      }

      setOrders((prev) =>
        prev.map((order) =>
          order._id === id
            ? { ...order, deliveryStatus }
            : order
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Алдаа"
      );
    } finally {
      setSavingId("");
    }
  }

  const paid = orders.filter(
    (o) => o.paymentStatus === "PAID"
  );

  const review = orders.filter(
    (o) => o.paymentStatus === "REVIEW_REQUIRED"
  );

  const delivered = paid.filter(
    (o) => o.deliveryStatus === "DELIVERED"
  );

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-7 text-white">
      <Link
        href="/shop/admin"
        className="mb-6 inline-flex items-center gap-2 text-xs text-white/50"
      >
        <ArrowLeft size={17} />
        Admin
      </Link>

      <div className="mb-7 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-black tracking-widest text-violet-400">
            VOLLEYLIVE SHOP
          </p>
          <h1 className="mt-2 text-2xl font-black">
            Захиалга, хүргэлт
          </h1>
        </div>

        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="rounded-xl bg-white/10 p-3 disabled:opacity-40"
          aria-label="Шинэчлэх"
        >
          <RefreshCw size={19} />
        </button>
      </div>

      <div className="mb-7 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#1c1b29] p-5">
          <Package
            size={23}
            className="mb-3 text-violet-300"
          />
          <p className="text-2xl font-black">
            {paid.length}
          </p>
          <p className="mt-1 text-xs text-white/40">
            Төлөгдсөн захиалга
          </p>
        </div>

        <div className="rounded-2xl bg-[#1c1b29] p-5">
          <Truck
            size={23}
            className="mb-3 text-emerald-400"
          />
          <p className="text-2xl font-black">
            {delivered.length}
          </p>
          <p className="mt-1 text-xs text-white/40">
            Хүргэгдсэн
          </p>
        </div>
      </div>

      {review.length > 0 && (
        <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
          <p className="text-sm font-bold text-amber-300">
            {review.length} захиалга шалгах шаардлагатай
          </p>
          <p className="mt-2 text-xs text-white/50">
            Төлбөрийн зөрүүтэй захиалгыг
            хүргэлтэд гаргаж болохгүй.
          </p>
        </div>
      )}

      {error && (
        <p className="mb-5 rounded-xl bg-red-500/10 p-4 text-xs text-red-400">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-12 text-center text-sm text-white/40">
          Уншиж байна...
        </p>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl bg-[#1c1b29] py-20 text-center">
          <Package
            size={45}
            className="mx-auto mb-4 text-white/20"
          />
          <p className="font-bold">
            Одоогоор захиалга байхгүй
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isPreorder =
              order.orderType === "preorder";

            const canDeliver =
              order.paymentStatus === "PAID" &&
              (!isPreorder ||
                (order.depositStatus === "PAID" &&
                  order.balanceStatus === "PAID" &&
                  order.preorderStatus === "ARRIVED"));

            return (
              <div
                key={order._id}
                className="rounded-2xl border border-white/10 bg-[#1c1b29] p-5"
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-black">
                      #{order._id.slice(-8).toUpperCase()}
                    </p>
                    <p className="mt-1 text-[11px] text-white/40">
                      {new Date(
                        order.createdAt
                      ).toLocaleString("mn-MN")}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`rounded-lg px-3 py-1.5 text-[10px] font-black ${
                        isPreorder
                          ? "bg-violet-500/15 text-violet-300"
                          : "bg-white/10 text-white/70"
                      }`}
                    >
                      {isPreorder
                        ? "PREORDER"
                        : "ЭНГИЙН"}
                    </span>

                    <span
                      className={`rounded-lg px-3 py-1.5 text-[10px] font-black ${
                        order.paymentStatus === "PAID"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-300"
                      }`}
                    >
                      {order.paymentStatus === "PAID"
                        ? "ТӨЛӨГДСӨН"
                        : "ШАЛГАХ"}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <p className="flex items-center gap-2">
                    <Package
                      size={16}
                      className="text-violet-300"
                    />
                    <span className="font-bold">
                      {order.customer.name}
                    </span>
                  </p>

                  <a
                    href={`tel:${order.customer.phone}`}
                    className="flex items-center gap-2 text-white/70"
                  >
                    <Phone size={16} />
                    {order.customer.phone}
                  </a>

                  <p className="flex items-start gap-2 text-white/70">
                    <MapPin
                      size={16}
                      className="mt-0.5 shrink-0"
                    />
                    <span className="break-words">
                      {order.customer.address}
                    </span>
                  </p>

                  {order.customer.note && (
                    <p className="rounded-xl bg-white/5 p-3 text-xs text-white/60">
                      {order.customer.note}
                    </p>
                  )}

                  <p className="text-xs text-white/40">
                    {order.deliveryMethod === "pickup"
                      ? "Өөрөө ирж авах"
                      : "Хүргэлт"}
                  </p>
                </div>

                <div className="my-5 border-y border-white/10 py-4">
                  {order.items.map((item, index) => (
                    <div
                      key={index}
                      className="mb-2 flex justify-between gap-3 text-xs"
                    >
                      <span className="text-white/70">
                        {item.name}
                        {item.playerName
                          ? ` · ${item.playerName}`
                          : ""}
                        {item.color
                          ? ` · ${item.color}`
                          : ""}
                        {item.size
                          ? ` · ${item.size}`
                          : ""}
                        {" × "}
                        {item.quantity}
                      </span>
                      <span className="shrink-0 font-bold">
                        {money(
                          item.price * item.quantity
                        )}
                      </span>
                    </div>
                  ))}

                  {isPreorder && (
                    <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs">
                      <div className="flex justify-between">
                        <span className="text-white/50">
                          Урьдчилгаа
                        </span>
                        <b className="text-emerald-400">
                          {order.depositStatus === "PAID"
                            ? "Төлсөн"
                            : "Төлөөгүй"}
                        </b>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/50">
                          Үлдэгдэл
                        </span>
                        <b className="text-emerald-400">
                          {order.balanceStatus === "PAID"
                            ? "Төлсөн"
                            : "Төлөөгүй"}
                        </b>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex justify-between">
                    <span className="text-sm font-bold">
                      Нийт
                    </span>
                    <span className="text-lg font-black text-violet-300">
                      {money(order.total)}
                    </span>
                  </div>
                </div>

                {canDeliver ? (
                  <div>
                    <label className="mb-2 block text-xs text-white/50">
                      Хүргэлтийн төлөв
                    </label>

                    <select
                      value={order.deliveryStatus}
                      disabled={savingId === order._id}
                      onChange={(e) =>
                        void updateStatus(
                          order._id,
                          e.target.value
                        )
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#252433] p-3.5 text-sm font-bold outline-none disabled:opacity-50"
                    >
                      {deliveryOptions.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <p className="rounded-xl bg-amber-500/10 p-3 text-xs text-amber-300">
                    Төлбөрийг шалгах шаардлагатай.
                    Хүргэлтийн төлөв өөрчлөх боломжгүй.
                    {order.paymentError
                      ? ` ${order.paymentError}`
                      : ""}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
