



// "use client";

// import { Suspense, useEffect, useState } from "react";
// import { useSearchParams } from "next/navigation";
// import Link from "next/link";
// import Image from "next/image";
// import {
//   Search,
//   ArrowLeft,
//   ShoppingBag,
//   ChevronRight,
//   SlidersHorizontal,
//   X,
//   Package,
// } from "lucide-react";
// import ProductCard, { ShopProduct } from "./components/ProductCard";

// type Category = {
//   _id: string;
//   name: string;
//   slug: string;
// };


// type Brand = {
//   _id: string;
//   name: string;
//   slug: string;
//   image?: string;
// };


// // ========================================
// // SHOP CONTENT
// // ========================================

// function ShopContent() {
//   const searchParams = useSearchParams();

//   const [products, setProducts] = useState<ShopProduct[]>([]);
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [search, setSearch] = useState("");
//   const [sort, setSort] = useState("newest");
//   const [loading, setLoading] = useState(true);

// const [brands, setBrands] = useState<Brand[]>([]);
// const [brand, setBrand] = useState(
//   searchParams.get("brand") || ""
// );


//   const [category, setCategory] = useState(
//     searchParams.get("category") || ""
//   );

//   // ========================================
//   // LOAD CATEGORIES
//   // ========================================

//   useEffect(() => {
//     fetch("/api/shop/categories", {
//       cache: "no-store",
//     })
//       .then((r) => r.json())
//       .then((data) =>
//         setCategories(Array.isArray(data) ? data : [])
//       )
//       .catch(console.error);
//   }, []);

// useEffect(() => {
//   fetch("/api/shop/brands", {
//     cache: "no-store",
//   })
//     .then((r) => {
//       if (!r.ok) throw new Error("Brands fetch failed");
//       return r.json();
//     })
//     .then((data) =>
//       setBrands(Array.isArray(data) ? data : [])
//     )
//     .catch(console.error);
// }, []);

// useEffect(() => {
//   setBrand(searchParams.get("brand") || "");
// }, [searchParams]);


//   // ========================================
//   // SYNC CATEGORY WITH URL
//   // ========================================

//   useEffect(() => {
//     setCategory(searchParams.get("category") || "");
//   }, [searchParams]);

//   // ========================================
//   // LOAD PRODUCTS
//   // ========================================

//   useEffect(() => {
//     let cancelled = false;

//     const timer = setTimeout(async () => {
//       setLoading(true);

//       try {
//         const params = new URLSearchParams();

//         if (search.trim()) {
//           params.set("search", search.trim());
//         }

//         if (category) {
//           params.set("category", category);
//         }

// if (brand) {
//   params.set("brand", brand);
// }


//         const res = await fetch(
//           `/api/shop/products?${params.toString()}`,
//           {
//             cache: "no-store",
//           }
//         );

//         if (!res.ok) {
//           throw new Error("Fetch failed");
//         }

//         const data = await res.json();

//         if (!cancelled) {
//           setProducts(Array.isArray(data) ? data : []);
//         }
//       } catch (error) {
//         console.error("SHOP PRODUCTS ERROR:", error);

//         if (!cancelled) {
//           setProducts([]);
//         }
//       } finally {
//         if (!cancelled) {
//           setLoading(false);
//         }
//       }
//     }, 250);

//     return () => {
//       cancelled = true;
//       clearTimeout(timer);
//     };
 
// }, [search, category, brand]);


//   // ========================================
//   // SORT PRODUCTS
//   // ========================================

//   const sorted = [...products].sort((a, b) => {
//     if (sort === "low") {
//       return a.price - b.price;
//     }

//     if (sort === "high") {
//       return b.price - a.price;
//     }

//     if (sort === "rating") {
//       const ra = a.ratingCount
//         ? a.ratingSum / a.ratingCount
//         : 0;

//       const rb = b.ratingCount
//         ? b.ratingSum / b.ratingCount
//         : 0;

//       return rb - ra;
//     }

//     return 0;
//   });

//   const isCategoryPage = Boolean(category);
//   const selectedCategory = categories.find((item) => item._id === category);

//   // ========================================
//   // SHOP UI
//   // ========================================

//   return (
//     <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-7">
//       {/* HEADER */}
//       <div className="mb-7 flex items-center justify-between">
//         <div>
//           <p className="mb-1 text-[10px] font-black uppercase tracking-[0.3em] text-violet-400">
//             VOLLEYLIVE
//           </p>

//           <h1 className="text-3xl font-black tracking-tight">
//             SHOP
//             <span className="text-violet-400">.</span>
//           </h1>
//         </div>

//         <Link
//           href="/shop/cart"
//           className="rounded-2xl border border-white/10 bg-[#222130] p-3"
//         >
//           <ShoppingBag size={23} />
//         </Link>
//       </div>

//       {isCategoryPage && (
//         <div className="mb-7">
//           <Link
//             href="/shop/categories"
//             className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-white/50 hover:text-white"
//           >
//             <ArrowLeft size={16} />
//             Бүх ангилал
//           </Link>
//           <p className="mb-2 text-[10px] font-black tracking-[0.2em] text-violet-400">
//             БАРААНЫ АНГИЛАЛ
//           </p>
//           <h2 className="text-2xl font-black sm:text-3xl">
//             {selectedCategory?.name || "Сонгосон ангилал"}
//           </h2>
//           <p className="mt-2 text-xs text-white/40">
//             Зөвхөн энэ ангиллын бүтээгдэхүүнүүд
//           </p>
//         </div>
//       )}

//       {/* HERO BANNER */}
//       {!isCategoryPage && (
//       <div className="relative mb-7 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#302b49] via-[#211e32] to-[#171622] px-6 py-8">
//         <div className="relative z-10">
//           <span className="rounded-full bg-white/10 px-3 py-1 text-[9px] font-black tracking-widest text-violet-200">
//             OFFICIAL SHOP
//           </span>

//           <h2 className="mt-4 text-2xl font-black leading-tight sm:text-3xl">
//             Чиний сонголт.
//             <br />
//             <span className="text-violet-300">
//               Чиний стиль.
//             </span>
//           </h2>

//           <p className="mt-3 max-w-xs text-xs leading-6 text-white/50">
//             Онцгой бүтээгдэхүүнүүдийг нэг дороос.
//           </p>

//           <a
//             href="#products"
//             className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-black text-black"
//           >
//             Бараа үзэх
//             <ChevronRight size={15} />
//           </a>
//         </div>

//         <ShoppingBag
//           size={180}
//           strokeWidth={0.7}
//           className="absolute -bottom-8 -right-8 rotate-[-15deg] text-violet-300/10"
//         />
//       </div>

//       )}

//       {/* SEARCH */}
//       <div className="relative mb-5">
//         <Search
//           size={19}
//           className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
//         />

//         <input
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//           placeholder="Бараа хайх..."
//           className="w-full rounded-2xl border border-white/10 bg-[#222130] py-4 pl-12 pr-12 text-sm text-white outline-none placeholder:text-white/30 focus:border-violet-500/60"
//         />

//         {search && (
//           <button
//             type="button"
//             onClick={() => setSearch("")}
//             className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40"
//           >
//             <X size={18} />
//           </button>
//         )}
//       </div>

//       {/* CATEGORIES */}

// {/* BRANDS */}
// {!isCategoryPage && (
// <div className="mb-7">
//   <div className="mb-4 flex items-center justify-between">
//     <h2 className="text-lg font-black">
//       Брэндүүд
//     </h2>

//     {brand && (
//       <button
//         type="button"
//         onClick={() => setBrand("")}
//         className="text-xs font-bold text-violet-300"
//       >
//         Бүгдийг харах
//       </button>
//     )}
//   </div>

//   <div className="flex gap-3 overflow-x-auto pb-2">
//     <button
//       type="button"
//       onClick={() => setBrand("")}
//       className="flex w-[78px] shrink-0 flex-col items-center gap-2"
//     >
//       <div
//         className={`flex h-[72px] w-[72px] items-center justify-center rounded-xl border transition ${
//           !brand
//             ? "border-violet-400 bg-violet-500/15"
//             : "border-white/10 bg-[#252433]"
//         }`}
//       >
//         <Package size={25} className="text-violet-300" />
//       </div>

//       <span className="text-[11px] font-bold">
//         Бүгд
//       </span>
//     </button>

//     {brands.map((item) => (
//       <button
//         key={item._id}
//         type="button"
//         onClick={() => setBrand(item._id)}
//         className="flex w-[78px] shrink-0 flex-col items-center gap-2"
//       >
//         <div
//           className={`relative h-[72px] w-[72px] overflow-hidden rounded-xl border bg-white transition ${
//             brand === item._id
//               ? "border-violet-400 ring-2 ring-violet-400/30"
//               : "border-white/10"
//           }`}
//         >
//           {item.image ? (
//             <Image
//               src={item.image}
//               alt={item.name}
//               fill
//               unoptimized
//               sizes="72px"
//               className="object-contain p-2"
//             />
//           ) : (
//             <div className="flex h-full items-center justify-center text-xs font-black text-black/60">
//               {item.name.slice(0, 2).toUpperCase()}
//             </div>
//           )}
//         </div>

//         <span className="w-full truncate text-center text-[11px] font-bold text-white/70">
//           {item.name}
//         </span>
//       </button>
//     ))}
//   </div>
// </div>

//  )}

// {/* CATEGORY PAGE LINK */}
// {!isCategoryPage && (
// <Link
//   href="/shop/categories"
//   className="mb-7 flex items-center justify-between rounded-2xl border border-white/10 bg-[#222130] px-4 py-4"
// >
//   <div>
//     <p className="text-sm font-black">Ангиллаар үзэх</p>
//     <p className="mt-1 text-[11px] text-white/40">
//       Гутал, өмсгөл, бөмбөг, хэрэгсэл
//     </p>
//   </div>

//   <ChevronRight size={19} className="text-violet-300" />
// </Link>
// )}

//       {/* PRODUCTS */}
//       <section id="products">
//         <div className="mb-5 flex items-center justify-between gap-2">
//           <div>
//             <h2 className="text-lg font-black">
//               {isCategoryPage
//                 ? selectedCategory?.name || "Ангиллын бүтээгдэхүүнүүд"
//                 : "Бүтээгдэхүүнүүд"}
//             </h2>

//             <p className="mt-1 text-[11px] text-white/40">
//               {loading
//                 ? "Уншиж байна..."
//                 : `${sorted.length} бараа`}
//             </p>
//           </div>

//           {/* SORT */}
//           <div className="relative">
//             <SlidersHorizontal
//               size={15}
//               className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/50"
//             />

//             <select
//               value={sort}
//               onChange={(e) => setSort(e.target.value)}
//               className="appearance-none rounded-xl border border-white/10 bg-[#222130] py-2.5 pl-9 pr-3 text-[11px] font-semibold outline-none"
//             >
//               <option value="newest">
//                 Шинэ эхэнд
//               </option>

//               <option value="low">
//                 Үнэ өсөх
//               </option>

//               <option value="high">
//                 Үнэ буурах
//               </option>

//               <option value="rating">
//                 Үнэлгээ өндөр
//               </option>
//             </select>
//           </div>
//         </div>

//         {/* LOADING */}
//         {loading ? (
//           <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
//             {Array.from({ length: 6 }).map((_, i) => (
//               <div
//                 key={i}
//                 className="aspect-[3/4] animate-pulse rounded-2xl bg-white/5"
//               />
//             ))}
//           </div>
//         ) : sorted.length ? (
//           /* PRODUCT GRID */
//           <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
//             {sorted.map((product) => (
//               <ProductCard
//                 key={product._id}
//                 product={product}
//               />
//             ))}
//           </div>
//         ) : (
//           /* EMPTY STATE */
//           <div className="rounded-3xl border border-white/10 bg-[#1c1b29] px-6 py-16 text-center">
//             <ShoppingBag
//               size={42}
//               className="mx-auto mb-4 text-white/20"
//             />

//             <h3 className="text-base font-bold">
//               Бараа олдсонгүй
//             </h3>

//             <p className="mt-2 text-xs text-white/40">
//               Одоогоор энэ ангилалд бараа байхгүй байна.
//             </p>
//           </div>
//         )}
//       </section>
//     </main>
//   );
// }

// // ========================================
// // SUSPENSE WRAPPER - VERCEL BUILD FIX
// // ========================================

// export default function ShopPage() {
//   return (
//     <Suspense
//       fallback={
//         <main className="flex min-h-screen items-center justify-center bg-[#12111d] text-white">
//           <div className="flex flex-col items-center gap-4">
//             <div className="h-9 w-9 animate-spin rounded-full border-2 border-violet-500/20 border-t-violet-400" />

//             <p className="text-sm text-white/40">
//               Дэлгүүр ачаалж байна...
//             </p>
//           </div>
//         </main>
//       }
//     >
//       <ShopContent />
//     </Suspense>
//   );
// }







"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  SlidersHorizontal,
  X,
  ShoppingCart,
  ArrowRight,
  Package,
  ChevronRight,
} from "lucide-react";

import ProductCard, {
  ShopProduct,
  money,
} from "./components/ProductCard";
import { useShopCart } from "./components/CartProvider";

type Category = {
  _id: string;
  name: string;
  slug: string;
};

type Brand = {
  _id: string;
  name: string;
  slug: string;
  image?: string;
};

type Banner = {
  _id: string;
  title: string;
  subtitle: string;
  buttonText: string;
  image: string;
  productId: string;
};

function ShopContent() {
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState(
    searchParams.get("category") || ""
  );

  const [brand, setBrand] = useState(
    searchParams.get("brand") || ""
  );

  const [bannerIndex, setBannerIndex] = useState(0);

  const { count, total } = useShopCart();

  useEffect(() => {
    setCategory(searchParams.get("category") || "");
    setBrand(searchParams.get("brand") || "");
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    const load = async (url: string) => {
      const res = await fetch(url, {
        cache: "no-store",
      });

      if (!res.ok) throw new Error(url);

      const data = await res.json();
      return Array.isArray(data) ? data : [];
    };

    void Promise.allSettled([
      load("/api/shop/categories"),
      load("/api/shop/brands"),
      load("/api/shop/banners"),
    ]).then((results) => {
      if (!active) return;

      if (results[0].status === "fulfilled") {
        setCategories(results[0].value);
      }

      if (results[1].status === "fulfilled") {
        setBrands(results[1].value);
      }

      if (results[2].status === "fulfilled") {
        setBanners(results[2].value);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const params = new URLSearchParams();

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (category) {
          params.set("category", category);
        }

        if (brand) {
          params.set("brand", brand);
        }

        const res = await fetch(
          `/api/shop/products?${params.toString()}`,
          { cache: "no-store" }
        );

        if (!res.ok) {
          throw new Error("Products fetch failed");
        }

        const data = await res.json();

        if (!cancelled) {
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setProducts([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, category, brand]);

  const sorted = useMemo(() => {
    return [...products].sort((a, b) => {
      const priceOf = (p: ShopProduct) =>
        typeof p.salePrice === "number" &&
        p.salePrice >= 0 &&
        p.salePrice < p.price
          ? p.salePrice
          : p.price;

      if (sort === "low") {
        return priceOf(a) - priceOf(b);
      }

      if (sort === "high") {
        return priceOf(b) - priceOf(a);
      }

      if (sort === "rating") {
        const aRating = a.ratingCount
          ? a.ratingSum / a.ratingCount
          : 0;

        const bRating = b.ratingCount
          ? b.ratingSum / b.ratingCount
          : 0;

        return bRating - aRating;
      }

      return 0;
    });
  }, [products, sort]);

  const activeBanner = banners.length
    ? banners[bannerIndex % banners.length]
    : null;

  const selectedCategory = categories.find(
    (c) => c._id === category
  );

  return (
    <main className="mx-auto min-h-screen max-w-5xl bg-[#0d1018] px-4 pb-40 pt-5 text-white">
      {/* HEADER */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-extrabold tracking-[.25em] text-[#7b83a4]">
            VOLLEYLIVE
          </p>
          <h1 className="text-2xl font-black tracking-tight">
            SHOP
            <span className="text-[#4599ff]">.</span>
          </h1>
        </div>

        <Link
          href="/shop/cart"
          className="relative rounded-xl border border-white/[.06] bg-[#1b1e2b] p-3"
        >
          <ShoppingCart size={20} />
          {count > 0 && (
            <span className="absolute -right-1 -top-1 rounded-full bg-[#328eff] px-1.5 text-[10px] font-bold">
              {count}
            </span>
          )}
        </Link>
      </div>

      {/* SEARCH + FILTER */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a0a6b9]"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Бараа хайх..."
            className="h-12 w-full rounded-xl border border-white/[.05] bg-[#1c202d] pl-11 pr-10 text-sm outline-none placeholder:text-[#777f93] focus:border-[#398fff]"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setFiltersOpen(!filtersOpen)}
          aria-label="Шүүлтүүр"
          className={`flex h-12 w-12 items-center justify-center rounded-xl border border-white/[.06] ${
            filtersOpen
              ? "bg-[#273d68]"
              : "bg-[#1c202d]"
          }`}
        >
          <SlidersHorizontal size={19} />
        </button>
      </div>

      {filtersOpen && (
        <div className="mt-2 rounded-xl border border-white/10 bg-[#1b1e2b] p-3">
          <p className="mb-2 text-xs text-white/50">
            Эрэмбэлэх
          </p>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full rounded-lg bg-[#282d3c] p-3 text-sm outline-none"
          >
            <option value="newest">Шинэ эхэнд</option>
            <option value="low">Үнэ өсөх</option>
            <option value="high">Үнэ буурах</option>
            <option value="rating">Үнэлгээ өндөр</option>
          </select>
        </div>
      )}

      {/* CATEGORY CHIPS */}
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        <button
          type="button"
          onClick={() => setCategory("")}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${
            !category
              ? "bg-gradient-to-r from-[#158cf5] to-[#a33de4]"
              : "bg-[#1b1e2b] text-white/60"
          }`}
        >
          Бүгд
        </button>

        {categories.map((c) => (
          <button
            key={c._id}
            type="button"
            onClick={() => setCategory(c._id)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold ${
              category === c._id
                ? "bg-gradient-to-r from-[#158cf5] to-[#a33de4]"
                : "bg-[#1b1e2b] text-white/60"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {!category && (
        <>
          {/* IMAGE BANNER */}
          {activeBanner && (
            <div className="relative mt-3 h-[178px] overflow-hidden rounded-[19px] border border-white/10 bg-[#1b1d2a] sm:h-[245px]">
              <Image
                src={activeBanner.image}
                alt={activeBanner.title}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, 900px"
                className="object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />

              <div className="absolute inset-0 flex flex-col items-start justify-center p-5 sm:p-8">
                <h2 className="max-w-[65%] text-xl font-black leading-tight sm:text-3xl">
                  {activeBanner.title}
                </h2>

                <p className="mt-1.5 line-clamp-2 max-w-[60%] text-[11px] text-white/70 sm:text-sm">
                  {activeBanner.subtitle}
                </p>

                <Link
                  href={`/shop/product/${activeBanner.productId}`}
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#128eff] to-[#a33ee7] px-4 py-2 text-[11px] font-bold"
                >
                  {activeBanner.buttonText}
                  <ArrowRight size={13} />
                </Link>
              </div>

              {banners.length > 1 && (
                <div className="absolute bottom-2 right-3 flex gap-1.5">
                  {banners.map((b, i) => (
                    <button
                      key={b._id}
                      type="button"
                      onClick={() => setBannerIndex(i)}
                      aria-label={`Баннер ${i + 1}`}
                      className={`h-1.5 rounded-full ${
                        i === bannerIndex
                          ? "w-5 bg-white"
                          : "w-1.5 bg-white/40"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* BRANDS */}
          <div className="mt-5 flex items-center justify-between">
            <h2 className="text-sm font-bold">
              Брэндүүд
            </h2>

            {brand && (
              <button
                type="button"
                onClick={() => setBrand("")}
                className="text-xs text-[#8dafff]"
              >
                Бүгдийг харах
              </button>
            )}
          </div>

          <div className="-mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
            <button
              type="button"
              onClick={() => setBrand("")}
              className="flex w-[68px] shrink-0 flex-col items-center gap-1.5"
            >
              <span
                className={`flex h-16 w-16 items-center justify-center rounded-xl border ${
                  !brand
                    ? "border-[#509dff] bg-[#243452]"
                    : "border-white/10 bg-[#1b1e2b]"
                }`}
              >
                <Package size={24} />
              </span>
              <span className="text-[10px]">Бүгд</span>
            </button>

            {brands.map((b) => (
              <button
                key={b._id}
                type="button"
                onClick={() => setBrand(b._id)}
                className="flex w-[68px] shrink-0 flex-col items-center gap-1.5"
              >
                <span
                  className={`relative h-16 w-16 overflow-hidden rounded-xl border ${
                    brand === b._id
                      ? "border-[#509dff]"
                      : "border-white/10"
                  } bg-[#242734]`}
                >
                  {b.image ? (
                    <Image
                      src={b.image}
                      alt={b.name}
                      fill
                      unoptimized
                      sizes="64px"
                      className="object-contain p-1"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-xs font-bold">
                      {b.name.slice(0, 2)}
                    </span>
                  )}
                </span>

                <span className="w-full truncate text-center text-[10px]">
                  {b.name}
                </span>
              </button>
            ))}
          </div>

          <Link
            href="/shop/categories"
            className="mt-3 flex items-center justify-between rounded-xl border border-white/[.06] bg-[#1b1e2b] px-4 py-3 text-xs font-bold"
          >
            Бүх ангиллыг үзэх
            <ChevronRight size={16} />
          </Link>
        </>
      )}

      {category && (
        <div className="mt-4 text-lg font-black">
          {selectedCategory?.name ||
            "Ангиллын бүтээгдэхүүнүүд"}
        </div>
      )}

      {/* PRODUCTS */}
      <section id="products" className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-base font-black">
              {category
                ? selectedCategory?.name ||
                  "Бүтээгдэхүүнүүд"
                : "Онцлох бүтээгдэхүүнүүд"}
            </h2>

            <p className="text-[11px] text-white/40">
              {loading
                ? "Уншиж байна..."
                : `${sorted.length} бараа`}
            </p>
          </div>

          <Link
            href="/shop/categories"
            className="text-[11px] text-white/40"
          >
            Бүгдийг үзэх
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                className="aspect-[.72] animate-pulse rounded-2xl bg-white/5"
              />
            ))}
          </div>
        ) : sorted.length ? (

<div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 [scrollbar-width:none]">
  {sorted.map((p) => (
    <div
      key={p._id}
      className="w-[47%] min-w-0 shrink-0 snap-start sm:w-[220px]"
    >
      <ProductCard product={p} />
    </div>
  ))}
</div>

        ) : (
          <div className="rounded-xl bg-[#1b1e2b] p-12 text-center text-sm text-white/50">
            Бараа олдсонгүй
          </div>
        )}
      </section>

      {/* MINI CART */}

{/* MINI CART */}
{count > 0 && (
  <div className="pointer-events-none fixed inset-x-0 bottom-[calc(100px+env(safe-area-inset-bottom))] z-40 mx-auto w-full max-w-md px-3 sm:bottom-4">
    <div className="pointer-events-auto flex items-center gap-2.5 rounded-[21px] border border-white/[0.08] bg-[#1b1e2b]/95 p-2.5 shadow-[0_15px_45px_rgba(0,0,0,0.6)] backdrop-blur-xl">
      <Link
        href="/shop/cart"
        aria-label="Сагс нээх"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#282c3b] text-white"
      >
        <ShoppingCart size={19} />
      </Link>

      <Link
        href="/shop/cart"
        className="min-w-0 shrink-0 text-[11px] font-medium text-white/55"
      >
        {count} ширхэг
      </Link>

      <span className="min-w-0 flex-1 truncate text-right text-[13px] font-black tracking-tight text-white">
        {money(total)}
      </span>

      <Link
        href="/shop/checkout"
        className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#168fff] via-[#7461ef] to-[#b32cdb] px-4 text-[11px] font-bold text-white shadow-[0_4px_18px_rgba(99,72,235,0.25)] transition hover:brightness-110"
      >
        Checkout
        <ArrowRight size={14} />
      </Link>
    </div>
  </div>
)}

    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0d1018] p-10 text-center text-white/50">
          Уншиж байна...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
