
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
} from "lucide-react";
import ProductGallery from "../../components/ProductGallery";
import { ShopProduct, money } from "../../components/ProductCard";
import { useShopCart } from "../../components/CartProvider";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { addItem } = useShopCart();

  const [product, setProduct] = useState<ShopProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/shop/products/${id}`, { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then((data) => {
        if (!cancelled) setProduct(data);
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

  const rating = product.ratingCount
    ? product.ratingSum / product.ratingCount
    : 0;


const addToCart = () => {
  addItem(
    {
      _id: product._id,
      name: product.name,
      price: product.price,
      stock: product.stock,
      image: product.images?.[0] || "",
    },
    quantity
  );

  setAdded(true);
  setTimeout(() => setAdded(false), 2000);
};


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
            {product.categoryId?.name || "Бүтээгдэхүүн"}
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
            <p className="text-3xl font-black">{money(product.price)}</p>

            <p className={`mt-2 text-xs font-semibold ${
              product.stock > 0 ? "text-emerald-400" : "text-red-400"
            }`}>
              {product.stock > 0
                ? `Бэлэн байгаа: ${product.stock} ширхэг`
                : "Бараа дууссан"}
            </p>
          </div>

          {product.stock > 0 && (
            <div className="mt-6">
              <p className="mb-3 text-xs font-bold text-white/60">
                Тоо ширхэг
              </p>

              <div className="flex w-fit items-center rounded-xl border border-white/10 bg-[#222130]">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3"
                  aria-label="Хасах"
                >
                  <Minus size={17} />
                </button>

                <span className="min-w-12 text-center text-sm font-bold">
                  {quantity}
                </span>

                <button
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock, q + 1))
                  }
                  className="p-3"
                  aria-label="Нэмэх"
                >
                  <Plus size={17} />
                </button>
              </div>

              <button
                onClick={addToCart}
                className="mt-5 flex w-full items-center justify-center gap-3 rounded-2xl bg-violet-600 py-4 text-sm font-black transition hover:bg-violet-500"
              >
                {added ? (
                  <>
                    <CheckCircle2 size={19} />
                    Сагсанд нэмэгдлээ
                  </>
                ) : (
                  <>
                    <ShoppingCart size={19} />
                    Сагсанд нэмэх · {money(product.price * quantity)}
                  </>
                )}
              </button>
            </div>
          )}

          <div className="mt-9">
            <h2 className="mb-3 text-base font-black">Барааны тайлбар</h2>
            <p className="whitespace-pre-line text-sm leading-7 text-white/55">
              {product.description || "Тайлбар оруулаагүй байна."}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
