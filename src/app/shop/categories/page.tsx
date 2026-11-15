
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { LayoutGrid, ChevronRight, Package } from "lucide-react";

type Category = {
  _id: string;
  name: string;
  slug: string;
  image: string;
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/shop/categories", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-7">
      <div className="mb-8">
        <p className="mb-2 text-[10px] font-black tracking-[0.3em] text-violet-400">
          VOLLEYLIVE SHOP
        </p>
        <h1 className="text-3xl font-black">Ангилал</h1>
        <p className="mt-2 text-sm text-white/40">
          Хүссэн бараагаа ангиллаар нь олоорой.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="aspect-square animate-pulse rounded-2xl bg-white/5" />
          ))}
        </div>
      ) : categories.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              href={`/shop?category=${cat._id}`}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#1c1b29]"
            >
              <div className="relative aspect-square bg-[#252433]">
                {cat.image ? (
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, 240px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <LayoutGrid size={42} className="text-white/20" />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 p-4">
                <span className="text-sm font-bold">{cat.name}</span>
                <ChevronRight size={17} className="text-white/40" />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl bg-[#1c1b29] px-5 py-16 text-center">
          <Package size={42} className="mx-auto mb-4 text-white/20" />
          <p className="text-sm font-bold">Ангилал байхгүй байна</p>
        </div>
      )}
    </main>
  );
}
