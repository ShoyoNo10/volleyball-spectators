
// "use client";

// import Link from "next/link";
// import Image from "next/image";
// import {
//   ShoppingCart,
//   Trash2,
//   Minus,
//   Plus,
//   ArrowRight,
//   Package,
// } from "lucide-react";
// import { useShopCart } from "../components/CartProvider";
// import { money } from "../components/ProductCard";

// export default function CartPage() {
//   const {
//     items,
//     removeItem,
//     changeQuantity,
//     count,
//     total,
//   } = useShopCart();

//   return (
//     <main className="mx-auto min-h-screen max-w-4xl px-4 pb-36 pt-7">
//       <div className="mb-8">
//         <p className="mb-2 text-[10px] font-black tracking-[0.3em] text-violet-400">
//           VOLLEYLIVE SHOP
//         </p>
//         <h1 className="text-3xl font-black">Миний сагс</h1>
//         <p className="mt-2 text-sm text-white/40">
//           Нийт {count} ширхэг бараа
//         </p>
//       </div>

//       {!items.length ? (
//         <div className="rounded-3xl border border-white/10 bg-[#1c1b29] px-6 py-20 text-center">
//           <ShoppingCart size={52} className="mx-auto mb-5 text-white/20" />
//           <h2 className="text-lg font-black">Сагс хоосон байна</h2>
//           <p className="mt-2 text-sm text-white/40">
//             Таалагдсан бараагаа сагсандаа нэмээрэй.
//           </p>
//           <Link
//             href="/shop"
//             className="mt-7 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold"
//           >
//             Бараа үзэх <ArrowRight size={17} />
//           </Link>
//         </div>
//       ) : (
//         <div className="grid gap-5 md:grid-cols-[1fr_300px]">
//           <div className="space-y-3">
//             {items.map((item) => (
//               <div
//                 key={item._id}
//                 className="flex gap-4 rounded-2xl border border-white/10 bg-[#1c1b29] p-3"
//               >
//                 <Link
//                   href={`/shop/product/${item._id}`}
//                   className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#252433]"
//                 >
//                   {item.image ? (
//                     <Image
//                       src={item.image}
//                       alt={item.name}
//                       fill
//                       unoptimized
//                       sizes="96px"
//                       className="object-contain p-2"
//                     />
//                   ) : (
//                     <div className="flex h-full items-center justify-center text-white/20">
//                       <Package size={30} />
//                     </div>
//                   )}
//                 </Link>

//                 <div className="min-w-0 flex-1">
//                   <div className="flex justify-between gap-2">
//                     <Link
//                       href={`/shop/product/${item._id}`}
//                       className="line-clamp-2 text-sm font-bold"
//                     >
//                       {item.name}
//                     </Link>
//                     <button
//                       onClick={() => removeItem(item._id)}
//                       className="h-fit text-white/35 hover:text-red-400"
//                       aria-label="Устгах"
//                     >
//                       <Trash2 size={17} />
//                     </button>
//                   </div>

//                   <p className="mt-2 text-sm font-black">
//                     {money(item.price)}
//                   </p>

//                   <div className="mt-3 flex items-center justify-between">
//                     <div className="flex items-center rounded-lg border border-white/10 bg-[#252433]">
//                       <button
//                         onClick={() =>
//                           item.quantity <= 1
//                             ? removeItem(item._id)
//                             : changeQuantity(item._id, item.quantity - 1)
//                         }
//                         className="p-2"
//                         aria-label="Хасах"
//                       >
//                         <Minus size={14} />
//                       </button>
//                       <span className="min-w-7 text-center text-xs font-bold">
//                         {item.quantity}
//                       </span>
//                       <button
//                         onClick={() =>
//                           changeQuantity(item._id, item.quantity + 1)
//                         }
//                         disabled={item.quantity >= item.stock}
//                         className="p-2 disabled:opacity-30"
//                         aria-label="Нэмэх"
//                       >
//                         <Plus size={14} />
//                       </button>
//                     </div>

//                     <span className="text-xs font-bold text-violet-300">
//                       {money(item.price * item.quantity)}
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>

//           <div className="h-fit rounded-2xl border border-white/10 bg-[#1c1b29] p-5">
//             <h2 className="mb-5 text-base font-black">Захиалгын дүн</h2>

//             <div className="flex justify-between text-sm text-white/50">
//               <span>Барааны дүн</span>
//               <span>{money(total)}</span>
//             </div>

//             <div className="mt-3 flex justify-between text-sm text-white/50">
//               <span>Хүргэлт</span>
//               <span>Дараа тооцно</span>
//             </div>

//             <div className="my-5 h-px bg-white/10" />

//             <div className="flex items-center justify-between">
//               <span className="text-sm font-bold">Нийт</span>
//               <span className="text-xl font-black">{money(total)}</span>
//             </div>

//             <Link
//               href="/shop/checkout"
//               className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 text-sm font-black hover:bg-violet-500"
//             >
//               Захиалах <ArrowRight size={18} />
//             </Link>

//             <p className="mt-3 text-center text-[10px] leading-5 text-white/35">
//               Төлбөрийг QPay ашиглан төлнө.
//             </p>
//           </div>
//         </div>
//       )}
//     </main>
//   );
// }







"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  Package,
} from "lucide-react";

import { useShopCart } from "../components/CartProvider";
import { money } from "../components/ProductCard";

export default function CartPage() {
  const {
    items,
    removeItem,
    changeQuantity,
    count,
    total,
  } = useShopCart();

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 pb-36 pt-7">
      {/* HEADER */}
      <div className="mb-8">
        <p className="mb-2 text-[10px] font-black tracking-[0.3em] text-violet-400">
          VOLLEYLIVE SHOP
        </p>

        <h1 className="text-3xl font-black">
          Миний сагс
        </h1>

        <p className="mt-2 text-sm text-white/40">
          Нийт {count} ширхэг бараа
        </p>
      </div>

      {!items.length ? (
        /* EMPTY CART */
        <div className="rounded-3xl border border-white/10 bg-[#1c1b29] px-6 py-20 text-center">
          <ShoppingCart
            size={52}
            className="mx-auto mb-5 text-white/20"
          />

          <h2 className="text-lg font-black">
            Сагс хоосон байна
          </h2>

          <p className="mt-2 text-sm text-white/40">
            Таалагдсан бараагаа сагсандаа нэмээрэй.
          </p>

          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold"
          >
            Бараа үзэх
            <ArrowRight size={17} />
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-[1fr_300px]">
          {/* CART ITEMS */}
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.cartKey}
                className="flex gap-4 rounded-2xl border border-white/10 bg-[#1c1b29] p-3"
              >
                {/* PRODUCT IMAGE */}
                <Link
                  href={`/shop/product/${item._id}`}
                  className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#252433]"
                >
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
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
                </Link>

                {/* PRODUCT INFO */}
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2">
                    <Link
                      href={`/shop/product/${item._id}`}
                      className="line-clamp-2 text-sm font-bold"
                    >
                      {item.name}
                    </Link>

                    <button
                      type="button"
                      onClick={() => removeItem(item.cartKey)}
                      className="h-fit text-white/35 hover:text-red-400"
                      aria-label="Устгах"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  {/* COLOR & SIZE */}
                  {(item.color || item.size) && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {item.color && (
                        <span className="rounded-lg border border-violet-400/20 bg-violet-400/10 px-2.5 py-1 text-[10px] font-bold text-violet-200">
                          Өнгө: {item.color}
                        </span>
                      )}

                      {item.size && (
                        <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-white/70">
                          Размер: {item.size}
                        </span>
                      )}
                    </div>
                  )}

                  {/* PRICE */}
                  <p className="mt-2 text-sm font-black">
                    {money(item.price)}
                  </p>

                  {/* STOCK INFO */}
                  <p className="mt-1 text-[10px] text-white/35">
                    Үлдэгдэл: {item.stock} ширхэг
                  </p>

                  {/* QUANTITY & SUBTOTAL */}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex items-center rounded-lg border border-white/10 bg-[#252433]">
                      <button
                        type="button"
                        onClick={() =>
                          item.quantity <= 1
                            ? removeItem(item.cartKey)
                            : changeQuantity(
                                item.cartKey,
                                item.quantity - 1
                              )
                        }
                        className="p-2"
                        aria-label="Хасах"
                      >
                        <Minus size={14} />
                      </button>

                      <span className="min-w-7 text-center text-xs font-bold">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          changeQuantity(
                            item.cartKey,
                            item.quantity + 1
                          )
                        }
                        disabled={item.quantity >= item.stock}
                        className="p-2 disabled:opacity-30"
                        aria-label="Нэмэх"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <span className="text-xs font-bold text-violet-300">
                      {money(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ORDER SUMMARY */}
          <div className="h-fit rounded-2xl border border-white/10 bg-[#1c1b29] p-5">
            <h2 className="mb-5 text-base font-black">
              Захиалгын дүн
            </h2>

            <div className="flex justify-between text-sm text-white/50">
              <span>Барааны дүн</span>
              <span>{money(total)}</span>
            </div>

            <div className="mt-3 flex justify-between text-sm text-white/50">
              <span>Хүргэлт</span>
              <span>Дараа тооцно</span>
            </div>

            <div className="my-5 h-px bg-white/10" />

            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">
                Нийт
              </span>

              <span className="text-xl font-black">
                {money(total)}
              </span>
            </div>

            <Link
              href="/shop/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 text-sm font-black hover:bg-violet-500"
            >
              Захиалах
              <ArrowRight size={18} />
            </Link>

            <p className="mt-3 text-center text-[10px] leading-5 text-white/35">
              Төлбөрийг QPay ашиглан төлнө.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
