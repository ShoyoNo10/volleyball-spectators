"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Heart } from "lucide-react";
import CountdownBanner from "@/src/components/CountdownBanner";
import VolleyballLoader from "@/src/components/PremiumVolleyballLoader";

/* ================= TYPES ================= */

type News = {
  _id: string;
  title: string;
  desc: string;
  image: string;
  author: string;
  createdAt: string;
  likes: number;
};

/* ================= HELPERS ================= */

// ✅ "February" биш: "2026 оны 2-р сарын 8" гэж гаргана
function formatDateMN(dateStr: string) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";

  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();

  return `${y} оны ${m} сарын ${day}`;
}

/* ================= PAGE ================= */

export default function NewsPage() {
  const [news, setNews] = useState<News[]>([]);
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});
  const [activePost, setActivePost] = useState<News | null>(null);
  const [loading, setLoading] = useState(true);

  // 🔒 BODY SCROLL LOCK
  useEffect(() => {
    if (activePost) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [activePost]);

  // 🔹 Fetch news
  // useEffect(() => {
  //   fetch("/api/news")
  //     .then((res) => res.json())
  //     .then((data: News[]) => {
  //       setNews(data);

  //       const map: Record<string, boolean> = {};
  //       data.forEach((n) => {
  //         map[n._id] = Boolean(localStorage.getItem(`liked_${n._id}`));
  //       });
  //       setLikedMap(map);
  //     });
  // }, []);

  useEffect(() => {
    fetch("/api/news")
      .then((res) => res.json())
      .then((data: News[]) => {
        setNews(data);

        const map: Record<string, boolean> = {};
        data.forEach((n) => {
          map[n._id] = Boolean(localStorage.getItem(`liked_${n._id}`));
        });

        setLikedMap(map);
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // 🔹 Like handler
  const handleLike = async (id: string) => {
    const isLiked = likedMap[id] === true;
    const nextLiked = !isLiked;

    setLikedMap((prev) => ({ ...prev, [id]: nextLiked }));

    if (nextLiked) {
      localStorage.setItem(`liked_${id}`, "true");
    } else {
      localStorage.removeItem(`liked_${id}`);
    }

    setNews((prev) =>
      prev.map((n) =>
        n._id === id
          ? { ...n, likes: Math.max(0, (n.likes || 0) + (nextLiked ? 1 : -1)) }
          : n,
      ),
    );

    setActivePost((prev) =>
      prev && prev._id === id
        ? {
            ...prev,
            likes: Math.max(0, (prev.likes || 0) + (nextLiked ? 1 : -1)),
          }
        : prev,
    );

    try {
      const res = await fetch("/api/news/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, liked: nextLiked }),
      });

      const data = await res.json();

      if (typeof data.likes === "number") {
        setNews((prev) =>
          prev.map((n) => (n._id === id ? { ...n, likes: data.likes } : n)),
        );

        setActivePost((prev) =>
          prev && prev._id === id ? { ...prev, likes: data.likes } : prev,
        );
      }
    } catch (err) {
      console.error("Like failed", err);
    }
  };

  return (
    <>
      <div className="bg-black min-h-screen p-3 sm:p-4 md:pb-16 md:p-8 pb-16">
        {/* ✅ DESKTOP ONLY — countdown тусдаа, дээрээ голд */}
        {/* COUNTDOWN BANNER */}
        {/* <div className="w-full max-w-7xl mx-auto mb-6">
          <CountdownBanner logoSrc="/continental.png" />
        </div> */}

        {/* ✅ GRID */}
        <div
          className="
          grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
          gap-4 md:gap-6
          lg:max-w-7xl lg:mx-auto
          items-start content-start
        "
        >
          {/* ✅ MOBILE / TABLET ONLY — хуучин хэвээр */}
          {/* <div className="lg:hidden">
            <div className="w-full max-w-[420px]">
              <CountdownBanner logoSrc="/vnllogo3.png" />
            </div>
          </div> */}

          {loading && (
            <div className="col-span-full">
              <VolleyballLoader />
            </div>
          )}

          {!loading && news.length === 0 && (
            <p className="text-gray-500">Мэдээ олдсонгүй</p>
          )}

          {news.map((n) => {
            const liked = likedMap[n._id];

            return (
              <div
                key={n._id}
                onClick={() => setActivePost(n)}
                className="
                bg-[#0b0f1a] text-white rounded-2xl
                border border-white/10 overflow-hidden
                transition cursor-pointer
                hover:shadow-2xl hover:scale-[1.02]
                lg:hover:scale-[1.03]
                flex flex-col
                self-start
                relative
                lg:h-[400px]
              "
              >
                {/* addedd */}

                <div className="absolute right-[-120px] top-32 h-80 w-80 rounded-full bg-blue-600/15 blur-3xl" />
                <div className="absolute bottom-[-120px] left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl" />

                {/* addedd end */}

                {/* TOP BAR */}
                <div className="flex items-center justify-between px-3 py-2 bg-[#121726] border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-black border border-white/20 flex items-center justify-center font-bold text-xs">
                      {n.author?.charAt(0)?.toUpperCase() || "A"}
                    </div>
                    <span className="text-sm font-semibold">
                      {n.author || "VNL Admin"}
                    </span>
                  </div>

                  <span className="text-[10px] text-gray-400">
                    {formatDateMN(n.createdAt)}
                  </span>
                </div>

                <div className="relative w-full h-36 sm:h-40 lg:h-48">
                  <Image
                    src={n.image}
                    alt={n.title}
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="p-3 sm:p-4 space-y-2 flex-1">
                  <h2 className="font-bold text-[15px] sm:text-base lg:text-lg line-clamp-2">
                    {n.title}
                  </h2>

                  <p className="text-[13px] sm:text-sm text-gray-400 line-clamp-3 break-words">
                    {n.desc}
                  </p>

                  <div className="flex items-center gap-2 pt-1 relative z-20">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        handleLike(String(n._id));
                      }}
                      className={`
                      transition
                      ${liked ? "text-red-500 scale-110" : "text-gray-400 hover:text-red-500"}
                    `}
                    >
                      <Heart size={20} fill={liked ? "currentColor" : "none"} />
                    </button>

                    <span className="text-xs sm:text-sm text-gray-400">
                      {n.likes || 0} likes
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ================= MODAL FULL VIEW ================= */}
      {activePost && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur flex items-center justify-center p-3 sm:p-4">
          <div
            className="
            bg-[#0b0f1a] text-white
            w-full
            max-h-[90vh]
            rounded-2xl overflow-hidden
            border border-white/10
            animate-fadeIn
            flex flex-col

            md:max-w-2xl
            lg:max-w-4xl
          "
          >
            <div className="flex items-center justify-between px-4 py-3 bg-[#121726] border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-black border border-white/20 flex items-center justify-center font-bold text-xs">
                  {activePost.author?.charAt(0)?.toUpperCase() || "A"}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold">
                    {activePost.author || "VNL Admin"}
                  </span>
                  <span className="text-[10px] text-gray-400">
                    {formatDateMN(activePost.createdAt)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setActivePost(null)}
                className="text-gray-400 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>

            <div className="relative w-full bg-black shrink-0 aspect-[16/9] max-h-[320px] sm:max-h-[360px]">
              <img
                src={activePost.image}
                className="w-full h-full object-contain"
                alt=""
              />
            </div>

            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 pb-14 sm:pb-14">
              <h2 className="font-bold text-base sm:text-lg">
                {activePost.title}
              </h2>

              <p className="text-[13px] sm:text-sm text-gray-300 whitespace-pre-line break-words">
                {activePost.desc}
              </p>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleLike(String(activePost._id))}
                  className={`transition ${
                    likedMap[activePost._id]
                      ? "text-red-500 scale-110"
                      : "text-gray-400 hover:text-red-500"
                  }`}
                >
                  <Heart size={20} fill="currentColor" />
                </button>

                <span className="text-xs sm:text-sm text-gray-400">
                  {activePost.likes || 0} likes
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
