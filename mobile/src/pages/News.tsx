import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ChevronLeft,
  ChevronRight,
  Heart,
} from "lucide-react";

import { apiUrl } from "../lib/api";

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

type Banner = {
  _id: string;
  image: string;
  title?: string;
  link?: string;
  active: boolean;
  order: number;
};

/* ================= HELPERS ================= */

function formatDateMN(
  dateStr: string,
) {
  const d = new Date(dateStr);

  if (Number.isNaN(d.getTime())) {
    return "";
  }

  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();

  return `${y} оны ${m} сарын ${day}`;
}

/* ================= PAGE ================= */

export default function NewsPage() {
  const [news, setNews] =
    useState<News[]>([]);

  const [likedMap, setLikedMap] =
    useState<
      Record<string, boolean>
    >({});

  const [activePost, setActivePost] =
    useState<News | null>(null);

  const [loading, setLoading] =
    useState(true);

  /* ================= BANNER ================= */

  const [banners, setBanners] =
    useState<Banner[]>([]);

  const [
    bannerIndex,
    setBannerIndex,
  ] = useState(0);

  const bannerTimer =
    useRef<ReturnType<
      typeof setInterval
    > | null>(null);

  /* =========================
     BODY SCROLL LOCK
  ========================= */

  useEffect(() => {
    if (activePost) {
      document.body.style.overflow =
        "hidden";
    } else {
      document.body.style.overflow =
        "";
    }

    return () => {
      document.body.style.overflow =
        "";
    };
  }, [activePost]);

  /* =========================
     FETCH NEWS
  ========================= */

  useEffect(() => {
    const loadNews = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          apiUrl("/api/news"),
          {
            cache: "no-store",
          },
        );

        if (!res.ok) {
          throw new Error(
            `News fetch failed: ${res.status}`,
          );
        }

        const data =
          (await res.json()) as News[];

        if (!Array.isArray(data)) {
          setNews([]);
          return;
        }

        setNews(data);

        const map: Record<
          string,
          boolean
        > = {};

        data.forEach((n) => {
          map[n._id] = Boolean(
            localStorage.getItem(
              `liked_${n._id}`,
            ),
          );
        });

        setLikedMap(map);
      } catch (err) {
        console.error(
          "News fetch error:",
          err,
        );

        setNews([]);
      } finally {
        setLoading(false);
      }
    };

    loadNews();
  }, []);

  /* =========================
     FETCH BANNERS
  ========================= */

  useEffect(() => {
    const loadBanners =
      async () => {
        try {
          const res = await fetch(
            apiUrl("/api/banners"),
            {
              cache: "no-store",
            },
          );

          if (!res.ok) {
            throw new Error(
              `Banner fetch failed: ${res.status}`,
            );
          }

          const data =
            (await res.json()) as Banner[];

          if (!Array.isArray(data)) {
            return;
          }

          setBanners(data);
          setBannerIndex(0);
        } catch (error) {
          console.error(
            "Banner fetch error:",
            error,
          );
        }
      };

    loadBanners();
  }, []);

  /* =========================
     AUTO BANNER
  ========================= */

  useEffect(() => {
    if (banners.length <= 1) {
      return;
    }

    bannerTimer.current =
      window.setInterval(() => {
        setBannerIndex((prev) =>
          prev >=
          banners.length - 1
            ? 0
            : prev + 1,
        );
      }, 5000);

    return () => {
      if (bannerTimer.current) {
        window.clearInterval(
          bannerTimer.current,
        );
      }
    };
  }, [banners.length]);

  /* =========================
     BANNER NAV
  ========================= */

  const nextBanner = () => {
    if (!banners.length) return;

    setBannerIndex((prev) =>
      prev >= banners.length - 1
        ? 0
        : prev + 1,
    );
  };

  const prevBanner = () => {
    if (!banners.length) return;

    setBannerIndex((prev) =>
      prev <= 0
        ? banners.length - 1
        : prev - 1,
    );
  };

  /* =========================
     BANNER CLICK
  ========================= */

  const openBanner = (
    banner: Banner,
  ) => {
    if (!banner.link?.trim()) {
      return;
    }

    const link =
      banner.link.trim();

    if (
      link.startsWith("http://") ||
      link.startsWith("https://")
    ) {
      window.open(
        link,
        "_blank",
        "noopener,noreferrer",
      );

      return;
    }

    window.location.href = link;
  };

  /* =========================
     LIKE
  ========================= */

  const handleLike = async (
    id: string,
  ) => {
    const isLiked =
      likedMap[id] === true;

    const nextLiked = !isLiked;

    setLikedMap((prev) => ({
      ...prev,
      [id]: nextLiked,
    }));

    if (nextLiked) {
      localStorage.setItem(
        `liked_${id}`,
        "true",
      );
    } else {
      localStorage.removeItem(
        `liked_${id}`,
      );
    }

    setNews((prev) =>
      prev.map((n) =>
        n._id === id
          ? {
              ...n,
              likes: Math.max(
                0,
                (n.likes || 0) +
                  (nextLiked
                    ? 1
                    : -1),
              ),
            }
          : n,
      ),
    );

    setActivePost((prev) =>
      prev && prev._id === id
        ? {
            ...prev,
            likes: Math.max(
              0,
              (prev.likes || 0) +
                (nextLiked
                  ? 1
                  : -1),
            ),
          }
        : prev,
    );

    try {
      const res = await fetch(
        apiUrl("/api/news/like"),
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
            "x-client": "mobile",
          },

          body: JSON.stringify({
            id,
            liked: nextLiked,
          }),
        },
      );

      const data =
        await res.json();

      if (
        typeof data.likes ===
        "number"
      ) {
        setNews((prev) =>
          prev.map((n) =>
            n._id === id
              ? {
                  ...n,
                  likes: data.likes,
                }
              : n,
          ),
        );

        setActivePost((prev) =>
          prev &&
          prev._id === id
            ? {
                ...prev,
                likes: data.likes,
              }
            : prev,
        );
      }
    } catch (err) {
      console.error(
        "Like failed:",
        err,
      );
    }
  };

  return (
    <>
      <div
        className="
          min-h-screen
          bg-black
          p-3
          pb-28
          text-white
        "
      >
        {/* =========================
            BANNER
        ========================= */}

        {banners.length > 0 && (
          <div
            className="
              relative
              mx-auto
              mb-5
              w-full
              overflow-hidden
              rounded-[18px]
              border
              border-white/10
              bg-[#0b0f1a]
            "
          >
            <div
              className="
                flex
                transition-transform
                duration-700
                ease-in-out
              "
              style={{
                transform: `translateX(-${
                  bannerIndex * 100
                }%)`,
              }}
            >
              {banners.map(
                (banner) => (
                  <div
                    key={
                      banner._id
                    }
                    onClick={() =>
                      openBanner(
                        banner,
                      )
                    }
                    className="
                      relative
                      min-w-full
                      aspect-[16/5]
                      overflow-hidden
                    "
                  >
                    <img
                      src={
                        banner.image
                      }
                      alt={
                        banner.title ||
                        "VolleyLive Banner"
                      }
                      className="
                        absolute
                        inset-0
                        h-full
                        w-full
                        object-cover
                      "
                      draggable={
                        false
                      }
                    />
                  </div>
                ),
              )}
            </div>

            {/* ARROWS */}

            {banners.length >
              1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    prevBanner();
                  }}
                  className="
                    absolute
                    left-2
                    top-1/2
                    z-20
                    flex
                    h-8
                    w-8
                    -translate-y-1/2
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-white/20
                    bg-black/50
                    text-white
                    backdrop-blur
                  "
                >
                  <ChevronLeft
                    size={20}
                  />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    nextBanner();
                  }}
                  className="
                    absolute
                    right-2
                    top-1/2
                    z-20
                    flex
                    h-8
                    w-8
                    -translate-y-1/2
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-white/20
                    bg-black/50
                    text-white
                    backdrop-blur
                  "
                >
                  <ChevronRight
                    size={20}
                  />
                </button>
              </>
            )}

            {/* DOTS */}

            {banners.length >
              1 && (
              <div
                className="
                  absolute
                  bottom-2
                  left-1/2
                  z-20
                  flex
                  -translate-x-1/2
                  items-center
                  gap-1.5
                "
              >
                {banners.map(
                  (
                    banner,
                    index,
                  ) => (
                    <button
                      key={
                        banner._id
                      }
                      type="button"
                      onClick={(
                        e,
                      ) => {
                        e.stopPropagation();

                        setBannerIndex(
                          index,
                        );
                      }}
                      className={`
                        h-1.5
                        rounded-full
                        transition-all
                        duration-300

                        ${
                          bannerIndex ===
                          index
                            ? "w-6 bg-white"
                            : "w-1.5 bg-white/40"
                        }
                      `}
                    />
                  ),
                )}
              </div>
            )}
          </div>
        )}

        {/* =========================
            NEWS
        ========================= */}

        <div
          className="
            grid
            grid-cols-1
            gap-4
          "
        >
          {loading && (
            <NewsLoader />
          )}

          {!loading &&
            news.length === 0 && (
              <div
                className="
                  py-14
                  text-center
                  text-sm
                  text-gray-500
                "
              >
                Мэдээ олдсонгүй
              </div>
            )}

          {news.map((n) => {
            const liked =
              likedMap[n._id];

            return (
              <div
                key={n._id}
                onClick={() =>
                  setActivePost(n)
                }
                className="
                  group
                  relative
                  flex
                  w-full
                  cursor-pointer
                  flex-col
                  overflow-hidden
                  rounded-[20px]
                  border
                  border-white/10
                  bg-gradient-to-br
                  from-[#191820]
                  via-[#15141d]
                  to-[#111018]
                  text-white
                  transition-all
                  duration-200
                  active:scale-[0.985]
                "
              >
                {/* GLOW */}

                <div
                  className="
                    pointer-events-none
                    absolute
                    -right-16
                    -top-20
                    h-[190px]
                    w-[230px]
                    rounded-full
                    bg-violet-600/10
                    blur-[60px]
                  "
                />

                <div
                  className="
                    pointer-events-none
                    absolute
                    -bottom-24
                    -left-20
                    h-[200px]
                    w-[260px]
                    rounded-full
                    bg-fuchsia-500/[0.06]
                    blur-[70px]
                  "
                />

                {/* IMAGE */}

                <div
                  className="
                    relative
                    h-48
                    w-full
                    overflow-hidden
                    border-b
                    border-white/[0.07]
                    bg-black
                  "
                >
                  <img
                    src={n.image}
                    alt={n.title}
                    loading="lazy"
                    className="
                      h-full
                      w-full
                      object-cover
                    "
                  />

                  <div
                    className="
                      absolute
                      inset-0
                      bg-gradient-to-t
                      from-black/55
                      via-transparent
                      to-transparent
                    "
                  />

                  <div
                    className="
                      absolute
                      bottom-3
                      left-3
                      rounded-lg
                      border
                      border-white/10
                      bg-black/55
                      px-2.5
                      py-1.5
                      text-[10px]
                      font-semibold
                      text-gray-300
                      backdrop-blur-md
                    "
                  >
                    {formatDateMN(
                      n.createdAt,
                    )}
                  </div>
                </div>

                {/* CONTENT */}

                <div
                  className="
                    relative
                    z-10
                    flex
                    flex-1
                    flex-col
                    p-4
                  "
                >
                  {/* AUTHOR */}

                  <div className="mb-3 flex items-center gap-2">
                    <div
                      className="
                        flex
                        h-7
                        w-7
                        items-center
                        justify-center
                        rounded-full
                        border
                        border-violet-500/20
                        bg-violet-500/10
                        text-[11px]
                        font-extrabold
                        text-violet-300
                      "
                    >
                      {n.author
                        ?.charAt(0)
                        ?.toUpperCase() ||
                        "A"}
                    </div>

                    <span
                      className="
                        text-[11px]
                        font-bold
                        tracking-[0.08em]
                        text-violet-300/80
                      "
                    >
                      {n.author ||
                        "VOLLEYLIVE"}
                    </span>
                  </div>

                  {/* TITLE */}

                  <h2
                    className="
                      line-clamp-2
                      text-[16px]
                      font-extrabold
                      leading-[1.35]
                      tracking-tight
                      text-white
                    "
                  >
                    {n.title}
                  </h2>

                  {/* DESC */}

                  <p
                    className="
                      mt-2
                      line-clamp-3
                      break-words
                      text-[12px]
                      leading-5
                      text-gray-400
                    "
                  >
                    {n.desc}
                  </p>

                  {/* BOTTOM */}

                  <div
                    className="
                      mt-4
                      flex
                      items-center
                      justify-between
                      border-t
                      border-white/[0.06]
                      pt-4
                    "
                  >
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(
                          e,
                        ) => {
                          e.stopPropagation();

                          handleLike(
                            n._id,
                          );
                        }}
                        className={`
                          flex
                          h-8
                          w-8
                          items-center
                          justify-center
                          rounded-xl
                          border
                          transition-all

                          ${
                            liked
                              ? "border-red-500/20 bg-red-500/10 text-red-500"
                              : "border-white/[0.07] bg-white/[0.035] text-gray-400"
                          }
                        `}
                      >
                        <Heart
                          size={16}
                          fill={
                            liked
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>

                      <span className="text-[11px] font-medium text-gray-500">
                        {n.likes ||
                          0}{" "}
                        likes
                      </span>
                    </div>

                    <span
                      className="
                        rounded-lg
                        border
                        border-violet-500/15
                        bg-violet-500/[0.07]
                        px-2.5
                        py-1.5
                        text-[10px]
                        font-bold
                        text-violet-300
                      "
                    >
                      Дэлгэрэнгүй
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* =========================
          FULL SCREEN NEWS
      ========================= */}

      {activePost && (
        <div
          className="
            fixed
            inset-0
            z-[100]
            overflow-y-auto
            bg-black
            text-white
          "
        >
          {/* TOP */}

          <div
            className="
              sticky
              top-0
              z-50
              border-b
              border-white/10
              bg-black/90
              backdrop-blur-xl
            "
          >
            <div
              className="
                flex
                h-14
                items-center
                justify-between
                px-3
              "
            >
              <button
                type="button"
                onClick={() =>
                  setActivePost(null)
                }
                className="
                  flex
                  items-center
                  gap-1
                  text-sm
                  font-semibold
                  text-gray-300
                "
              >
                <ChevronLeft
                  size={22}
                />

                Буцах
              </button>

              <div className="text-sm font-extrabold">
                VolleyLive
              </div>

              <div className="w-[70px]" />
            </div>
          </div>

          {/* CONTENT */}

          <main
            className="
              mx-auto
              px-4
              pb-28
              pt-5
            "
          >
            {/* AUTHOR */}

            <div className="mb-4 flex items-center">
              <div className="flex items-center gap-3">
                <div
                  className="
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-white/20
                    bg-[#121726]
                    text-sm
                    font-bold
                  "
                >
                  {activePost.author
                    ?.charAt(0)
                    ?.toUpperCase() ||
                    "A"}
                </div>

                <div>
                  <div className="text-sm font-bold">
                    {activePost.author ||
                      "VNL Admin"}
                  </div>

                  <div className="text-[11px] text-gray-400">
                    {formatDateMN(
                      activePost.createdAt,
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* TITLE */}

            <h1
              className="
                mb-5
                text-xl
                font-extrabold
                leading-tight
              "
            >
              {activePost.title}
            </h1>

            {/* IMAGE */}

            <div
              className="
                relative
                w-full
                overflow-hidden
                rounded-xl
                border
                border-white/10
                bg-[#0b0f1a]
              "
            >
              <img
                src={
                  activePost.image
                }
                alt={
                  activePost.title
                }
                className="
                  max-h-[650px]
                  w-full
                  bg-black
                  object-contain
                "
              />
            </div>

            {/* LIKE */}

            <div
              className="
                flex
                items-center
                gap-2
                border-b
                border-white/10
                py-4
              "
            >
              <button
                type="button"
                onClick={() =>
                  handleLike(
                    activePost._id,
                  )
                }
                className={
                  likedMap[
                    activePost._id
                  ]
                    ? "text-red-500 scale-110 transition"
                    : "text-gray-400 transition"
                }
              >
                <Heart
                  size={23}
                  fill={
                    likedMap[
                      activePost._id
                    ]
                      ? "currentColor"
                      : "none"
                  }
                />
              </button>

              <span className="text-sm text-gray-400">
                {activePost.likes ||
                  0}{" "}
                likes
              </span>
            </div>

            {/* DESCRIPTION */}

            <div
              className="
                whitespace-pre-line
                break-words
                pt-5
                text-[15px]
                leading-7
                text-gray-200
              "
            >
              {activePost.desc}
            </div>
          </main>
        </div>
      )}
    </>
  );
}

/* =========================
   LOADER
========================= */

function NewsLoader() {
  return (
    <div className="py-16">
      <div
        className="
          mx-auto
          h-10
          w-10
          animate-spin
          rounded-full
          border-[3px]
          border-white/10
          border-t-violet-500
        "
      />

      <div className="mt-3 text-center text-xs text-gray-500">
        Мэдээ ачаалж байна...
      </div>
    </div>
  );
}