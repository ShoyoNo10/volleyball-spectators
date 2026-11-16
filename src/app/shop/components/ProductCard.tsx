
// "use client";

// import Link from "next/link";
// import Image from "next/image";
// import { ShoppingCart, Star, Check, Package } from "lucide-react";
// import { useShopCart } from "./CartProvider";

// export type ShopProduct = {
//   _id: string;
//   name: string;
//   description: string;
//   price: number;
//   stock: number;
//   quality: "original" | "master_copy" | "other";
//   images: string[];
//   realImages: string[];
//   ratingSum: number;
//   ratingCount: number;
//   categoryId?: {
//     _id: string;
//     name: string;
//     slug: string;
//   };
// };

// export const money = (n: number) =>
//   new Intl.NumberFormat("mn-MN").format(n) + "₮";

// export default function ProductCard({
//   product,
// }: {
//   product: ShopProduct;
// }) {
//   const { addItem } = useShopCart();

//   const rating = product.ratingCount
//     ? product.ratingSum / product.ratingCount
//     : 0;

//   const soldOut = product.stock <= 0;

//   const qualityLabel =
//     product.quality === "original"
//       ? "100% ORIGINAL"
//       : product.quality === "master_copy"
//         ? "MASTER COPY"
//         : "БУСАД";

//   return (
//     <div className="group overflow-hidden rounded-2xl border border-white/[0.07] bg-[#1c1b29] transition hover:border-white/20">
//       <Link
//         href={`/shop/product/${product._id}`}
//         className="relative block aspect-square overflow-hidden bg-[#252433]"
//       >
//         {product.images?.[0] ? (
//           <Image
//             src={product.images[0]}
//             alt={product.name}
//             fill
//             unoptimized
//             sizes="(max-width: 640px) 50vw, 240px"
//             className="object-contain p-3 transition duration-500 group-hover:scale-105"
//           />
//         ) : (
//           <div className="flex h-full items-center justify-center text-white/20">
//             <Package size={48} />
//           </div>
//         )}

//         <span className="absolute left-2 top-2 rounded-md border border-white/15 bg-black/70 px-2 py-1 text-[8px] font-black tracking-wide text-white backdrop-blur">
//           {qualityLabel}
//         </span>

//         {soldOut && (
//           <div className="absolute inset-0 flex items-center justify-center bg-black/65">
//             <span className="rounded-lg bg-white px-4 py-2 text-xs font-black text-black">
//               ДУУССАН
//             </span>
//           </div>
//         )}
//       </Link>

//       <div className="p-3">
//         <p className="mb-1 truncate text-[10px] font-semibold text-violet-300/70">
//           {product.categoryId?.name || "Бараа"}
//         </p>

//         <Link href={`/shop/product/${product._id}`}>
//           <h3 className="line-clamp-2 min-h-10 text-[13px] font-bold leading-5 text-white">
//             {product.name}
//           </h3>
//         </Link>

//         <div className="mt-2 flex items-center gap-1">
//           <Star size={12} className="fill-amber-400 text-amber-400" />
//           <span className="text-[11px] font-bold">
//             {rating ? rating.toFixed(1) : "Шинэ"}
//           </span>
//           <span className="text-[10px] text-white/35">
//             ({product.ratingCount || 0})
//           </span>
//         </div>

//         <div className="mt-3 flex items-end justify-between gap-1">
//           <p className="text-[15px] font-black tracking-tight text-white">
//             {money(product.price)}
//           </p>

//           <button
//             type="button"
//             disabled={soldOut}
//             onClick={() =>
//               addItem({
//                 _id: product._id,
//                 name: product.name,
//                 price: product.price,
//                 stock: product.stock,
//                 image: product.images?.[0] || "",
//               })
//             }
//             className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/30"
//             aria-label="Сагсанд нэмэх"
//           >
//             {soldOut ? <Check size={17} /> : <ShoppingCart size={17} />}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }






"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ShoppingCart,
  ArrowRight,
  Package,
  Flame,
  Star,
} from "lucide-react";
import { useShopCart } from "./CartProvider";

export type ShopProduct = {
  _id: string;
  name: string;
  description: string;
  price: number;
  salePrice?: number | null;
  stock: number;
  quality: "original" | "master_copy" | "other";
  images: string[];
  realImages: string[];
  ratingSum: number;
  ratingCount: number;
  featured?: boolean;
  availability?: "in_stock" | "preorder";
  hasColors?: boolean;
  hasSizes?: boolean;
  colors?: string[];
  sizes?: string[];
  variants?: {
    _id?: string;
    color: string;
    size: string;
    stock: number;
    price: number | null;
  }[];
  brandId?: {
    _id: string;
    name: string;
    slug: string;
    image?: string;
  } | null;
  categoryId?: {
    _id: string;
    name: string;
    slug: string;
  };
};

export const money = (n: number) =>
  new Intl.NumberFormat("mn-MN").format(n) + "₮";

export default function ProductCard({
  product,
}: {
  product: ShopProduct;
}) {
  const { addItem } = useShopCart();

  const hasVariants =
    product.hasColors === true ||
    product.hasSizes === true;

  const preorder = product.availability === "preorder";

  const soldOut =
    !preorder && product.stock <= 0;

  const hasDiscount =
    typeof product.salePrice === "number" &&
    product.salePrice >= 0 &&
    product.salePrice < product.price;

  const currentPrice = hasDiscount
    ? product.salePrice!
    : product.price;

  const discountPercent = hasDiscount && product.price > 0
    ? Math.round(
        ((product.price - currentPrice) / product.price) * 100
      )
    : 0;

  const rating = product.ratingCount
    ? product.ratingSum / product.ratingCount
    : 0;

  const qualityLabel =
    product.quality === "original"
      ? "100% ORIGINAL"
      : product.quality === "master_copy"
        ? "MASTER COPY"
        : "БУСАД";

  const mustSelectOptions =
    hasVariants || preorder;

  function handleAdd() {
    if (soldOut || mustSelectOptions) return;

    addItem({
      _id: product._id,
      name: product.name,
      price: currentPrice,
      stock: product.stock,
      image: product.images?.[0] || "",
    });
  }

  return (
    <div className="group overflow-hidden rounded-2xl border border-white/[0.07] bg-[#1c1b29] transition hover:border-white/20">
      {/* IMAGE */}
      <Link
        href={`/shop/product/${product._id}`}
        className="relative block aspect-square overflow-hidden bg-[#252433]"
      >
        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, 240px"
            className="object-contain p-3 transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-white/20">
            <Package size={48} />
          </div>
        )}

        {/* QUALITY */}
        <span className="absolute right-2 top-2 rounded-md border border-white/15 bg-black/70 px-2 py-1 text-[8px] font-black tracking-wide text-white backdrop-blur">
          {qualityLabel}
        </span>

        {/* BADGES */}
        <div className="absolute left-2 top-2 flex flex-col items-start gap-1.5">
          {hasDiscount && (
            <span className="rounded-md bg-red-500 px-2 py-1 text-[10px] font-black text-white">
              -{discountPercent}%
            </span>
          )}

          {product.featured && (
            <span className="flex items-center gap-1 rounded-md bg-black/80 px-2 py-1 text-[9px] font-black text-white">
              <Flame size={11} />
              Эрэлттэй
            </span>
          )}

          {preorder && (
            <span className="rounded-md bg-violet-600 px-2 py-1 text-[9px] font-black text-white">
              Захиалгаар
            </span>
          )}
        </div>

        {/* SOLD OUT */}
        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <span className="rounded-lg border border-white/20 bg-black/80 px-4 py-2 text-xs font-black text-white">
              ДУУССАН
            </span>
          </div>
        )}
      </Link>

      {/* CONTENT */}
      <div className="p-3">
        <p className="mb-1 truncate text-[10px] font-semibold text-violet-300/70">
          {product.brandId?.name ||
            product.categoryId?.name ||
            "Бараа"}
        </p>

        <Link href={`/shop/product/${product._id}`}>
          <h3 className="line-clamp-2 min-h-10 text-[13px] font-bold leading-5 text-white">
            {product.name}
          </h3>
        </Link>

        {/* RATING */}
        <div className="mt-2 flex items-center gap-1">
          <Star
            size={12}
            className="fill-amber-400 text-amber-400"
          />
          <span className="text-[11px] font-bold">
            {rating ? rating.toFixed(1) : "Шинэ"}
          </span>
          <span className="text-[10px] text-white/35">
            ({product.ratingCount || 0})
          </span>
        </div>

        {/* PRICE */}
        <div className="mt-3 flex items-end justify-between gap-1">
          <div className="min-w-0">
            <p
              className={`text-[15px] font-black tracking-tight ${
                hasDiscount
                  ? "text-red-400"
                  : "text-white"
              }`}
            >
              {money(currentPrice)}
            </p>

            {hasDiscount && (
              <p className="mt-0.5 text-[11px] font-medium text-white/35 line-through">
                {money(product.price)}
              </p>
            )}
          </div>

          {mustSelectOptions ? (
            <Link
              href={`/shop/product/${product._id}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white transition hover:bg-violet-500"
              aria-label={
                preorder
                  ? "Захиалга өгөх"
                  : "Сонголт хийх"
              }
            >
              <ArrowRight size={17} />
            </Link>
          ) : (
            <button
              type="button"
              disabled={soldOut}
              onClick={handleAdd}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/30"
              aria-label="Сагсанд нэмэх"
            >
              <ShoppingCart size={17} />
            </button>
          )}
        </div>

        {preorder && (
          <Link
            href={`/shop/product/${product._id}`}
            className="mt-3 block rounded-lg border border-violet-500/20 bg-violet-500/10 py-2 text-center text-[11px] font-bold text-violet-200"
          >
            Захиалга өгөх
          </Link>
        )}
      </div>
    </div>
  );
}
