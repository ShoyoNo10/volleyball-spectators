import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { apiUrl } from "../lib/api";

/* ================= TYPES ================= */

type SetScore = {
  teamA: number;
  teamB: number;
};

interface Player {
  name: string;
  number: number;

  attack: number;
  block: number;
  serve: number;

  defense: number;
  set: number;
}

interface TeamBlock {
  teamName: string;

  stats: {
    attack: number;
    block: number;
    serve: number;
    error?: number;
  };

  players: Player[];
}

interface GameStats {
  teamA: TeamBlock;
  teamB: TeamBlock;
}

interface Game {
  _id: string;

  date: string;
  time: string;

  week?: string;
  description?: string;

  gender?: "men" | "women";

  finished?: boolean;

  score?: {
    a: number;
    b: number;
  };

  sets?: Array<string | SetScore>;

  teamA: {
    name: string;
    logo: string;
  };

  teamB: {
    name: string;
    logo: string;
  };
}

interface GamePhoto {
  _id: string;
  imageUrl: string;
}

type ScoreVariant =
  | "win"
  | "lose"
  | "tie";

type ActiveTab =
  | "general"
  | "players"
  | "photos";

/* ================= HELPERS ================= */

function total(p: Player) {
  return (
    Number(p.attack ?? 0) +
    Number(p.block ?? 0) +
    Number(p.serve ?? 0)
  );
}

function topScorers(
  players: Player[],
  take = 2,
) {
  return [...(players ?? [])]
    .sort(
      (a, b) =>
        total(b) - total(a),
    )
    .slice(0, take);
}

function compareVariant(
  self: number,
  other: number,
): ScoreVariant {
  if (self > other) {
    return "win";
  }

  if (self < other) {
    return "lose";
  }

  return "tie";
}

function ScorePill({
  value,
  variant,
}: {
  value: number;
  variant: ScoreVariant;
}) {
  const cls =
    variant === "win"
      ? "text-red-500"
      : variant === "tie"
        ? "text-white"
        : "text-gray-400";

  return (
    <div
      className="
        w-[50px]
        h-[40px]
        rounded-xl
        bg-white/5
        border
        border-white/10
        flex
        items-center
        justify-center
      "
    >
      <span
        className={`
          text-[18px]
          font-extrabold
          tabular-nums
          ${cls}
        `}
      >
        {value}
      </span>
    </div>
  );
}

const MN_DAYS = [
  "Ням",
  "Даваа",
  "Мягмар",
  "Лхагва",
  "Пүрэв",
  "Баасан",
  "Бямба",
];

const MN_MONTHS = [
  "1-р сар",
  "2-р сар",
  "3-р сар",
  "4-р сар",
  "5-р сар",
  "6-р сар",
  "7-р сар",
  "8-р сар",
  "9-р сар",
  "10-р сар",
  "11-р сар",
  "12-р сар",
];

function toDateSafe(
  dateStr?: string,
) {
  if (!dateStr) {
    return null;
  }

  const d =
    new Date(dateStr);

  return Number.isNaN(
    d.getTime(),
  )
    ? null
    : d;
}

function pad2(n: number) {
  return String(n).padStart(
    2,
    "0",
  );
}

function formatMNDateLine(
  dateStr?: string,
) {
  const d =
    toDateSafe(dateStr);

  if (!d) {
    return {
      full: "—",
      day: "—",
    };
  }

  const dayName =
    MN_DAYS[d.getDay()];

  const dd =
    pad2(d.getDate());

  const mm =
    MN_MONTHS[
      d.getMonth()
    ];

  const yyyy =
    d.getFullYear();

  return {
    day: dayName,
    full: `${mm} ${dd} ${yyyy}`,
  };
}

function normalizeSets(
  sets?: Array<
    string | SetScore
  >,
): string[] {
  if (!Array.isArray(sets)) {
    return [];
  }

  return sets
    .map((x) => {
      if (
        typeof x ===
          "object" &&
        x !== null
      ) {
        return `${x.teamA}-${x.teamB}`;
      }

      return String(x)
        .replace(":", "-")
        .replace("–", "-")
        .trim();
    })
    .filter((s) => {
      const cleaned =
        s.replace(/\s+/g, "");

      return /^\d+-\d+$/.test(
        cleaned,
      );
    });
}

/* ================= PAGE ================= */

export default function GameDetailPage() {
  const { gameId } =
    useParams<{
      gameId: string;
    }>();

  const [stats, setStats] =
    useState<GameStats | null>(
      null,
    );

  const [
    gameInfo,
    setGameInfo,
  ] = useState<Game | null>(
    null,
  );

  const [
    activeTeam,
    setActiveTeam,
  ] = useState<"A" | "B">(
    "A",
  );

  const [
    activeTab,
    setActiveTab,
  ] =
    useState<ActiveTab>(
      "general",
    );

  const [photos, setPhotos] =
    useState<GamePhoto[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /* ================= LOAD ================= */

  useEffect(() => {
    if (!gameId) {
      setLoading(false);
      setError(
        "Game ID олдсонгүй",
      );
      return;
    }

    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const [
          statsRes,
          scheduleRes,
          photosRes,
        ] = await Promise.all([
          fetch(
            apiUrl(
              `/api/game-stats?gameId=${encodeURIComponent(
                gameId!,
              )}`,
            ),
            {
              method: "GET",
              cache: "no-store",
            },
          ),

          fetch(
            apiUrl(
              "/api/schedule",
            ),
            {
              method: "GET",
              cache: "no-store",
            },
          ),

          fetch(
            apiUrl(
              `/api/game-photos?gameId=${encodeURIComponent(
                gameId!,
              )}`,
            ),
            {
              method: "GET",
              cache: "no-store",
            },
          ),
        ]);

        if (!statsRes.ok) {
          throw new Error(
            `Game stats API: ${statsRes.status}`,
          );
        }

        if (!scheduleRes.ok) {
          throw new Error(
            `Schedule API: ${scheduleRes.status}`,
          );
        }

        const statsData =
          (await statsRes.json()) as GameStats;

        const scheduleData =
          (await scheduleRes.json()) as Game[];

        let photosData:
          | GamePhoto[]
          | unknown = [];

        if (photosRes.ok) {
          photosData =
            await photosRes.json();
        }

        if (cancelled) {
          return;
        }

        const found =
          Array.isArray(
            scheduleData,
          )
            ? scheduleData.find(
                (game) =>
                  game._id ===
                  gameId,
              )
            : undefined;

        if (!found) {
          throw new Error(
            "Game олдсонгүй",
          );
        }

        setStats(statsData);
        setGameInfo(found);

        setPhotos(
          Array.isArray(
            photosData,
          )
            ? (photosData as GamePhoto[])
            : [],
        );
      } catch (err) {
        console.error(
          "GAME DETAIL LOAD ERROR:",
          err,
        );

        if (!cancelled) {
          setStats(null);
          setGameInfo(null);

          setError(
            "Тоглолтын мэдээлэл авахад алдаа гарлаа",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [gameId]);

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <div
        className="
          min-h-screen
          flex
          flex-col
          items-center
          justify-center
          text-gray-500
          bg-black
        "
      >
        <div
          className="
            w-9
            h-9
            rounded-full
            border-[3px]
            border-white/10
            border-t-red-500
            animate-spin
          "
        />

        <div className="mt-3 text-xs">
          Тоглолт ачаалж байна...
        </div>
      </div>
    );
  }

  /* ================= ERROR ================= */

  if (
    error ||
    !stats ||
    !gameInfo
  ) {
    return (
      <div
        className="
          min-h-screen
          flex
          items-center
          justify-center
          text-red-400
          bg-black
          px-6
          text-center
        "
      >
        {error ||
          "Тоглолтын мэдээлэл олдсонгүй"}
      </div>
    );
  }

  const team =
    activeTeam === "A"
      ? stats.teamA
      : stats.teamB;

  const sets =
    normalizeSets(
      gameInfo.sets,
    );

  /* ================= RENDER ================= */

  return (
    <div
      className="
        max-w-md
        mx-auto
        min-h-screen
        bg-gradient-to-b
        from-[#0b0f1a]
        to-black
        text-white
        pb-24
      "
    >
      {/* =================================================
          SCHEDULE CARD
      ================================================= */}

      <div className="pt-3 px-3">
        <div
          className="
            rounded-2xl
            overflow-hidden
            border
            border-white/10
            bg-[#0b0f1a]
          "
        >
          <div className="relative p-4">
            <div
              className="
                absolute
                inset-0
                opacity-60
                bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.06),transparent_55%)]
              "
            />

            <div className="relative">
              {/* TITLE */}

              <div className="text-center">
                <div
                  className="
                    text-[12px]
                    font-extrabold
                    tracking-wide
                    text-gray-100
                  "
                >
                  {gameInfo.week ||
                    "—"}

                  {gameInfo.gender
                    ? ` • ${
                        gameInfo.gender ===
                        "men"
                          ? "ЭРЭГТЭЙ"
                          : "ЭМЭГТЭЙ"
                      }`
                    : ""}
                </div>

                {gameInfo.description ? (
                  <div
                    className="
                      mt-1
                      text-[11px]
                      text-gray-400
                    "
                  >
                    {
                      gameInfo.description
                    }
                  </div>
                ) : null}
              </div>

              {/* MATCH */}

              <div className="mt-4">
                {gameInfo.finished ? (
                  <>
                    <div
                      className="
                        grid
                        grid-cols-[1fr_auto_1fr]
                        items-center
                        gap-4
                      "
                    >
                      {/* TEAM A */}

                      <div className="flex flex-col items-center gap-2 min-w-0">
                        <img
                          src={
                            gameInfo
                              .teamA
                              .logo
                          }
                          alt={
                            gameInfo
                              .teamA
                              .name
                          }
                          className="
                            w-14
                            h-10
                            rounded-md
                            border
                            border-white/10
                            bg-black
                            object-cover
                          "
                        />

                        <div
                          className="
                            text-[13px]
                            font-extrabold
                            text-white
                            truncate
                            max-w-[110px]
                            text-center
                          "
                        >
                          {
                            gameInfo
                              .teamA
                              .name
                          }
                        </div>
                      </div>

                      {/* SCORE */}

                      <div
                        className="
                          px-4
                          py-2
                          rounded-xl
                          bg-black/70
                          border
                          border-white/10
                          flex
                          items-center
                          gap-3
                        "
                      >
                        <span className="text-2xl font-extrabold text-white tabular-nums">
                          {gameInfo
                            .score
                            ?.a ?? 0}
                        </span>

                        <span className="text-gray-300 font-extrabold text-xl">
                          :
                        </span>

                        <span className="text-2xl font-extrabold text-white tabular-nums">
                          {gameInfo
                            .score
                            ?.b ?? 0}
                        </span>
                      </div>

                      {/* TEAM B */}

                      <div className="flex flex-col items-center gap-2 min-w-0">
                        <img
                          src={
                            gameInfo
                              .teamB
                              .logo
                          }
                          alt={
                            gameInfo
                              .teamB
                              .name
                          }
                          className="
                            w-14
                            h-10
                            rounded-md
                            border
                            border-white/10
                            bg-black
                            object-cover
                          "
                        />

                        <div
                          className="
                            text-[13px]
                            font-extrabold
                            text-white
                            truncate
                            max-w-[110px]
                            text-center
                          "
                        >
                          {
                            gameInfo
                              .teamB
                              .name
                          }
                        </div>
                      </div>
                    </div>

                    {/* SETS */}

                    {sets.length >
                      0 && (
                      <div
                        className="
                          mt-3
                          flex
                          justify-center
                          gap-6
                          text-[12px]
                          font-semibold
                          text-gray-300
                          tabular-nums
                        "
                      >
                        {sets.map(
                          (
                            set,
                            index,
                          ) => (
                            <span
                              key={
                                index
                              }
                            >
                              {set}
                            </span>
                          ),
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div
                      className="
                        grid
                        grid-cols-[1fr_auto_1fr]
                        items-center
                        gap-4
                      "
                    >
                      {/* TEAM A */}

                      <div className="flex flex-col items-center gap-2 min-w-0">
                        <img
                          src={
                            gameInfo
                              .teamA
                              .logo
                          }
                          alt={
                            gameInfo
                              .teamA
                              .name
                          }
                          className="
                            w-14
                            h-10
                            rounded-md
                            border
                            border-white/10
                            bg-black
                            object-cover
                          "
                        />

                        <div
                          className="
                            text-[13px]
                            font-extrabold
                            text-white
                            truncate
                            max-w-[110px]
                            text-center
                          "
                        >
                          {
                            gameInfo
                              .teamA
                              .name
                          }
                        </div>
                      </div>

                      {/* DATE / TIME */}

                      <div className="text-center">
                        {(() => {
                          const d =
                            formatMNDateLine(
                              gameInfo.date,
                            );

                          return (
                            <>
                              <div className="text-[11px] font-extrabold text-white">
                                {
                                  d.day
                                }
                              </div>

                              <div className="text-[11px] font-extrabold text-white whitespace-nowrap">
                                {
                                  d.full
                                }
                              </div>

                              <div className="mt-1 text-[16px] text-gray-400 tracking-widest">
                                VS
                              </div>

                              <div className="mt-2 text-[28px] font-extrabold text-white tabular-nums">
                                <div className="text-xs text-gray-400">
                                  Эхлэх
                                  цаг
                                </div>

                                {
                                  gameInfo.time
                                }
                              </div>
                            </>
                          );
                        })()}
                      </div>

                      {/* TEAM B */}

                      <div className="flex flex-col items-center gap-2 min-w-0">
                        <img
                          src={
                            gameInfo
                              .teamB
                              .logo
                          }
                          alt={
                            gameInfo
                              .teamB
                              .name
                          }
                          className="
                            w-14
                            h-10
                            rounded-md
                            border
                            border-white/10
                            bg-black
                            object-cover
                          "
                        />

                        <div
                          className="
                            text-[13px]
                            font-extrabold
                            text-white
                            truncate
                            max-w-[110px]
                            text-center
                          "
                        >
                          {
                            gameInfo
                              .teamB
                              .name
                          }
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================
          TABS
      ================================================= */}

      <div
        className="
          sticky
          top-0
          z-10
          px-4
          pt-4
          pb-3
          bg-[#0b0f1a]/95
          backdrop-blur
          border-b
          border-white/10
        "
      >
        <div
          className="
            flex
            bg-[#121726]
            rounded-xl
            p-1
          "
        >
          {(
            [
              "general",
              "players",
              "photos",
            ] as ActiveTab[]
          ).map((t) => (
            <button
              type="button"
              key={t}
              onClick={() =>
                setActiveTab(t)
              }
              className={`
                flex-1
                py-2
                rounded-lg
                text-xs
                font-bold
                tracking-wide
                transition
                active:scale-[0.97]

                ${
                  activeTab ===
                  t
                    ? "bg-black text-white shadow"
                    : "text-gray-400"
                }
              `}
            >
              {t === "general"
                ? "ЕРӨНХИЙ"
                : t ===
                    "players"
                  ? "ТОГЛОГЧИД"
                  : "ЗУРАГ"}
            </button>
          ))}
        </div>

        {/* TEAM SWITCH */}

        {activeTab ===
          "players" && (
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() =>
                setActiveTeam(
                  "A",
                )
              }
              className={`
                flex-1
                py-1.5
                rounded-lg
                text-[11px]
                font-bold
                tracking-wide
                transition

                ${
                  activeTeam ===
                  "A"
                    ? "bg-[#1c2338] text-white"
                    : "bg-[#121726] text-gray-400"
                }
              `}
            >
              {
                gameInfo.teamA
                  .name
              }
            </button>

            <button
              type="button"
              onClick={() =>
                setActiveTeam(
                  "B",
                )
              }
              className={`
                flex-1
                py-1.5
                rounded-lg
                text-[11px]
                font-bold
                tracking-wide
                transition

                ${
                  activeTeam ===
                  "B"
                    ? "bg-[#1c2338] text-white"
                    : "bg-[#121726] text-gray-400"
                }
              `}
            >
              {
                gameInfo.teamB
                  .name
              }
            </button>
          </div>
        )}
      </div>

      {/* =================================================
          CONTENT
      ================================================= */}

      <div className="px-3 py-3 space-y-3">
        {/* =================================================
            GENERAL
        ================================================= */}

        {activeTab ===
          "general" && (
          <div
            className="
              bg-[#121726]
              rounded-xl
              p-4
              border
              border-white/10
            "
          >
            {/* MATCH HEADER */}

            <div
              className="
                flex
                items-center
                justify-center
                gap-4
                mb-4
              "
            >
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={
                    gameInfo
                      .teamA.logo
                  }
                  alt={
                    gameInfo
                      .teamA.name
                  }
                  className="
                    w-[35px]
                    h-10
                    rounded-md
                    border
                    border-white/10
                    bg-black
                    object-cover
                  "
                />

                <span className="font-bold text-sm tracking-wide truncate">
                  {
                    gameInfo
                      .teamA.name
                  }
                </span>
              </div>

              <span className="text-gray-400 text-[18px] font-bold">
                -
              </span>

              <div className="flex items-center gap-2 min-w-0">
                <span className="font-bold text-sm tracking-wide truncate">
                  {
                    gameInfo
                      .teamB.name
                  }
                </span>

                <img
                  src={
                    gameInfo
                      .teamB.logo
                  }
                  alt={
                    gameInfo
                      .teamB.name
                  }
                  className="
                    w-[35px]
                    h-10
                    rounded-md
                    border
                    border-white/10
                    bg-black
                    object-cover
                  "
                />
              </div>
            </div>

            {/* STATS */}

            <div className="space-y-2">
              {[
                {
                  key: "attack",
                  label:
                    "ДОВТОЛГОО",
                  a:
                    stats.teamA
                      .stats
                      .attack,
                  b:
                    stats.teamB
                      .stats
                      .attack,
                },

                {
                  key: "block",
                  label: "ХААЛТ",
                  a:
                    stats.teamA
                      .stats
                      .block,
                  b:
                    stats.teamB
                      .stats
                      .block,
                },

                {
                  key: "serve",
                  label:
                    "ДАВУУЛАЛТ",
                  a:
                    stats.teamA
                      .stats
                      .serve,
                  b:
                    stats.teamB
                      .stats
                      .serve,
                },

                {
                  key: "error",
                  label: "АЛДАА",
                  a:
                    stats.teamA
                      .stats
                      .error ??
                    0,
                  b:
                    stats.teamB
                      .stats
                      .error ??
                    0,
                },
              ].map((row) => {
                const aWin =
                  row.a >
                  row.b;

                const bWin =
                  row.b >
                  row.a;

                return (
                  <div
                    key={
                      row.key
                    }
                    className="
                      grid
                      grid-cols-[1fr_2fr_1fr]
                      items-center
                      bg-black
                      rounded-lg
                      border
                      border-white/10
                      px-3
                      py-2
                    "
                  >
                    <div
                      className={`
                        text-center
                        font-bold

                        ${
                          aWin
                            ? "text-yellow-400"
                            : "text-gray-300"
                        }
                      `}
                    >
                      {row.a}
                    </div>

                    <div
                      className="
                        text-center
                        text-[10px]
                        font-bold
                        tracking-widest
                        text-gray-400
                      "
                    >
                      {
                        row.label
                      }
                    </div>

                    <div
                      className={`
                        text-center
                        font-bold

                        ${
                          bWin
                            ? "text-yellow-400"
                            : "text-gray-300"
                        }
                      `}
                    >
                      {row.b}
                    </div>
                  </div>
                );
              })}

              {/* TOTAL */}

              {(() => {
                const aTotal =
                  Number(
                    stats.teamA
                      .stats
                      .attack ??
                      0,
                  ) +
                  Number(
                    stats.teamA
                      .stats
                      .block ??
                      0,
                  ) +
                  Number(
                    stats.teamA
                      .stats
                      .serve ??
                      0,
                  ) +
                  Number(
                    stats.teamA
                      .stats
                      .error ??
                      0,
                  );

                const bTotal =
                  Number(
                    stats.teamB
                      .stats
                      .attack ??
                      0,
                  ) +
                  Number(
                    stats.teamB
                      .stats
                      .block ??
                      0,
                  ) +
                  Number(
                    stats.teamB
                      .stats
                      .serve ??
                      0,
                  ) +
                  Number(
                    stats.teamB
                      .stats
                      .error ??
                      0,
                  );

                const aWin =
                  aTotal >
                  bTotal;

                const bWin =
                  bTotal >
                  aTotal;

                return (
                  <div
                    className="
                      grid
                      grid-cols-[1fr_2fr_1fr]
                      items-center
                      bg-black
                      rounded-lg
                      border
                      border-yellow-400/40
                      px-3
                      py-2
                    "
                  >
                    <div
                      className={`
                        text-center
                        font-bold

                        ${
                          aWin
                            ? "text-yellow-400"
                            : "text-gray-300"
                        }
                      `}
                    >
                      {aTotal}
                    </div>

                    <div
                      className="
                        text-center
                        text-[10px]
                        font-bold
                        tracking-widest
                        text-yellow-400
                      "
                    >
                      НИЙТ ОНОО
                    </div>

                    <div
                      className={`
                        text-center
                        font-bold

                        ${
                          bWin
                            ? "text-yellow-400"
                            : "text-gray-300"
                        }
                      `}
                    >
                      {bTotal}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* BEST SCORERS */}

            {(() => {
              const aTop =
                topScorers(
                  stats.teamA
                    .players ??
                    [],
                  2,
                );

              const bTop =
                topScorers(
                  stats.teamB
                    .players ??
                    [],
                  2,
                );

              const rows =
                Array.from(
                  {
                    length:
                      Math.max(
                        aTop.length,
                        bTop.length,
                      ),
                  },
                  (_, i) => ({
                    a: aTop[i],
                    b: bTop[i],
                  }),
                );

              return (
                <div className="mt-4 pt-4 border-t border-white/10 mb-8">
                  <div className="text-center text-[14px] font-extrabold tracking-wide">
                    Онооны
                    шилдэгүүд
                  </div>

                  {rows.length ===
                  0 ? (
                    <div className="mt-4 text-center text-xs text-gray-500">
                      Тоглогчийн
                      мэдээлэл
                      байхгүй
                    </div>
                  ) : (
                    <div className="mt-3 space-y-3">
                      {rows.map(
                        (
                          row,
                          index,
                        ) => {
                          const aScore =
                            row.a
                              ? total(
                                  row.a,
                                )
                              : 0;

                          const bScore =
                            row.b
                              ? total(
                                  row.b,
                                )
                              : 0;

                          const aVar =
                            compareVariant(
                              aScore,
                              bScore,
                            );

                          const bVar =
                            compareVariant(
                              bScore,
                              aScore,
                            );

                          return (
                            <div
                              key={
                                index
                              }
                              className="
                                grid
                                grid-cols-[1fr_auto_auto_1fr]
                                items-center
                                gap-3
                              "
                            >
                              <div className="text-center font-bold text-xs min-w-0">
                                {row.a ? (
                                  <span className="line-clamp-2">
                                    {
                                      row
                                        .a
                                        .name
                                    }
                                  </span>
                                ) : (
                                  <span className="text-gray-500">
                                    —
                                  </span>
                                )}
                              </div>

                              <ScorePill
                                value={
                                  aScore
                                }
                                variant={
                                  aVar
                                }
                              />

                              <ScorePill
                                value={
                                  bScore
                                }
                                variant={
                                  bVar
                                }
                              />

                              <div className="text-center font-bold text-xs min-w-0">
                                {row.b ? (
                                  <span className="line-clamp-2">
                                    {
                                      row
                                        .b
                                        .name
                                    }
                                  </span>
                                ) : (
                                  <span className="text-gray-500">
                                    —
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        },
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* =================================================
            PLAYERS
        ================================================= */}

        {activeTab ===
          "players" && (
          <div
            className="
              bg-[#121726]
              rounded-xl
              overflow-hidden
              border
              border-white/10
              mb-8
            "
          >
            {/* HEADER */}

            <div
              className="
                grid
                grid-cols-[0.8fr_2fr_1fr_1fr_1fr_1fr_1fr_1fr]
                px-1
                py-2
                text-[10px]
                font-bold
                text-gray-400
                border-b
                border-white/10
                tracking-wide
              "
            >
              <span className="text-center">
                #
              </span>

              <span>
                ТОГЛОГЧ
              </span>

              <span className="text-center">
                ОНОО
              </span>

              <span className="text-center">
                ДОВ
              </span>

              <span className="text-center">
                ХАА
              </span>

              <span className="text-center">
                ДАВ
              </span>

              <span className="text-center">
                ХАМ
              </span>

              <span className="text-center">
                ХОЛ
              </span>
            </div>

            {[...(team.players ?? [])]
              .sort(
                (a, b) =>
                  total(b) -
                  total(a),
              )
              .map(
                (
                  player,
                  index,
                ) => (
                  <div
                    key={`${player.number}-${player.name}-${index}`}
                    className="
                      grid
                      grid-cols-[0.8fr_2fr_1fr_1fr_1fr_1fr_1fr_1fr]
                      px-1
                      py-2
                      text-xs
                      bg-gradient-to-r
                      from-[#020617]
                      to-[#051a3a]
                      mb-1
                      border-b
                      border-white/5
                    "
                  >
                    <div className="text-center text-gray-400">
                      {
                        player.number
                      }
                    </div>

                    <div className="font-semibold truncate">
                      {
                        player.name
                      }
                    </div>

                    <div className="text-center font-bold">
                      {total(
                        player,
                      )}
                    </div>

                    <div className="text-center">
                      {player.attack ??
                        0}
                    </div>

                    <div className="text-center">
                      {player.block ??
                        0}
                    </div>

                    <div className="text-center">
                      {player.serve ??
                        0}
                    </div>

                    <div className="text-center">
                      {player.defense ??
                        0}
                    </div>

                    <div className="text-center">
                      {player.set ??
                        0}
                    </div>
                  </div>
                ),
              )}
          </div>
        )}

        {/* =================================================
            PHOTOS
        ================================================= */}

        {activeTab ===
          "photos" && (
          <div className="space-y-3 mb-8">
            {photos.length ===
            0 ? (
              <div
                className="
                  rounded-xl
                  bg-[#121726]
                  border
                  border-white/10
                  p-6
                  text-center
                  text-gray-400
                  text-sm
                "
              >
                Зураг байхгүй
                байна
              </div>
            ) : (
              photos.map(
                (photo) => (
                  <div
                    key={
                      photo._id
                    }
                    className="
                      overflow-hidden
                      rounded-2xl
                      border
                      border-white/10
                      bg-[#121726]
                    "
                  >
                    <div className="w-full h-[220px] bg-black">
                      <img
                        src={
                          photo.imageUrl
                        }
                        alt="game photo"
                        loading="lazy"
                        className="
                          w-full
                          h-full
                          object-cover
                        "
                      />
                    </div>
                  </div>
                ),
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}