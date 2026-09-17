import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { Info } from "lucide-react";

import { apiUrl } from "../lib/api";

type Gender =
  | "men"
  | "women";

interface Standing {
  _id: string;

  gender: Gender;

  teamName: string;
  teamCode: string;

  logo: string;

  played: number;
  won: number;
  lost: number;

  points: number;

  setText: string;
}

export default function StandingsPage() {
  const COLS =
    "grid-cols-[0.55fr_2.7fr_0.8fr_0.8fr_0.8fr_1.5fr_0.9fr]";

  const [
    showInfo,
    setShowInfo,
  ] =
    useState(false);

  const [
    data,
    setData,
  ] =
    useState<Standing[]>(
      [],
    );

  const [
    tab,
    setTab,
  ] =
    useState<Gender>(
      "men",
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    error,
    setError,
  ] =
    useState("");

  /* =========================================================
     LOAD STANDINGS
  ========================================================= */

  useEffect(() => {
    let cancelled =
      false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const response =
          await fetch(
            apiUrl(
              "/api/standings",
            ),
            {
              method: "GET",
              cache: "no-store",
            },
          );

        if (!response.ok) {
          throw new Error(
            `Standings API ${response.status}`,
          );
        }

        const result =
          await response.json();

        if (cancelled) {
          return;
        }

        setData(
          Array.isArray(result)
            ? result
            : [],
        );
      } catch (err) {
        console.error(
          "Standings fetch error:",
          err,
        );

        if (!cancelled) {
          setData([]);

          setError(
            "Хүснэгтийн мэдээлэл авахад алдаа гарлаа",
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
  }, []);

  /* =========================================================
     SET PARSER
  ========================================================= */

  const parseSet = (
    setText?: string,
  ) => {
    if (!setText) {
      return {
        won: 0,
        lost: 0,
        diff: 0,
      };
    }

    const [
      won,
      lost,
    ] =
      setText
        .split("-")
        .map((x) =>
          Number(
            x.trim(),
          ),
        );

    return {
      won:
        won || 0,

      lost:
        lost || 0,

      diff:
        (won || 0) -
        (lost || 0),
    };
  };

  /* =========================================================
     FILTER + RANK
  ========================================================= */

  const filtered =
    useMemo(() => {
      const arr =
        data.filter(
          (team) =>
            team.gender ===
            tab,
        );

      /*
        Бүх баг 0 оноотой үед
        API / Mongo дарааллыг хэвээр үлдээнэ.
      */

      const allZero =
        arr.length > 0 &&
        arr.every(
          (team) =>
            (team.points ??
              0) === 0,
        );

      if (allZero) {
        return arr;
      }

      return [
        ...arr,
      ].sort(
        (a, b) => {
          /* 1. PTS */

          if (
            b.points !==
            a.points
          ) {
            return (
              b.points -
              a.points
            );
          }

          /* 2. W */

          if (
            b.won !==
            a.won
          ) {
            return (
              b.won -
              a.won
            );
          }

          /* 3. L — бага нь дээр */

          if (
            a.lost !==
            b.lost
          ) {
            return (
              a.lost -
              b.lost
            );
          }

          /* 4. SET */

          const setA =
            parseSet(
              a.setText,
            );

          const setB =
            parseSet(
              b.setText,
            );

          if (
            setB.diff !==
            setA.diff
          ) {
            return (
              setB.diff -
              setA.diff
            );
          }

          if (
            setB.won !==
            setA.won
          ) {
            return (
              setB.won -
              setA.won
            );
          }

          /* 5. PLAYED */

          return (
            a.played -
            b.played
          );
        },
      );
    }, [
      data,
      tab,
    ]);

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div
      className="
        min-h-screen
        bg-black
        text-white
        pb-28
      "
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div
        className="
          sticky
          top-0
          z-20
          bg-black/90
          backdrop-blur
          border-b
          border-white/10
        "
      >
        <div
          className="
            max-w-md
            mx-auto
            px-4
            py-4
            space-y-3
          "
        >
          <div
            className="
              flex
              items-end
              justify-between
              gap-3
            "
          >
            {/* TITLE */}

            <div>
              <div
                className="
                  text-[10px]
                  text-gray-400
                  tracking-widest
                "
              >
                STANDINGS
              </div>

              <div
                className="
                  text-lg
                  font-extrabold
                "
              >
                Хүснэгт
              </div>
            </div>

            {/* =================================================
                GENDER TOGGLE
            ================================================= */}

            <div
              className="
                flex
                bg-black
                border
                border-white/10
                rounded-full
                p-1
                w-[210px]
                shrink-0
              "
            >
              {(
                [
                  "men",
                  "women",
                ] as const
              ).map(
                (gender) => {
                  const active =
                    tab ===
                    gender;

                  return (
                    <button
                      type="button"
                      key={
                        gender
                      }
                      onClick={() =>
                        setTab(
                          gender,
                        )
                      }
                      className={`
                        flex-1
                        py-2
                        rounded-full
                        text-[10px]
                        font-extrabold
                        transition-all
                        active:scale-[0.97]

                        ${
                          active
                            ? "bg-white text-black"
                            : "bg-transparent text-gray-400"
                        }
                      `}
                    >
                      {gender ===
                      "men"
                        ? "ЭРЭГТЭЙ"
                        : "ЭМЭГТЭЙ"}
                    </button>
                  );
                },
              )}
            </div>
          </div>

          {/* =================================================
              INFO
          ================================================= */}

          <div className="flex items-center">
            <button
              type="button"
              onClick={() =>
                setShowInfo(
                  true,
                )
              }
              className="
                flex
                items-center
                justify-center
                gap-1
                text-xs
                text-purple-400
                font-bold
                active:opacity-70
              "
            >
              <Info
                size={14}
              />

              Тайлбар
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================
          CONTENT
      ===================================================== */}

      <div
        className="
          px-4
          pt-4
        "
      >
        <div
          className="
            max-w-md
            mx-auto
          "
        >
          <div
            className="
              bg-[#020617]
              overflow-hidden
            "
          >
            {/* =================================================
                TABLE HEADER
            ================================================= */}

            <div
              className={`
                grid
                ${COLS}
                px-3
                py-2
                text-[11px]
                font-extrabold
                text-gray-400
                border-b
                border-white/10
                bg-[#030817]
                items-center
              `}
            >
              <span>
                #
              </span>

              <span>
                Улс
              </span>

              <span className="text-center">
                P
              </span>

              <span className="text-center">
                W
              </span>

              <span className="text-center">
                L
              </span>

              <span className="text-center">
                SET
              </span>

              <span className="text-center">
                PTS
              </span>
            </div>

            {/* =================================================
                LOADING
            ================================================= */}

            {loading ? (
              <div
                className="
                  py-24
                  flex
                  flex-col
                  items-center
                  justify-center
                "
              >
                <div
                  className="
                    w-10
                    h-10
                    rounded-full
                    border-[3px]
                    border-white/10
                    border-t-red-500
                    animate-spin
                  "
                />

                <div
                  className="
                    mt-3
                    text-xs
                    text-gray-500
                  "
                >
                  Хүснэгт
                  ачаалж байна...
                </div>
              </div>
            ) : error ? (
              /* =================================================
                  ERROR
              ================================================= */

              <div
                className="
                  p-8
                  text-center
                  text-red-400
                  text-sm
                "
              >
                {error}
              </div>
            ) : filtered.length ===
              0 ? (
              /* =================================================
                  EMPTY
              ================================================= */

              <div
                className="
                  p-8
                  text-center
                  text-gray-400
                "
              >
                Мэдээлэл алга
              </div>
            ) : (
              /* =================================================
                  TEAMS
              ================================================= */

              <div>
                {filtered.map(
                  (
                    team,
                    index,
                  ) => {
                    const isLast =
                      index ===
                      filtered.length -
                        1;

                    const isTop =
                      index === 0;

                    const isTop7 =
                      index < 7;

                    /*
                      Web дээр Хятад багийг
                      тусгай highlight хийж байгаа.
                    */

                    const isChina =
                      team.teamName ===
                        "Хятад" ||
                      team.teamCode ===
                        "ХЯТАД";

                    const isHighlighted =
                      isTop7 ||
                      isChina;

                    return (
                      <div
                        key={
                          team._id
                        }
                        className={`
                          my-1
                          rounded-xl
                          border
                          overflow-hidden

                          ${
                            isLast
                              ? "border-red-500/50"
                              : isHighlighted
                                ? "border-emerald-500/50"
                                : "border-[#0f2747]"
                          }

                          ${
                            isLast
                              ? "bg-gradient-to-r from-red-950/40 to-[#051a3a]"
                              : isHighlighted
                                ? "bg-gradient-to-r from-emerald-950/40 to-[#051a3a]"
                                : "bg-gradient-to-r from-[#020617] to-[#051a3a]"
                          }
                        `}
                      >
                        <div
                          className={`
                            grid
                            ${COLS}
                            px-3
                            py-3
                            items-center
                            text-sm
                          `}
                        >
                          {/* RANK */}

                          <span
                            className={`
                              font-extrabold

                              ${
                                isLast
                                  ? "text-red-400"
                                  : isHighlighted
                                    ? "text-emerald-400"
                                    : "text-red-500"
                              }

                              ${
                                isTop
                                  ? "font-black"
                                  : ""
                              }
                            `}
                          >
                            {index +
                              1}
                          </span>

                          {/* =================================================
                              TEAM
                          ================================================= */}

                          <div
                            className="
                              flex
                              items-center
                              gap-2
                              min-w-0
                            "
                          >
                            {team.logo ? (
                              <img
                                src={
                                  team.logo
                                }
                                alt={
                                  team.teamName
                                }
                                loading="lazy"
                                className="
                                  w-7
                                  h-7
                                  object-contain
                                  shrink-0
                                  rounded-md
                                  bg-black/30
                                "
                              />
                            ) : (
                              <div
                                className="
                                  w-7
                                  h-7
                                  shrink-0
                                  rounded-md
                                  bg-white/5
                                "
                              />
                            )}

                            <div className="min-w-0">
                              <div
                                className={`
                                  font-extrabold
                                  leading-tight
                                  line-clamp-2

                                  ${
                                    isLast
                                      ? "text-red-100"
                                      : isHighlighted
                                        ? "text-emerald-100"
                                        : "text-white"
                                  }
                                `}
                              >
                                {
                                  team.teamName
                                }
                              </div>
                            </div>
                          </div>

                          {/* PLAYED */}

                          <span
                            className="
                              text-center
                              tabular-nums
                            "
                          >
                            {
                              team.played
                            }
                          </span>

                          {/* WON */}

                          <span
                            className="
                              text-center
                              tabular-nums
                            "
                          >
                            {
                              team.won
                            }
                          </span>

                          {/* LOST */}

                          <span
                            className="
                              text-center
                              tabular-nums
                            "
                          >
                            {
                              team.lost
                            }
                          </span>

                          {/* SET */}

                          <span
                            className="
                              text-center
                              font-bold
                              text-white
                              tabular-nums
                            "
                          >
                            {team.setText ||
                              "-"}
                          </span>

                          {/* POINTS */}

                          <span
                            className="
                              text-center
                              font-extrabold
                              text-cyan-400
                              tabular-nums
                            "
                          >
                            {
                              team.points
                            }
                          </span>
                        </div>
                      </div>
                    );
                  },
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================
          INFO MODAL
      ===================================================== */}

      {showInfo && (
        <div
          className="
            fixed
            inset-0
            z-50
            bg-black/70
            backdrop-blur-sm
            flex
            items-end
            justify-center
            pb-[60px]
          "
          onClick={() =>
            setShowInfo(
              false,
            )
          }
        >
          <div
            className="
              w-full
              max-w-md
              bg-[#020617]
              rounded-t-2xl
              p-5
              border
              border-white/10
              shadow-2xl
            "
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <div
              className="
                text-lg
                font-extrabold
                mb-3
              "
            >
              Тайлбар
            </div>

            <div
              className="
                text-sm
                text-gray-300
                space-y-2
              "
            >
              <div className="flex justify-between">
                <span className="text-gray-500">
                  P
                </span>

                <span>
                  Тоглолт
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">
                  W
                </span>

                <span>
                  Хожил
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">
                  L
                </span>

                <span>
                  Хожигдол
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">
                  SET
                </span>

                <span>
                  Сетийн харьцаа
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">
                  PTS
                </span>

                <span>
                  Оноо
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setShowInfo(
                  false,
                )
              }
              className="
                mt-5
                w-full
                py-3
                rounded-xl
                bg-white/5
                border
                border-white/10
                text-sm
                text-purple-400
                font-bold
                active:scale-[0.98]
              "
            >
              Хаах
            </button>
          </div>
        </div>
      )}
    </div>
  );
}