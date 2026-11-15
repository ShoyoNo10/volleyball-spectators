
"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Star, Check, Package } from "lucide-react";
import { useShopCart } from "./CartProvider";

export type ShopProduct = {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  quality: "original" | "master_copy" | "other";
  images: string[];
  realImages: string[];
  ratingSum: number;
  ratingCount: number;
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

  const rating = product.ratingCount
    ? product.ratingSum / product.ratingCount
    : 0;

  const soldOut = product.stock <= 0;

  const qualityLabel =
    product.quality === "original"
      ? "100% ORIGINAL"
      : product.quality === "master_copy"
        ? "MASTER COPY"
        : "БУСАД";

  return (
    <div className="group overflow-hidden rounded-2xl border border-white/[0.07] bg-[#1c1b29] transition hover:border-white/20">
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

        <span className="absolute left-2 top-2 rounded-md border border-white/15 bg-black/70 px-2 py-1 text-[8px] font-black tracking-wide text-white backdrop-blur">
          {qualityLabel}
        </span>

        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/65">
            <span className="rounded-lg bg-white px-4 py-2 text-xs font-black text-black">
              ДУУССАН
            </span>
          </div>
        )}
      </Link>

      <div className="p-3">
        <p className="mb-1 truncate text-[10px] font-semibold text-violet-300/70">
          {product.categoryId?.name || "Бараа"}
        </p>

        <Link href={`/shop/product/${product._id}`}>
          <h3 className="line-clamp-2 min-h-10 text-[13px] font-bold leading-5 text-white">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2 flex items-center gap-1">
          <Star size={12} className="fill-amber-400 text-amber-400" />
          <span className="text-[11px] font-bold">
            {rating ? rating.toFixed(1) : "Шинэ"}
          </span>
          <span className="text-[10px] text-white/35">
            ({product.ratingCount || 0})
          </span>
        </div>

        <div className="mt-3 flex items-end justify-between gap-1">
          <p className="text-[15px] font-black tracking-tight text-white">
            {money(product.price)}
          </p>

          <button
            type="button"
            disabled={soldOut}
            onClick={() =>
              addItem({
                _id: product._id,
                name: product.name,
                price: product.price,
                stock: product.stock,
                image: product.images?.[0] || "",
              })
            }
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/30"
            aria-label="Сагсанд нэмэх"
          >
            {soldOut ? <Check size={17} /> : <ShoppingCart size={17} />}
          </button>
        </div>
      </div>
    </div>
  );
}
