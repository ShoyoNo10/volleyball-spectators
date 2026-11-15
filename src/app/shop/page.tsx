
// "use client";

// import Link from "next/link";
// import {
//   ShoppingBag,
//   ArrowLeft,
//   Sparkles,
//   ArrowUpRight,
// } from "lucide-react";

// export default function ShopPage() {
//   return (
//     <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] px-5 pb-28 text-white">

//       {/* BACKGROUND GLOW */}
//       <div className="pointer-events-none absolute inset-0 overflow-hidden">
//         <div className="absolute -left-32 top-1/4 h-80 w-80 rounded-full bg-[#ff3b85]/10 blur-[110px]" />
//         <div className="absolute -right-32 bottom-1/4 h-80 w-80 rounded-full bg-purple-600/10 blur-[110px]" />

//         <div
//           className="absolute inset-0 opacity-[0.035]"
//           style={{
//             backgroundImage:
//               "radial-gradient(white 1px, transparent 1px)",
//             backgroundSize: "25px 25px",
//           }}
//         />
//       </div>

//       {/* MAIN CONTENT */}
//       <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center text-center">

//         {/* TOP LABEL */}
//         <div className="mb-8 flex items-center gap-2 rounded-full border border-[#ff3b85]/25 bg-[#ff3b85]/10 px-4 py-2">
//           <span className="relative flex h-2 w-2">
//             <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff3b85] opacity-60" />
//             <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ff3b85]" />
//           </span>
//           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#ff78a9]">
//             Something exciting is coming
//           </span>
//         </div>

//         {/* SHOP ICON */}
//         <div className="relative mb-9">
//           <div className="absolute -inset-8 rounded-full bg-[#ff3b85]/15 blur-3xl" />

//           <div className="relative flex h-32 w-32 items-center justify-center rounded-[35px] border border-white/10 bg-gradient-to-br from-[#24202a] via-[#141017] to-[#080808] shadow-[0_20px_70px_rgba(255,59,133,0.15)] sm:h-40 sm:w-40">
//             <ShoppingBag
//               size={65}
//               strokeWidth={1.3}
//               className="text-white sm:h-20 sm:w-20"
//             />

//             <div className="absolute -right-3 -top-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#ff3b85]/30 bg-[#24101b] shadow-lg">
//               <Sparkles size={21} className="text-[#ff3b85]" />
//             </div>
//           </div>
//         </div>

//         {/* TITLE */}
//         <div className="mb-4">
//           <p className="mb-3 text-xs font-black uppercase tracking-[0.35em] text-[#ff3b85]">
//             VOLLEYLIVE SHOP
//           </p>

//           <h1 className="text-5xl font-black leading-none tracking-[-0.06em] sm:text-7xl">
//             COMING
//             <span className="block bg-gradient-to-r from-[#ff3b85] via-[#ff83b2] to-[#b15cff] bg-clip-text text-transparent">
//               SOON.
//             </span>
//           </h1>
//         </div>

//         {/* DESCRIPTION */}
//         <p className="mt-3 max-w-sm text-sm leading-7 text-white/50 sm:text-base">
//        Онцгой бүтээгдэхүүнүүд таныг хүлээж байна.
//           <br />
//           <span className="font-semibold text-white/80">
         
//           </span>
//         </p>

//         {/* DECORATIVE LINE */}
//         <div className="my-9 flex w-full max-w-[260px] items-center gap-4">
//           <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/20" />
//           <Sparkles size={15} className="text-[#ff3b85]" />
//           <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/20" />
//         </div>

//         {/* BACK BUTTON */}
//         <Link
//           href="/news"
//           className="
//             group flex items-center justify-center gap-3
//             rounded-2xl
//             border border-white/15
//             bg-white/[0.07]
//             px-7 py-3.5
//             text-sm font-bold text-white
//             backdrop-blur-xl
//             transition-all duration-300
//             hover:border-[#ff3b85]/50
//             hover:bg-[#ff3b85]/10
//           "
//         >
//           <ArrowLeft
//             size={18}
//             className="transition-transform group-hover:-translate-x-1"
//           />
//           Нүүр хуудас руу буцах
//           <ArrowUpRight size={15} className="text-white/40" />
//         </Link>

//         {/* FOOTER TEXT */}
//         <div className="mt-12 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-white/25">
//           <ShoppingBag size={12} />
//           VOLLEYLIVE © 2026
//         </div>
//       </div>
//     </main>
//   );
// }







"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  ChevronRight,
  SlidersHorizontal,
  X,
} from "lucide-react";
import ProductCard, { ShopProduct } from "./components/ProductCard";

type Category = {
  _id: string;
  name: string;
  slug: string;
};

export default function ShopPage() {
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const [category, setCategory] = useState(
  searchParams.get("category") || ""
);

  useEffect(() => {
    fetch("/api/shop/categories", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(console.error);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const params = new URLSearchParams();

        if (search.trim()) params.set("search", search.trim());
        if (category) params.set("category", category);

        const res = await fetch(`/api/shop/products?${params}`, {
          cache: "no-store",
        });

        if (!res.ok) throw new Error("Fetch failed");

        const data = await res.json();

        if (!cancelled) {
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) setProducts([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, category]);

  const sorted = [...products].sort((a, b) => {
    if (sort === "low") return a.price - b.price;
    if (sort === "high") return b.price - a.price;
    if (sort === "rating") {
      const ra = a.ratingCount ? a.ratingSum / a.ratingCount : 0;
      const rb = b.ratingCount ? b.ratingSum / b.ratingCount : 0;
      return rb - ra;
    }
    return 0;
  });

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-7">
      <div className="mb-7 flex items-center justify-between">
        <div>
          <p className="mb-1 text-[10px] font-black uppercase tracking-[0.3em] text-violet-400">
            VOLLEYLIVE
          </p>
          <h1 className="text-3xl font-black tracking-tight">
            SHOP<span className="text-violet-400">.</span>
          </h1>
        </div>

        <Link
          href="/shop/cart"
          className="rounded-2xl border border-white/10 bg-[#222130] p-3"
        >
          <ShoppingBag size={23} />
        </Link>
      </div>

      <div className="relative mb-7 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#302b49] via-[#211e32] to-[#171622] px-6 py-8">
        <div className="relative z-10">
          <span className="rounded-full bg-white/10 px-3 py-1 text-[9px] font-black tracking-widest text-violet-200">
            OFFICIAL SHOP
          </span>

          <h2 className="mt-4 text-2xl font-black leading-tight sm:text-3xl">
            Чиний сонголт.
            <br />
            <span className="text-violet-300">Чиний стиль.</span>
          </h2>

          <p className="mt-3 max-w-xs text-xs leading-6 text-white/50">
            Онцгой бүтээгдэхүүнүүдийг нэг дороос.
          </p>

          <a
            href="#products"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-black text-black"
          >
            Бараа үзэх <ChevronRight size={15} />
          </a>
        </div>

        <ShoppingBag
          size={180}
          strokeWidth={0.7}
          className="absolute -bottom-8 -right-8 rotate-[-15deg] text-violet-300/10"
        />
      </div>

      <div className="relative mb-5">
        <Search
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Бараа хайх..."
          className="w-full rounded-2xl border border-white/10 bg-[#222130] py-4 pl-12 pr-12 text-sm text-white outline-none placeholder:text-white/30 focus:border-violet-500/60"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="mb-7 flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setCategory("")}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${
            !category ? "bg-white text-black" : "bg-white/10 text-white/60"
          }`}
        >
          Бүгд
        </button>

        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => setCategory(cat._id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${
              category === cat._id
                ? "bg-white text-black"
                : "bg-white/10 text-white/60"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <section id="products">
        <div className="mb-5 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black">Бүтээгдэхүүнүүд</h2>
            <p className="mt-1 text-[11px] text-white/40">
              {loading ? "Уншиж байна..." : `${sorted.length} бараа`}
            </p>
          </div>

          <div className="relative">
            <SlidersHorizontal
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/50"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="appearance-none rounded-xl border border-white/10 bg-[#222130] py-2.5 pl-9 pr-3 text-[11px] font-semibold outline-none"
            >
              <option value="newest">Шинэ эхэнд</option>
              <option value="low">Үнэ өсөх</option>
              <option value="high">Үнэ буурах</option>
              <option value="rating">Үнэлгээ өндөр</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] animate-pulse rounded-2xl bg-white/5"
              />
            ))}
          </div>
        ) : sorted.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {sorted.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-white/10 bg-[#1c1b29] px-6 py-16 text-center">
            <ShoppingBag size={42} className="mx-auto mb-4 text-white/20" />
            <h3 className="text-base font-bold">Бараа олдсонгүй</h3>
            <p className="mt-2 text-xs text-white/40">
              Одоогоор энэ ангилалд бараа байхгүй байна.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
