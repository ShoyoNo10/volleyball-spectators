
// "use client";

// import { useEffect, useState } from "react";
// import Link from "next/link";
// import Image from "next/image";
// import { LayoutGrid, ChevronRight, Package } from "lucide-react";

// type Category = {
//   _id: string;
//   name: string;
//   slug: string;
//   image: string;
// };

// export default function CategoriesPage() {
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetch("/api/shop/categories", { cache: "no-store" })
//       .then((r) => r.json())
//       .then((data) => setCategories(Array.isArray(data) ? data : []))
//       .catch(console.error)
//       .finally(() => setLoading(false));
//   }, []);

//   return (
//     <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-7">
//       <div className="mb-8">
//         <p className="mb-2 text-[10px] font-black tracking-[0.3em] text-violet-400">
//           VOLLEYLIVE SHOP
//         </p>
//         <h1 className="text-3xl font-black">Ангилал</h1>
//         <p className="mt-2 text-sm text-white/40">
//           Хүссэн бараагаа ангиллаар нь олоорой.
//         </p>
//       </div>

//       {loading ? (
//         <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
//           {[1, 2, 3, 4].map((n) => (
//             <div key={n} className="aspect-square animate-pulse rounded-2xl bg-white/5" />
//           ))}
//         </div>
//       ) : categories.length ? (
//         <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
//           {categories.map((cat) => (
//             <Link
//               key={cat._id}
//               href={`/shop?category=${cat._id}`}
//               className="group overflow-hidden rounded-2xl border border-white/10 bg-[#1c1b29]"
//             >
//               <div className="relative aspect-square bg-[#252433]">
//                 {cat.image ? (
//                   <Image
//                     src={cat.image}
//                     alt={cat.name}
//                     fill
//                     unoptimized
//                     sizes="(max-width: 640px) 50vw, 240px"
//                     className="object-cover transition duration-500 group-hover:scale-105"
//                   />
//                 ) : (
//                   <div className="flex h-full items-center justify-center">
//                     <LayoutGrid size={42} className="text-white/20" />
//                   </div>
//                 )}
//               </div>

//               <div className="flex items-center justify-between gap-2 p-4">
//                 <span className="text-sm font-bold">{cat.name}</span>
//                 <ChevronRight size={17} className="text-white/40" />
//               </div>
//             </Link>
//           ))}
//         </div>
//       ) : (
//         <div className="rounded-3xl bg-[#1c1b29] px-5 py-16 text-center">
//           <Package size={42} className="mx-auto mb-4 text-white/20" />
//           <p className="text-sm font-bold">Ангилал байхгүй байна</p>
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
  ArrowRight,
  Grid2X2,
  Loader2,
  Package,
} from "lucide-react";

type Category = {
  _id: string;
  name: string;
  slug: string;
  image?: string;
};

export default function ShopCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const res = await fetch("/api/shop/categories", {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Ангилал ачаалж чадсангүй");
        }

        const data = await res.json();

        if (!cancelled) {
          setCategories(
            Array.isArray(data)
              ? data
              : Array.isArray(data.categories)
                ? data.categories
                : []
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Алдаа гарлаа"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-32 pt-7 text-white">
      <Link
        href="/shop"
        className="inline-flex items-center gap-2 text-xs font-semibold text-white/50 transition hover:text-white"
      >
        <ArrowLeft size={16} />
        Дэлгүүр рүү буцах
      </Link>

      <div className="mb-8 mt-8">
        <div className="mb-3 flex items-center gap-2 text-violet-400">
          <Grid2X2 size={17} />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">
            VOLLEYLIVE SHOP
          </span>
        </div>

        <h1 className="text-3xl font-black sm:text-4xl">
          Барааны ангилал
        </h1>

        <p className="mt-3 text-sm text-white/45">
          Сонирхсон ангиллаа сонгоод бараануудаа үзээрэй.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2
            size={27}
            className="animate-spin text-violet-400"
          />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center text-sm text-red-300">
          {error}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#1c1b29] px-5 py-16 text-center">
          <Package
            size={40}
            className="mx-auto mb-4 text-white/25"
          />
          <p className="text-sm font-bold">
            Ангилал одоогоор алга байна
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category._id}
              href={`/shop?category=${encodeURIComponent(
                category._id
              )}`}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#1c1b29] transition hover:border-violet-500/40 hover:bg-[#252433]"
            >
              <div className="flex aspect-[4/3] items-center justify-center bg-[#252433]">
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <Grid2X2
                    size={42}
                    className="text-violet-400/40"
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-2 p-4">
                <span className="text-sm font-black">
                  {category.name}
                </span>

                <ArrowRight
                  size={16}
                  className="shrink-0 text-violet-400 transition group-hover:translate-x-1"
                />
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
