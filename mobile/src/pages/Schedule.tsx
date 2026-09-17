import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { apiUrl } from "../lib/api";

type Gender = "men" | "women";

interface Game {
  _id: string;

  date: string;
  time: string;

  week?: string;
  description?: string;
  gender?: Gender;

  finished?: boolean;
  liveUrl?: string;

  score?: {
    a: number;
    b: number;
  };

  sets?: string[];

  teamA: {
    name: string;
    logo: string;
  };

  teamB: {
    name: string;
    logo: string;
  };
}

/* ================= HELPERS ================= */

function getMonthLabelMN(
  dateStr: string,
) {
  const d = new Date(dateStr);

  const year =
    d.getFullYear();

  const month =
    d.getMonth() + 1;

  return `${year} оны ${month} сар`;
}

function getWeekLabelMN(
  dateStr: string,
) {
  const d = new Date(dateStr);

  const day =
    d.getDay();

  const map = [
    "Ня",
    "Да",
    "Мя",
    "Лх",
    "Пү",
    "Ба",
    "Бя",
  ];

  return map[day];
}

/* ================= PAGE ================= */

export default function SchedulePage() {
  const navigate =
    useNavigate();

  const [games, setGames] =
    useState<Game[]>([]);

  const [
    selectedDate,
    setSelectedDate,
  ] = useState("");

  const [page, setPage] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /* ================= LOAD ================= */

  useEffect(() => {
    const loadSchedule =
      async () => {
        try {
          setLoading(true);
          setError("");

          const res =
            await fetch(
              apiUrl(
                "/api/schedule",
              ),
              {
                method: "GET",
                cache: "no-store",
              },
            );

          const text =
            await res.text();

          if (!res.ok) {
            throw new Error(
              text ||
                "Schedule API error",
            );
          }

          let data: Game[] = [];

          if (text) {
            const parsed =
              JSON.parse(text);

            data =
              Array.isArray(
                parsed,
              )
                ? parsed
                : [];
          }

          setGames(data);

          const sorted = [
            ...data,
          ].sort(
            (a, b) =>
              new Date(
                a.date,
              ).getTime() -
              new Date(
                b.date,
              ).getTime(),
          );

          const todayStr =
            new Date()
              .toLocaleDateString(
                "sv-SE",
              );

          const nearest =
            sorted.find(
              (game) =>
                game.date >=
                todayStr,
            ) || sorted[0];

          if (nearest) {
            setSelectedDate(
              nearest.date,
            );
          }
        } catch (err) {
          console.error(
            "Schedule fetch error:",
            err,
          );

          setGames([]);

          setError(
            "Хуваарь авахад алдаа гарлаа",
          );
        } finally {
          setLoading(false);
        }
      };

    loadSchedule();
  }, []);

  /* ================= DAYS ================= */

  const days = useMemo(() => {
    const map =
      new Map<
        string,
        Game
      >();

    games.forEach(
      (game) => {
        if (
          !map.has(
            game.date,
          )
        ) {
          map.set(
            game.date,
            game,
          );
        }
      },
    );

    return Array.from(
      map.values(),
    ).sort(
      (a, b) =>
        new Date(
          a.date,
        ).getTime() -
        new Date(
          b.date,
        ).getTime(),
    );
  }, [games]);

  /* ================= PAGINATION ================= */

  const totalPages =
    useMemo(() => {
      return Math.max(
        1,
        Math.ceil(
          days.length / 4,
        ),
      );
    }, [days.length]);

  useEffect(() => {
    if (
      !selectedDate ||
      days.length === 0
    ) {
      return;
    }

    const index =
      days.findIndex(
        (day) =>
          day.date ===
          selectedDate,
      );

    if (index >= 0) {
      setPage(
        Math.floor(
          index / 4,
        ),
      );
    }
  }, [
    selectedDate,
    days,
  ]);

  const pageDays =
    useMemo(() => {
      const start =
        page * 4;

      return days.slice(
        start,
        start + 4,
      );
    }, [days, page]);

  /* ================= FILTER ================= */

  const filteredGames =
    useMemo(
      () =>
        games.filter(
          (game) =>
            game.date ===
            selectedDate,
        ),
      [
        games,
        selectedDate,
      ],
    );

  const monthTitle =
    useMemo(() => {
      if (!selectedDate) {
        return "";
      }

      return getMonthLabelMN(
        selectedDate,
      );
    }, [selectedDate]);

  const canPrev =
    page > 0;

  const canNext =
    page <
    totalPages - 1;

  /* ================= RENDER ================= */

  return (
    <div className="max-w-md mx-auto min-h-screen bg-black pb-24">

      {/* ================= HEADER ================= */}

      <div className="px-4 pt-4 pb-2 sticky top-0 bg-black z-20">

        <div className="flex items-center justify-between">

          <h1 className="text-xl font-bold text-white tracking-wide">
            {monthTitle}
          </h1>

        </div>

        {/* ================= DATE SELECTOR ================= */}

        <div className="flex items-center gap-1 mt-3 pb-2">

          {/* PREVIOUS */}

          <button
            type="button"
            onClick={() => {
              if (canPrev) {
                setPage(
                  (current) =>
                    Math.max(
                      0,
                      current -
                        1,
                    ),
                );
              }
            }}
            disabled={
              !canPrev
            }
            className={`
              border
              border-gray-700
              rounded-md
              p-1.5
              transition

              ${
                canPrev
                  ? "text-gray-200 active:bg-gray-800"
                  : "text-gray-600 opacity-50"
              }
            `}
            aria-label="Previous days"
          >
            <ChevronLeft
              size={16}
            />
          </button>

          {/* DAYS */}

          <div className="flex flex-1 justify-between gap-1">

            {pageDays.map(
              (day) => {
                const isSelected =
                  day.date ===
                  selectedDate;

                return (
                  <button
                    type="button"
                    key={
                      day.date
                    }
                    onClick={() =>
                      setSelectedDate(
                        day.date,
                      )
                    }
                    className={`
                      flex-1
                      px-1
                      py-1.5
                      rounded-lg
                      text-center
                      transition
                      active:scale-[0.96]

                      ${
                        isSelected
                          ? `
                            bg-white
                            text-black
                            border
                            border-gray-300
                          `
                          : `
                            bg-black
                            text-white
                            border
                            border-white/20
                          `
                      }
                    `}
                  >

                    <div className="text-[12px] font-bold leading-none">
                      {new Date(
                        day.date,
                      ).getDate()}
                    </div>

                    <div className="text-[10px] leading-none mt-1">
                      {getWeekLabelMN(
                        day.date,
                      )}
                    </div>

                  </button>
                );
              },
            )}

          </div>

          {/* NEXT */}

          <button
            type="button"
            onClick={() => {
              if (canNext) {
                setPage(
                  (current) =>
                    Math.min(
                      totalPages -
                        1,
                      current +
                        1,
                    ),
                );
              }
            }}
            disabled={
              !canNext
            }
            className={`
              border
              border-gray-700
              rounded-md
              p-1.5
              transition

              ${
                canNext
                  ? "text-gray-200 active:bg-gray-800"
                  : "text-gray-600 opacity-50"
              }
            `}
            aria-label="Next days"
          >
            <ChevronRight
              size={16}
            />
          </button>

        </div>

        {/* PAGE NUMBER */}

        <div className="text-[10px] text-gray-500 text-center">
          {days.length > 0
            ? `${page + 1}/${totalPages}`
            : ""}
        </div>

      </div>

      {/* ================= MATCH LIST ================= */}

      <div className="px-4 mt-4 space-y-3 pb-16">

        {/* LOADING */}

        {loading && (
          <div className="py-20 flex flex-col items-center justify-center">

            <div
              className="
                h-10
                w-10
                animate-spin
                rounded-full
                border-[3px]
                border-white/10
                border-t-red-500
              "
            />

            <div className="mt-3 text-xs text-gray-500">
              Хуваарь ачаалж байна...
            </div>

          </div>
        )}

        {/* ERROR */}

        {!loading &&
          error && (
            <div className="py-10 text-center text-sm text-red-400">
              {error}
            </div>
          )}

        {/* EMPTY */}

        {!loading &&
          !error &&
          filteredGames
            .length === 0 && (
            <div className="text-center text-sm text-gray-500 mt-10">
              Энэ өдөр тоглолт
              байхгүй
            </div>
          )}

        {/* ================= GAMES ================= */}

        {!loading &&
          !error &&
          filteredGames.map(
            (match) => (
              <button
                type="button"
                key={
                  match._id
                }
                onClick={() =>
                  navigate(
                    `/games/${match._id}`,
                  )
                }
                className="
                  block
                  w-full
                  text-left

                  bg-gradient-to-b
                  from-[#0b1220]
                  to-black

                  text-white

                  border
                  border-white/10

                  rounded-2xl

                  shadow-[0_10px_40px_rgba(0,0,0,0.6)]

                  transition

                  active:scale-[0.985]
                "
              >

                <div className="p-4">

                  {/* ================= TOP ================= */}

                  <div className="flex items-start justify-between gap-4">

                    <div className="min-w-0 w-full">

                      <div className="flex items-center justify-between gap-3">

                        {/* GENDER */}

                        <span
                          className="
                            px-2
                            py-0.5
                            text-[11px]
                            font-extrabold
                            rounded
                            bg-white/10
                            text-gray-100
                            border
                            border-white/10
                          "
                        >
                          {(match.gender ??
                            "men"
                          ).toLowerCase() ===
                          "women"
                            ? "ЭМЭГТЭЙ"
                            : "ЭРЭГТЭЙ"}
                        </span>

                        {/* WEEK */}

                        <span className="text-[12px] font-semibold text-gray-100 truncate">
                          {match.week &&
                          match.week
                            .trim()
                            .length >
                            0
                            ? match.week
                            : "Week"}
                        </span>

                      </div>

                      {/* DESCRIPTION */}

                      {match.description ? (
                        <div className="mt-1 text-xs font-bold text-gray-400 line-clamp-1">
                          {
                            match.description
                          }
                        </div>
                      ) : null}

                    </div>

                  </div>

                  {/* ================= MAIN ================= */}

                  <div className="mt-4 grid grid-cols-[1fr_auto] gap-4 items-start">

                    {/* LEFT */}

                    <div className="relative space-y-3 min-w-0 pr-14">

                      {/* UPCOMING TIME */}

                      {!match.finished && (
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 text-right">

                          <div className="text-[10px] text-gray-500 tracking-wide">
                            Эхлэх цаг
                          </div>

                          <div className="text-[25px] font-extrabold text-gray-200 tabular-nums">
                            {
                              match.time
                            }
                          </div>

                        </div>
                      )}

                      {/* TEAM A */}

                      <div className="flex items-center gap-3 min-w-0">

                        <img
                          src={
                            match.teamA
                              .logo
                          }
                          alt={
                            match.teamA
                              .name
                          }
                          loading="lazy"
                          className="
                            w-[34px]
                            h-6
                            shrink-0
                            rounded
                            border
                            border-white/10
                            object-cover
                            bg-black
                          "
                        />

                        <div className="min-w-0">

                          <div className="text-sm font-semibold text-gray-100 truncate">
                            {
                              match.teamA
                                .name
                            }
                          </div>

                        </div>

                      </div>

                      {/* TEAM B */}

                      <div className="flex items-center gap-3 min-w-0">

                        <img
                          src={
                            match.teamB
                              .logo
                          }
                          alt={
                            match.teamB
                              .name
                          }
                          loading="lazy"
                          className="
                            w-[34px]
                            h-6
                            shrink-0
                            rounded
                            border
                            border-white/10
                            object-cover
                            bg-black
                          "
                        />

                        <div className="min-w-0">

                          <div className="text-sm font-semibold text-gray-100 truncate">
                            {
                              match.teamB
                                .name
                            }
                          </div>

                        </div>

                      </div>

                    </div>

                    {/* ================= FINISHED ================= */}

                    {match.finished ? (
                      <div className="shrink-0 flex items-center gap-3">

                        {/* SET SCORES */}

                        {(match.sets
                          ?.length ??
                          0) > 0 ? (
                          <div className="flex flex-col justify-between h-[56px]">

                            {/* TEAM A SETS */}

                            <div className="flex justify-end gap-2 text-[12px] tabular-nums font-normal">

                              {match.sets!.map(
                                (
                                  set,
                                  index,
                                ) => {
                                  const norm =
                                    String(
                                      set,
                                    )
                                      .replace(
                                        ":",
                                        "-",
                                      )
                                      .replace(
                                        "–",
                                        "-",
                                      );

                                  const [
                                    aStr,
                                    bStr,
                                  ] =
                                    norm
                                      .split(
                                        "-",
                                      )
                                      .map(
                                        (
                                          x,
                                        ) =>
                                          x?.trim(),
                                      );

                                  const a =
                                    Number(
                                      aStr,
                                    );

                                  const b =
                                    Number(
                                      bStr,
                                    );

                                  const aWin =
                                    Number.isFinite(
                                      a,
                                    ) &&
                                    Number.isFinite(
                                      b,
                                    )
                                      ? a >
                                        b
                                      : false;

                                  return (
                                    <span
                                      key={
                                        index
                                      }
                                      className={
                                        aWin
                                          ? "text-gray-100"
                                          : "text-gray-500"
                                      }
                                    >
                                      {
                                        aStr
                                      }
                                    </span>
                                  );
                                },
                              )}

                            </div>

                            {/* TEAM B SETS */}

                            <div className="flex justify-end gap-2 text-[12px] tabular-nums font-semibold">

                              {match.sets!.map(
                                (
                                  set,
                                  index,
                                ) => {
                                  const norm =
                                    String(
                                      set,
                                    )
                                      .replace(
                                        ":",
                                        "-",
                                      )
                                      .replace(
                                        "–",
                                        "-",
                                      );

                                  const [
                                    aStr,
                                    bStr,
                                  ] =
                                    norm
                                      .split(
                                        "-",
                                      )
                                      .map(
                                        (
                                          x,
                                        ) =>
                                          x?.trim(),
                                      );

                                  const a =
                                    Number(
                                      aStr,
                                    );

                                  const b =
                                    Number(
                                      bStr,
                                    );

                                  const bWin =
                                    Number.isFinite(
                                      a,
                                    ) &&
                                    Number.isFinite(
                                      b,
                                    )
                                      ? b >
                                        a
                                      : false;

                                  return (
                                    <span
                                      key={
                                        index
                                      }
                                      className={
                                        bWin
                                          ? "text-gray-100"
                                          : "text-gray-500"
                                      }
                                    >
                                      {
                                        bStr
                                      }
                                    </span>
                                  );
                                },
                              )}

                            </div>

                          </div>
                        ) : (
                          <div />
                        )}

                        {/* ================= FINAL SCORE ================= */}

                        {(() => {
                          const scoreA =
                            match.score
                              ?.a ??
                            0;

                          const scoreB =
                            match.score
                              ?.b ??
                            0;

                          const aWin =
                            scoreA >
                            scoreB;

                          const bWin =
                            scoreB >
                            scoreA;

                          return (
                            <div className="text-right flex flex-col justify-center h-[56px]">

                              <div className="flex flex-col items-end gap-3">

                                <div
                                  className={`
                                    text-3xl
                                    font-extrabold
                                    leading-none
                                    tabular-nums

                                    ${
                                      aWin
                                        ? "text-gray-100"
                                        : "text-gray-500"
                                    }
                                  `}
                                >
                                  {
                                    scoreA
                                  }
                                </div>

                                <div
                                  className={`
                                    text-3xl
                                    font-extrabold
                                    leading-none
                                    tabular-nums

                                    ${
                                      bWin
                                        ? "text-gray-100"
                                        : "text-gray-500"
                                    }
                                  `}
                                >
                                  {
                                    scoreB
                                  }
                                </div>

                              </div>

                            </div>
                          );
                        })()}

                      </div>
                    ) : (
                      <div />
                    )}

                  </div>

                </div>

              </button>
            ),
          )}

      </div>

    </div>
  );
}