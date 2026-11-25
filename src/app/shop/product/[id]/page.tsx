
// "use client";

// import { use, useEffect, useState } from "react";
// import Link from "next/link";
// import {
//   ArrowLeft,
//   ShoppingCart,
//   Star,
//   Package,
//   Minus,
//   Plus,
//   CheckCircle2,
//   Clock3,
//   UserRound,
// } from "lucide-react";

// import ProductGallery from "../../components/ProductGallery";
// import { ShopProduct, money } from "../../components/ProductCard";
// import { useShopCart } from "../../components/CartProvider";

// type ProductVariant = {
//   _id?: string;
//   color: string;
//   size: string;
//   playerName?: string;
//   stock: number;
//   price: number | null;
// };

// type VariantProduct = Omit<ShopProduct, "variants"> & {
//   description2?: string;
//   hasPlayerNames?: boolean;
//   playerNames?: string[];
//   variants?: ProductVariant[];
// };

// export default function ProductDetailPage({
//   params,
// }: {
//   params: Promise<{ id: string }>;
// }) {
//   const { id } = use(params);
//   const { addItem } = useShopCart();

//   const [product, setProduct] = useState<VariantProduct | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [selectedColor, setSelectedColor] = useState("");
//   const [selectedSize, setSelectedSize] = useState("");
//   const [selectedPlayerName, setSelectedPlayerName] = useState<string | null>(
//     null,
//   );
//   const [quantity, setQuantity] = useState(1);
//   const [added, setAdded] = useState(false);
//   const [cartError, setCartError] = useState("");
//   const [reviews, setReviews] = useState<
//     { _id: string; rating: number; comment: string; createdAt: string }[]
//   >([]);

//   useEffect(() => {
//     let cancelled = false;
//     setLoading(true);

//     fetch(`/api/shop/products/${id}`, {
//       cache: "no-store",
//     })
//       .then((response) => {
//         if (!response.ok) throw new Error("Not found");
//         return response.json();
//       })
//       .then((data: VariantProduct) => {
//         if (cancelled) return;
//         setProduct(data);
//         setSelectedColor("");
//         setSelectedSize("");
//         setSelectedPlayerName(null);
//         setQuantity(1);
//         setAdded(false);
//         setCartError("");
//       })
//       .catch(() => {
//         if (!cancelled) setProduct(null);
//       })
//       .finally(() => {
//         if (!cancelled) setLoading(false);
//       });

//     return () => {
//       cancelled = true;
//     };
//   }, [id]);

//   useEffect(() => {
//     let cancelled = false;
//     fetch(`/api/shop/reviews?productId=${encodeURIComponent(id)}`, {
//       cache: "no-store",
//     })
//       .then((r) => (r.ok ? r.json() : { reviews: [] }))
//       .then((data) => {
//         if (!cancelled) setReviews(data.reviews || []);
//       })
//       .catch(() => {
//         if (!cancelled) setReviews([]);
//       });
//     return () => {
//       cancelled = true;
//     };
//   }, [id]);

//   if (loading) {
//     return (
//       <div className="mx-auto max-w-5xl p-5">
//         <div className="aspect-square max-w-lg animate-pulse rounded-3xl bg-white/5" />
//       </div>
//     );
//   }

//   if (!product) {
//     return (
//       <div className="mx-auto max-w-md px-5 py-24 text-center">
//         <Package size={48} className="mx-auto mb-4 text-white/30" />
//         <h1 className="text-xl font-black">Бараа олдсонгүй</h1>
//         <Link href="/shop" className="mt-5 inline-block text-violet-300">
//           Дэлгүүр рүү буцах
//         </Link>
//       </div>
//     );
//   }

//   const productIsPreorder = product.availability === "preorder";
//   const hasColors = product.hasColors === true;
//   const hasSizes = product.hasSizes === true;
//   const hasPlayerNames = product.hasPlayerNames === true;
//   const hasVariants = hasColors || hasSizes || hasPlayerNames;

//   const colors = hasColors ? product.colors || [] : [];
//   const sizes = hasSizes ? product.sizes || [] : [];
//   const playerNames = hasPlayerNames ? product.playerNames || [] : [];
//   const variants = product.variants || [];
//   const hasUnnamedVariant =
//     hasPlayerNames && variants.some((v) => (v.playerName || "") === "");

//   const variantSelectionComplete =
//     (!hasColors || Boolean(selectedColor)) &&
//     (!hasSizes || Boolean(selectedSize)) &&
//     (!hasPlayerNames ||
//       (selectedPlayerName !== null &&
//         (selectedPlayerName === ""
//           ? hasUnnamedVariant
//           : playerNames.includes(selectedPlayerName))));

//   const selectionComplete = variantSelectionComplete;

//   const selectedVariant =
//     hasVariants && selectionComplete
//       ? variants.find(
//           (variant) =>
//             variant.color === (hasColors ? selectedColor : "") &&
//             variant.size === (hasSizes ? selectedSize : "") &&
//             (variant.playerName || "") ===
//               (hasPlayerNames ? selectedPlayerName : ""),
//         )
//       : null;

//   const currentStock = hasVariants
//     ? selectionComplete
//       ? (selectedVariant?.stock ?? 0)
//       : 0
//     : product.stock;

//   const isPreorder = productIsPreorder || (selectionComplete && currentStock === 0 && (!hasVariants || Boolean(selectedVariant?._id)));

//   const optionAvailable = (selection: {
//     color?: string;
//     size?: string;
//     playerName?: string | null;
//   }) =>
//     variants.some(
//       (variant) =>
//         (!hasColors || !selection.color || variant.color === selection.color) &&
//         (!hasSizes || !selection.size || variant.size === selection.size) &&
//         (!hasPlayerNames ||
//           !selection.playerName ||
//           (variant.playerName || "") === selection.playerName),
//     );

//   const basePrice =
//     hasVariants && selectedVariant?.price != null
//       ? selectedVariant.price
//       : product.price;

//   const hasDiscount =
//     typeof product.salePrice === "number" &&
//     product.salePrice >= 0 &&
//     product.salePrice < product.price &&
//     (!hasVariants || selectedVariant?.price == null);

//   const currentPrice = hasDiscount ? product.salePrice! : basePrice;

//   const discountPercent =
//     hasDiscount && basePrice > 0
//       ? Math.round(((basePrice - currentPrice) / basePrice) * 100)
//       : 0;

//   const preorderQuantity = Math.max(1, Math.min(quantity, 100));
//   const preorderTotal = currentPrice * preorderQuantity;
//   const preorderDeposit = Math.ceil(preorderTotal / 2);
//   const preorderRemaining = preorderTotal - preorderDeposit;

//   const directCheckoutHref = `/shop/checkout?${new URLSearchParams({
//     productId: product._id,
//     ...(selectedVariant?._id ? { variantId: selectedVariant._id } : {}),
//     ...(hasPlayerNames ? { playerName: selectedPlayerName ?? "" } : {}),
//     quantity: String(Math.max(1, Math.min(quantity, currentStock, 100))),
//   }).toString()}`;

//   const preorderHref = `/shop/preorder?${new URLSearchParams({
//     productId: product._id,
//     ...(selectedVariant?._id ? { variantId: selectedVariant._id } : {}),
//     ...(hasPlayerNames ? { playerName: selectedPlayerName ?? "" } : {}),
//     quantity: String(preorderQuantity),
//   }).toString()}`;

//   const rating = product.ratingCount
//     ? product.ratingSum / product.ratingCount
//     : 0;

//   function resetSelectionFeedback() {
//     setQuantity(1);
//     setAdded(false);
//     setCartError("");
//   }

//   function addToCart() {
//     if (!product || isPreorder) return;

//     if (!selectionComplete) {
//       setCartError("Өнгө, размер, тоглогчийн нэрийн сонголтоо бүрэн хийнэ үү");
//       return;
//     }

//     if (currentStock <= 0) {
//       setCartError("Сонгосон бараа дууссан байна");
//       return;
//     }

//     if (hasVariants && !selectedVariant?._id) {
//       setCartError("Барааны хувилбар олдсонгүй");
//       return;
//     }

//     // CartProvider-ийн item type-д playerName талбар
//     // нэмсний дараа энэ утга сагсанд хадгалагдана.
//     const cartItem = {
//       _id: product._id,
//       name: product.name,
//       price: currentPrice,
//       stock: currentStock,
//       image: product.images?.[0] || "",
//       variantId: selectedVariant?._id,
//       color: hasColors ? selectedColor : undefined,
//       size: hasSizes ? selectedSize : undefined,
//       playerName: hasPlayerNames ? (selectedPlayerName ?? "") : undefined,
//     };

//     addItem(cartItem, Math.min(quantity, currentStock));

//     setCartError("");
//     setAdded(true);
//     setTimeout(() => setAdded(false), 2000);
//   }

//   const optionClass = (active: boolean) =>
//     `rounded-xl border px-4 py-3 text-xs font-bold transition ${
//       active
//         ? "border-violet-400 bg-violet-500/20 text-violet-200"
//         : "border-white/10 bg-[#222130] text-white/60 hover:border-white/25"
//     } disabled:cursor-not-allowed disabled:opacity-30`;

//   return (
//     <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-6">
//       <Link
//         href="/shop"
//         className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-white/50"
//       >
//         <ArrowLeft size={17} />
//         Бараанууд
//       </Link>

//       <div className="grid gap-7 md:grid-cols-2">
//         <ProductGallery
//           images={product.images || []}
//           realImages={product.realImages || []}
//           name={product.name}
//         />

//         <div>
//           <p className="mb-3 text-xs font-bold text-violet-300">
//             {typeof product.categoryId === "object"
//               ? product.categoryId?.name || "Бүтээгдэхүүн"
//               : "Бүтээгдэхүүн"}
//           </p>

//           <h1 className="text-2xl font-black leading-tight sm:text-3xl">
//             {product.name}
//           </h1>

//           <div className="mt-4 flex flex-wrap items-center gap-3">
//             <span className="rounded-lg border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-[10px] font-black text-violet-200">
//               {product.quality === "original"
//                 ? "100% ORIGINAL"
//                 : product.quality === "master_copy"
//                   ? "MASTER COPY"
//                   : "БУСАД"}
//             </span>

//             <span className="flex items-center gap-1 text-xs">
//               <Star size={15} className="fill-amber-400 text-amber-400" />
//               {rating ? rating.toFixed(1) : "Үнэлгээгүй"}
//               <span className="text-white/35">
//                 ({product.ratingCount || 0})
//               </span>
//             </span>
//           </div>

//           <div className="mt-7 border-y border-white/10 py-6">
//             <div className="flex flex-wrap items-center gap-3">
//               <p
//                 className={`text-3xl font-black ${
//                   hasDiscount ? "text-white" : "text-white"
//                 }`}
//               >
//                 {money(currentPrice)}
//               </p>

//               {hasDiscount && (
//                 <>
//                   <span className="text-sm text-white/40 line-through">
//                     {money(basePrice)}
//                   </span>
//                   <span className="rounded-lg bg-red-500/15 px-2.5 py-1 text-xs font-black text-red-400">
//                     -{discountPercent}%
//                   </span>
//                 </>
//               )}
//             </div>

//             <p
//               className={`mt-2 text-xs font-semibold ${
//                 isPreorder
//                   ? "text-violet-300"
//                   : !selectionComplete
//                     ? "text-white/40"
//                     : currentStock > 0
//                       ? "text-emerald-400"
//                       : "text-red-400"
//               }`}
//             >
//               {isPreorder
//                 ? "Захиалгаар авах · 50% урьдчилгаа"
//                 : !selectionComplete
//                   ? "Өнгө, размер, тоглогчийн нэрээ сонгоно уу"
//                   : currentStock > 0
//                     ? `Бэлэн байгаа: ${currentStock} ширхэг`
//                     : "Бараа дууссан"}
//             </p>
//           </div>

//           {hasColors && (
//             <div className="mt-6">
//               <div className="mb-3 flex items-center justify-between">
//                 <h3 className="text-sm font-black">Өнгө сонгох</h3>
//                 <span className="text-xs text-violet-300">
//                   {selectedColor || "Сонгоогүй"}
//                 </span>
//               </div>

//               <div className="flex flex-wrap gap-2">
//                 {colors.map((color) => {
//                   const active = selectedColor === color;
//                   const available = optionAvailable({
//                     color,
//                     size: selectedSize,
//                     playerName: selectedPlayerName,
//                   });

//                   return (
//                     <button
//                       key={color}
//                       type="button"
//                       disabled={!available}
//                       onClick={() => {
//                         setSelectedColor(color);
//                         resetSelectionFeedback();
//                       }}
//                       className={optionClass(active)}
//                     >
//                       {color}
//                     </button>
//                   );
//                 })}
//               </div>
//             </div>
//           )}

//           {hasSizes && (
//             <div className="mt-6">
//               <div className="mb-3 flex items-center justify-between">
//                 <h3 className="text-sm font-black">Размер сонгох</h3>
//                 <span className="text-xs text-violet-300">
//                   {selectedSize || "Сонгоогүй"}
//                 </span>
//               </div>

//               <div className="flex flex-wrap gap-2">
//                 {sizes.map((size) => {
//                   const active = selectedSize === size;
//                   const available = optionAvailable({
//                     color: selectedColor,
//                     size,
//                     playerName: selectedPlayerName,
//                   });

//                   return (
//                     <button
//                       key={size}
//                       type="button"
//                       disabled={!available}
//                       onClick={() => {
//                         setSelectedSize(size);
//                         resetSelectionFeedback();
//                       }}
//                       className={optionClass(active)}
//                     >
//                       {size}
//                     </button>
//                   );
//                 })}
//               </div>
//             </div>
//           )}

//           {hasPlayerNames && (
//             <div className="mt-6">
//               <div className="mb-3 flex items-center justify-between gap-3">
//                 <h3 className="flex items-center gap-2 text-sm font-black">
//                   <UserRound size={17} className="text-violet-300" />
//                   Тоглогчийн нэр сонгох
//                 </h3>
//                 <span className="text-xs text-violet-300">
//                   {selectedPlayerName === null
//                     ? "Сонгоогүй"
//                     : selectedPlayerName || "Нэргүй"}
//                 </span>
//               </div>

//               <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-3">
//                 <div className="flex flex-wrap gap-2">
//                   {hasUnnamedVariant && (
//                     <button
//                       type="button"
//                       disabled={
//                         !optionAvailable({
//                           color: selectedColor,
//                           size: selectedSize,
//                           playerName: "",
//                         })
//                       }
//                       onClick={() => {
//                         setSelectedPlayerName("");
//                         resetSelectionFeedback();
//                       }}
//                       className={optionClass(selectedPlayerName === "")}
//                     >
//                       Нэргүй
//                     </button>
//                   )}
//                   {playerNames.map((playerName) => (
//                     <button
//                       key={playerName}
//                       type="button"
//                       disabled={
//                         !optionAvailable({
//                           color: selectedColor,
//                           size: selectedSize,
//                           playerName,
//                         })
//                       }
//                       onClick={() => {
//                         setSelectedPlayerName(playerName);
//                         resetSelectionFeedback();
//                       }}
//                       className={optionClass(selectedPlayerName === playerName)}
//                     >
//                       {playerName}
//                     </button>
//                   ))}
//                 </div>

//                 {selectedPlayerName !== null ? (
//                   <p className="mt-3 text-[11px] text-violet-300">
//                     Сонгосон нэр:{" "}
//                     <span className="font-bold text-white">
//                       {selectedPlayerName || "Нэргүй"}
//                     </span>
//                   </p>
//                 ) : (
//                   <p className="mt-3 text-[11px] text-white/40">
//                     Захиалахаасаа өмнө нэрээ сонгоно уу.
//                   </p>
//                 )}
//               </div>
//             </div>
//           )}

//           {selectionComplete && (isPreorder || currentStock > 0) && (
//             <div className="mt-6">
//               <p className="mb-3 text-xs font-bold text-white/60">Тоо ширхэг</p>

//               <div className="flex w-fit items-center rounded-xl border border-white/10 bg-[#222130]">
//                 <button
//                   type="button"
//                   onClick={() => setQuantity((q) => Math.max(1, q - 1))}
//                   className="p-3"
//                   aria-label="Хасах"
//                 >
//                   <Minus size={17} />
//                 </button>

//                 <span className="min-w-12 text-center text-sm font-bold">
//                   {isPreorder
//                     ? preorderQuantity
//                     : Math.min(quantity, currentStock)}
//                 </span>

//                 <button
//                   type="button"
//                   onClick={() =>
//                     setQuantity((q) =>
//                       Math.min(isPreorder ? 100 : currentStock, q + 1),
//                     )
//                   }
//                   className="p-3"
//                   aria-label="Нэмэх"
//                 >
//                   <Plus size={17} />
//                 </button>
//               </div>
//             </div>
//           )}

//           {!isPreorder && selectionComplete && currentStock > 0 && (
//             <div className="mt-5 grid grid-cols-2 gap-3">
//               <button
//                 type="button"
//                 onClick={addToCart}
//                 disabled={
//                   !selectionComplete ||
//                   currentStock <= 0 ||
//                   (hasVariants && !selectedVariant?._id)
//                 }
//                 className="flex min-w-0 items-center justify-center gap-2 rounded-2xl border border-violet-500/40 bg-[#252433] px-2 py-4 text-xs font-black transition hover:bg-[#302d43] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
//               >
//                 {added ? (
//                   <CheckCircle2 size={18} />
//                 ) : (
//                   <ShoppingCart size={18} />
//                 )}
//                 {added ? "Нэмэгдлээ" : "Сагсанд нэмэх"}
//               </button>
//               {selectionComplete &&
//               currentStock > 0 &&
//               (!hasVariants || selectedVariant?._id) ? (
//                 <Link
//                   href={directCheckoutHref}
//                   className="flex min-w-0 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-2 py-4 text-xs font-black transition hover:bg-violet-500 sm:text-sm"
//                 >
//                   <ShoppingCart size={18} />
//                   Шууд захиалах
//                 </Link>
//               ) : (
//                 <button
//                   type="button"
//                   disabled
//                   className="rounded-2xl bg-violet-600 px-2 py-4 text-xs font-black opacity-40 sm:text-sm"
//                 >
//                   Шууд захиалах
//                 </button>
//               )}
//             </div>
//           )}

//           {isPreorder && (
//             <div className="mt-5 space-y-4">
//               <div className="rounded-2xl border border-violet-400/20 bg-[#222130] p-4">
//                 <div className="mb-3 flex items-center gap-2 text-xs font-black text-violet-300">
//                   <Clock3 size={17} />
//                   ЗАХИАЛГААР АВАХ
//                 </div>

//                 <div className="space-y-3 text-sm">
//                   <div className="flex justify-between gap-3 text-white/60">
//                     <span>Нийт үнэ ({preorderQuantity} ш)</span>
//                     <span className="font-bold text-white">
//                       {money(preorderTotal)}
//                     </span>
//                   </div>

//                   <div className="flex justify-between gap-3 text-white/60">
//                     <span>Одоо төлөх урьдчилгаа (50%)</span>
//                     <span className="font-black text-emerald-400">
//                       {money(preorderDeposit)}
//                     </span>
//                   </div>

//                   <div className="flex justify-between gap-3 border-t border-white/10 pt-3 text-white/60">
//                     <span>Дараа төлөх үлдэгдэл</span>
//                     <span className="font-bold text-white">
//                       {money(preorderRemaining)}
//                     </span>
//                   </div>
//                 </div>

//                 <p className="mt-3 text-[11px] leading-5 text-white/40">
//                   Урьдчилгаа төлөгдсөний дараа захиалга баталгаажна. Үлдэгдэл
//                   төлбөрийг бараа ирэхэд төлнө.
//                 </p>
//               </div>

//               {selectionComplete && (!hasVariants || selectedVariant?._id) ? (
//                 <Link
//                   href={preorderHref}
//                   className="flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 py-4 text-sm font-black transition hover:bg-violet-500"
//                 >
//                   <Clock3 size={19} />
//                   50% урьдчилгаа төлж захиалах
//                 </Link>
//               ) : (
//                 <button
//                   type="button"
//                   disabled
//                   className="w-full rounded-2xl bg-violet-600 py-4 text-sm font-black opacity-40"
//                 >
//                   Эхлээд бүх сонголтоо хийнэ үү
//                 </button>
//               )}
//             </div>
//           )}

//           {cartError && (
//             <p className="mt-3 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-300">
//               {cartError}
//             </p>
//           )}

//           <div className="mt-9">
//             <h2 className="mb-3 text-base font-black">Барааны тайлбар</h2>
//             <p className="whitespace-pre-line text-sm leading-7 text-white/55">
//               {product.description || "Тайлбар оруулаагүй байна."}
//             </p>
//           </div>

//           {product.description2?.trim() && (
//             <div className="mt-7 border-t border-white/10 pt-6">
//               {/* <h2 className="mb-3 text-base font-black">Дэлгэрэнгүй 2</h2> */}
//               <p className="whitespace-pre-line text-sm leading-7 text-white/55">
//                 {product.description2}
//               </p>
//             </div>
//           )}
//         </div>
//       </div>
//       <section className="mt-10 border-t border-white/10 pt-7">
//         <h2 className="text-lg font-black">Хэрэглэгчдийн үнэлгээ</h2>
//         <p className="mt-1 text-xs text-white/45">
//           Зөвхөн хүргэгдсэн захиалгын баталгаажсан үнэлгээ
//         </p>
//         {reviews.length === 0 ? (
//           <p className="mt-5 text-sm text-white/50">
//             {/* Одоогоор сэтгэгдэл байхгүй. */}
//           </p>
//         ) : (
//           <div className="mt-5 grid gap-3 md:grid-cols-2">
//             {reviews.map((review) => (
//               <article
//                 key={review._id}
//                 className="rounded-2xl border border-white/10 bg-[#1c1b29] p-4"
//               >
//                 <div className="flex items-center justify-between gap-3">
//                   <span className="text-amber-400">
//                     {"★".repeat(review.rating)}
//                     <span className="text-white/20">
//                       {"★".repeat(5 - review.rating)}
//                     </span>
//                   </span>
//                   <span className="text-xs text-white/40">
//                     {new Date(review.createdAt).toLocaleDateString("mn-MN")}
//                   </span>
//                 </div>
//                 {review.comment && (
//                   <p className="mt-3 whitespace-pre-line break-words text-sm text-white/70">
//                     {review.comment}
//                   </p>
//                 )}
//               </article>
//             ))}
//           </div>
//         )}
//       </section>
//     </main>
//   );
// }









"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingCart,
  Star,
  Package,
  Minus,
  Plus,
  CheckCircle2,
  Clock3,
  UserRound,
} from "lucide-react";

import ProductGallery from "../../components/ProductGallery";
import { ShopProduct, money } from "../../components/ProductCard";
import { useShopCart } from "../../components/CartProvider";

type ProductVariant = {
  _id?: string;
  color: string;
  size: string;
  playerName?: string;
  stock: number;
  price: number | null;
};

type VariantProduct = Omit<ShopProduct, "variants"> & {
  description2?: string;
  hasPlayerNames?: boolean;
  playerNames?: string[];
  variants?: ProductVariant[];
};

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { addItem } = useShopCart();

  const [product, setProduct] = useState<VariantProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedPlayerName, setSelectedPlayerName] = useState<string | null>(
    null,
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [cartError, setCartError] = useState("");
  const [reviews, setReviews] = useState<
    { _id: string; rating: number; comment: string; createdAt: string }[]
  >([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetch(`/api/shop/products/${id}`, {
      cache: "no-store",
    })
      .then((response) => {
        if (!response.ok) throw new Error("Not found");
        return response.json();
      })
      .then((data: VariantProduct) => {
        if (cancelled) return;
        setProduct(data);
        setSelectedColor("");
        setSelectedSize("");
        setSelectedPlayerName(null);
        setQuantity(1);
        setAdded(false);
        setCartError("");
      })
      .catch(() => {
        if (!cancelled) setProduct(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/shop/reviews?productId=${encodeURIComponent(id)}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : { reviews: [] }))
      .then((data) => {
        if (!cancelled) setReviews(data.reviews || []);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl p-5">
        <div className="aspect-square max-w-lg animate-pulse rounded-3xl bg-white/5" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <Package size={48} className="mx-auto mb-4 text-white/30" />
        <h1 className="text-xl font-black">Бараа олдсонгүй</h1>
        <Link href="/shop" className="mt-5 inline-block text-violet-300">
          Дэлгүүр рүү буцах
        </Link>
      </div>
    );
  }

  const productIsPreorder = product.availability === "preorder";
  const hasColors = product.hasColors === true;
  const hasSizes = product.hasSizes === true;
  const hasPlayerNames = product.hasPlayerNames === true;
  const hasVariants = hasColors || hasSizes || hasPlayerNames;

  const colors = hasColors ? product.colors || [] : [];
  const sizes = hasSizes ? product.sizes || [] : [];
  const playerNames = hasPlayerNames ? product.playerNames || [] : [];
  const variants = product.variants || [];
  const hasUnnamedVariant =
    hasPlayerNames && variants.some((v) => (v.playerName || "") === "");

  const variantSelectionComplete =
    (!hasColors || Boolean(selectedColor)) &&
    (!hasSizes || Boolean(selectedSize)) &&
    (!hasPlayerNames ||
      (selectedPlayerName !== null &&
        (selectedPlayerName === ""
          ? hasUnnamedVariant
          : playerNames.includes(selectedPlayerName))));

  const selectionComplete = variantSelectionComplete;

  const selectedVariant =
    hasVariants && selectionComplete
      ? variants.find(
          (variant) =>
            variant.color === (hasColors ? selectedColor : "") &&
            variant.size === (hasSizes ? selectedSize : "") &&
            (variant.playerName || "") ===
              (hasPlayerNames ? selectedPlayerName : ""),
        )
      : null;

  const currentStock = hasVariants
    ? selectionComplete
      ? (selectedVariant?.stock ?? 0)
      : 0
    : product.stock;

  const isPreorder = productIsPreorder || (selectionComplete && currentStock === 0 && (!hasVariants || Boolean(selectedVariant?._id)));

  const optionAvailable = (selection: {
    color?: string;
    size?: string;
    playerName?: string | null;
  }) =>
    variants.some(
      (variant) =>
        (!hasColors || !selection.color || variant.color === selection.color) &&
        (!hasSizes || !selection.size || variant.size === selection.size) &&
        (!hasPlayerNames ||
          !selection.playerName ||
          (variant.playerName || "") === selection.playerName),
    );

  const basePrice =
    hasVariants && selectedVariant?.price != null
      ? selectedVariant.price
      : product.price;

  const hasDiscount =
    typeof product.salePrice === "number" &&
    product.salePrice >= 0 &&
    product.salePrice < product.price &&
    (!hasVariants || selectedVariant?.price == null);

  const currentPrice = hasDiscount ? product.salePrice! : basePrice;

  const discountPercent =
    hasDiscount && basePrice > 0
      ? Math.round(((basePrice - currentPrice) / basePrice) * 100)
      : 0;

  const preorderQuantity = Math.max(1, Math.min(quantity, 100));
  const preorderTotal = currentPrice * preorderQuantity;
  const preorderDeposit = Math.ceil(preorderTotal / 5);
  const preorderRemaining = preorderTotal - preorderDeposit;

  const directCheckoutHref = `/shop/checkout?${new URLSearchParams({
    productId: product._id,
    ...(selectedVariant?._id ? { variantId: selectedVariant._id } : {}),
    ...(hasPlayerNames ? { playerName: selectedPlayerName ?? "" } : {}),
    quantity: String(Math.max(1, Math.min(quantity, currentStock, 100))),
  }).toString()}`;

  const preorderHref = `/shop/preorder?${new URLSearchParams({
    productId: product._id,
    ...(selectedVariant?._id ? { variantId: selectedVariant._id } : {}),
    ...(hasPlayerNames ? { playerName: selectedPlayerName ?? "" } : {}),
    quantity: String(preorderQuantity),
  }).toString()}`;

  const rating = product.ratingCount
    ? product.ratingSum / product.ratingCount
    : 0;

  function resetSelectionFeedback() {
    setQuantity(1);
    setAdded(false);
    setCartError("");
  }

  function addToCart() {
    if (!product || isPreorder) return;

    if (!selectionComplete) {
      setCartError("Өнгө, размер, тоглогчийн нэрийн сонголтоо бүрэн хийнэ үү");
      return;
    }

    if (currentStock <= 0) {
      setCartError("Сонгосон бараа дууссан байна");
      return;
    }

    if (hasVariants && !selectedVariant?._id) {
      setCartError("Барааны хувилбар олдсонгүй");
      return;
    }

    // CartProvider-ийн item type-д playerName талбар
    // нэмсний дараа энэ утга сагсанд хадгалагдана.
    const cartItem = {
      _id: product._id,
      name: product.name,
      price: currentPrice,
      stock: currentStock,
      image: product.images?.[0] || "",
      variantId: selectedVariant?._id,
      color: hasColors ? selectedColor : undefined,
      size: hasSizes ? selectedSize : undefined,
      playerName: hasPlayerNames ? (selectedPlayerName ?? "") : undefined,
    };

    addItem(cartItem, Math.min(quantity, currentStock));

    setCartError("");
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  const optionClass = (active: boolean) =>
    `rounded-xl border px-4 py-3 text-xs font-bold transition ${
      active
        ? "border-violet-400 bg-violet-500/20 text-violet-200"
        : "border-white/10 bg-[#222130] text-white/60 hover:border-white/25"
    } disabled:cursor-not-allowed disabled:opacity-30`;

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-6">
      <Link
        href="/shop"
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-white/50"
      >
        <ArrowLeft size={17} />
        Бараанууд
      </Link>

      <div className="grid gap-7 md:grid-cols-2">
        <ProductGallery
          images={product.images || []}
          realImages={product.realImages || []}
          name={product.name}
        />

        <div>
          <p className="mb-3 text-xs font-bold text-violet-300">
            {typeof product.categoryId === "object"
              ? product.categoryId?.name || "Бүтээгдэхүүн"
              : "Бүтээгдэхүүн"}
          </p>

          <h1 className="text-2xl font-black leading-tight sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="rounded-lg border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-[10px] font-black text-violet-200">
              {product.quality === "original"
                ? "100% ORIGINAL"
                : product.quality === "master_copy"
                  ? "MASTER COPY"
                  : "БУСАД"}
            </span>

            <span className="flex items-center gap-1 text-xs">
              <Star size={15} className="fill-amber-400 text-amber-400" />
              {rating ? rating.toFixed(1) : "Үнэлгээгүй"}
              <span className="text-white/35">
                ({product.ratingCount || 0})
              </span>
            </span>
          </div>

          <div className="mt-7 border-y border-white/10 py-6">
            <div className="flex flex-wrap items-center gap-3">
              <p
                className={`text-3xl font-black ${
                  hasDiscount ? "text-white" : "text-white"
                }`}
              >
                {money(currentPrice)}
              </p>

              {hasDiscount && (
                <>
                  <span className="text-sm text-white/40 line-through">
                    {money(basePrice)}
                  </span>
                  <span className="rounded-lg bg-red-500/15 px-2.5 py-1 text-xs font-black text-red-400">
                    -{discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p
              className={`mt-2 text-xs font-semibold ${
                isPreorder
                  ? "text-violet-300"
                  : !selectionComplete
                    ? "text-white/40"
                    : currentStock > 0
                      ? "text-emerald-400"
                      : "text-red-400"
              }`}
            >
              {isPreorder
                ? "Захиалгаар авах · 20% урьдчилгаа"
                : !selectionComplete
                  ? "Өнгө, размер, тоглогчийн нэрээ сонгоно уу"
                  : currentStock > 0
                    ? `Бэлэн байгаа: ${currentStock} ширхэг`
                    : "Бараа дууссан"}
            </p>
          </div>

          {hasColors && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-black">Өнгө сонгох</h3>
                <span className="text-xs text-violet-300">
                  {selectedColor || "Сонгоогүй"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {colors.map((color) => {
                  const active = selectedColor === color;
                  const available = optionAvailable({
                    color,
                    size: selectedSize,
                    playerName: selectedPlayerName,
                  });

                  return (
                    <button
                      key={color}
                      type="button"
                      disabled={!available}
                      onClick={() => {
                        setSelectedColor(color);
                        resetSelectionFeedback();
                      }}
                      className={optionClass(active)}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {hasSizes && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-black">Размер сонгох</h3>
                <span className="text-xs text-violet-300">
                  {selectedSize || "Сонгоогүй"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const active = selectedSize === size;
                  const available = optionAvailable({
                    color: selectedColor,
                    size,
                    playerName: selectedPlayerName,
                  });

                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!available}
                      onClick={() => {
                        setSelectedSize(size);
                        resetSelectionFeedback();
                      }}
                      className={optionClass(active)}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {hasPlayerNames && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-sm font-black">
                  <UserRound size={17} className="text-violet-300" />
                  Тоглогчийн нэр сонгох
                </h3>
                <span className="text-xs text-violet-300">
                  {selectedPlayerName === null
                    ? "Сонгоогүй"
                    : selectedPlayerName || "Нэргүй"}
                </span>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-3">
                <div className="flex flex-wrap gap-2">
                  {hasUnnamedVariant && (
                    <button
                      type="button"
                      disabled={
                        !optionAvailable({
                          color: selectedColor,
                          size: selectedSize,
                          playerName: "",
                        })
                      }
                      onClick={() => {
                        setSelectedPlayerName("");
                        resetSelectionFeedback();
                      }}
                      className={optionClass(selectedPlayerName === "")}
                    >
                      Нэргүй
                    </button>
                  )}
                  {playerNames.map((playerName) => (
                    <button
                      key={playerName}
                      type="button"
                      disabled={
                        !optionAvailable({
                          color: selectedColor,
                          size: selectedSize,
                          playerName,
                        })
                      }
                      onClick={() => {
                        setSelectedPlayerName(playerName);
                        resetSelectionFeedback();
                      }}
                      className={optionClass(selectedPlayerName === playerName)}
                    >
                      {playerName}
                    </button>
                  ))}
                </div>

                {selectedPlayerName !== null ? (
                  <p className="mt-3 text-[11px] text-violet-300">
                    Сонгосон нэр:{" "}
                    <span className="font-bold text-white">
                      {selectedPlayerName || "Нэргүй"}
                    </span>
                  </p>
                ) : (
                  <p className="mt-3 text-[11px] text-white/40">
                    Захиалахаасаа өмнө нэрээ сонгоно уу.
                  </p>
                )}
              </div>
            </div>
          )}

          {selectionComplete && (isPreorder || currentStock > 0) && (
            <div className="mt-6">
              <p className="mb-3 text-xs font-bold text-white/60">Тоо ширхэг</p>

              <div className="flex w-fit items-center rounded-xl border border-white/10 bg-[#222130]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3"
                  aria-label="Хасах"
                >
                  <Minus size={17} />
                </button>

                <span className="min-w-12 text-center text-sm font-bold">
                  {isPreorder
                    ? preorderQuantity
                    : Math.min(quantity, currentStock)}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(isPreorder ? 100 : currentStock, q + 1),
                    )
                  }
                  className="p-3"
                  aria-label="Нэмэх"
                >
                  <Plus size={17} />
                </button>
              </div>
            </div>
          )}

          {!isPreorder && selectionComplete && currentStock > 0 && (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={addToCart}
                disabled={
                  !selectionComplete ||
                  currentStock <= 0 ||
                  (hasVariants && !selectedVariant?._id)
                }
                className="flex min-w-0 items-center justify-center gap-2 rounded-2xl border border-violet-500/40 bg-[#252433] px-2 py-4 text-xs font-black transition hover:bg-[#302d43] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
              >
                {added ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <ShoppingCart size={18} />
                )}
                {added ? "Нэмэгдлээ" : "Сагсанд нэмэх"}
              </button>
              {selectionComplete &&
              currentStock > 0 &&
              (!hasVariants || selectedVariant?._id) ? (
                <Link
                  href={directCheckoutHref}
                  className="flex min-w-0 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-2 py-4 text-xs font-black transition hover:bg-violet-500 sm:text-sm"
                >
                  <ShoppingCart size={18} />
                  Шууд захиалах
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="rounded-2xl bg-violet-600 px-2 py-4 text-xs font-black opacity-40 sm:text-sm"
                >
                  Шууд захиалах
                </button>
              )}
            </div>
          )}

          {isPreorder && (
            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-violet-400/20 bg-[#222130] p-4">
                <div className="mb-3 flex items-center gap-2 text-xs font-black text-violet-300">
                  <Clock3 size={17} />
                  ЗАХИАЛГААР АВАХ
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-3 text-white/60">
                    <span>Нийт үнэ ({preorderQuantity} ш)</span>
                    <span className="font-bold text-white">
                      {money(preorderTotal)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-white/60">
                    <span>Одоо төлөх урьдчилгаа (20%)</span>
                    <span className="font-black text-emerald-400">
                      {money(preorderDeposit)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 border-t border-white/10 pt-3 text-white/60">
                    <span>Дараа төлөх үлдэгдэл</span>
                    <span className="font-bold text-white">
                      {money(preorderRemaining)}
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-[11px] leading-5 text-white/40">
                  Урьдчилгаа төлөгдсөний дараа захиалга баталгаажна. Үлдэгдэл
                  төлбөрийг бараа ирэхэд төлнө.
                </p>
              </div>

              {selectionComplete && (!hasVariants || selectedVariant?._id) ? (
                <Link
                  href={preorderHref}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 py-4 text-sm font-black transition hover:bg-violet-500"
                >
                  <Clock3 size={19} />
                  20% урьдчилгаа төлж захиалах
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full rounded-2xl bg-violet-600 py-4 text-sm font-black opacity-40"
                >
                  Эхлээд бүх сонголтоо хийнэ үү
                </button>
              )}
            </div>
          )}

          {cartError && (
            <p className="mt-3 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-300">
              {cartError}
            </p>
          )}

          <div className="mt-9">
            <h2 className="mb-3 text-base font-black">Барааны тайлбар</h2>
            <p className="whitespace-pre-line text-sm leading-7 text-white/55">
              {product.description || "Тайлбар оруулаагүй байна."}
            </p>
          </div>

          {product.description2?.trim() && (
            <div className="mt-7 border-t border-white/10 pt-6">
              {/* <h2 className="mb-3 text-base font-black">Дэлгэрэнгүй 2</h2> */}
              <p className="whitespace-pre-line text-sm leading-7 text-white/55">
                {product.description2}
              </p>
            </div>
          )}
        </div>
      </div>
      <section className="mt-10 border-t border-white/10 pt-7">
        <h2 className="text-lg font-black">Хэрэглэгчдийн үнэлгээ</h2>
        <p className="mt-1 text-xs text-white/45">
          Зөвхөн хүргэгдсэн захиалгын баталгаажсан үнэлгээ
        </p>
        {reviews.length === 0 ? (
          <p className="mt-5 text-sm text-white/50">
            {/* Одоогоор сэтгэгдэл байхгүй. */}
          </p>
        ) : (
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {reviews.map((review) => (
              <article
                key={review._id}
                className="rounded-2xl border border-white/10 bg-[#1c1b29] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-amber-400">
                    {"★".repeat(review.rating)}
                    <span className="text-white/20">
                      {"★".repeat(5 - review.rating)}
                    </span>
                  </span>
                  <span className="text-xs text-white/40">
                    {new Date(review.createdAt).toLocaleDateString("mn-MN")}
                  </span>
                </div>
                {review.comment && (
                  <p className="mt-3 whitespace-pre-line break-words text-sm text-white/70">
                    {review.comment}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
