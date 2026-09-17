import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { apiUrl } from "../lib/api";

type Gender = "men" | "women";

interface Team {
  _id: string;

  gender: Gender;

  teamName: string;
  teamCode: string;

  logo: string;

  score: number;
}

export default function RankingPage() {
  const [data, setData] =
    useState<Team[]>([]);

  const [tab, setTab] =
    useState<Gender>("men");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /* =========================================================
     LOAD RANKING
  ========================================================= */

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          apiUrl("/api/ranking"),
          {
            method: "GET",
            cache: "no-store",
          },
        );

        if (!response.ok) {
          throw new Error(
            `Ranking API ${response.status}`,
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
          "Ranking fetch error:",
          err,
        );

        if (!cancelled) {
          setData([]);

          setError(
            "Ranking мэдээлэл авахад алдаа гарлаа",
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
     FILTER + SORT
  ========================================================= */

  const filtered = useMemo(() => {
    return data
      .filter(
        (team) =>
          team.gender === tab,
      )
      .sort(
        (a, b) =>
          Number(b.score || 0) -
          Number(a.score || 0),
      );
  }, [data, tab]);

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div
      className="
        min-h-screen
        bg-[#050505]
        text-white
        px-4
        pt-4
        pb-28
      "
    >
      <div
        className="
          max-w-sm
          mx-auto
        "
      >
        {/* =====================================================
            TABS
        ===================================================== */}

        <div
          className="
            grid
            grid-cols-2
            gap-2
            mb-4
          "
        >
          {(
            [
              "men",
              "women",
            ] as const
          ).map((gender) => {
            const active =
              tab === gender;

            return (
              <button
                type="button"
                key={gender}
                onClick={() =>
                  setTab(gender)
                }
                className={`
                  rounded-xl
                  py-2.5
                  font-black
                  text-xs
                  border
                  transition-all
                  duration-200
                  active:scale-[0.98]

                  ${
                    active
                      ? `
                        bg-white
                        text-black
                        border-white
                        shadow-[0_0_18px_rgba(163,230,53,0.3)]
                      `
                      : `
                        bg-[#111]
                        text-gray-400
                        border-white/10
                      `
                  }
                `}
              >
                {gender === "men"
                  ? "ЭРЭГТЭЙ"
                  : "ЭМЭГТЭЙ"}
              </button>
            );
          })}
        </div>

        {/* =====================================================
            LIST
        ===================================================== */}

        <div className="space-y-2">
          {/* LOADING */}

          {loading && (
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
                  border-t-lime-400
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
                Ranking ачаалж байна...
              </div>
            </div>
          )}

          {/* ERROR */}

          {!loading && error && (
            <div
              className="
                text-center
                py-16
                text-red-400
                text-xs
              "
            >
              {error}
            </div>
          )}

          {/* TEAMS */}

          {!loading &&
            !error &&
            filtered.map(
              (team, index) => {
                const rank =
                  index + 1;

                return (
                  <div
                    key={team._id}
                    className="
                      relative
                      overflow-hidden
                      rounded-xl
                      bg-[#101010]
                      border
                      border-white/10
                      p-2.5
                      transition-all
                      duration-200
                    "
                  >
                    {/* LEFT RANK COLOR */}

                    <div
                      className={`
                        absolute
                        left-0
                        top-0
                        h-full
                        w-[3px]

                        ${
                          rank === 1
                            ? "bg-yellow-400"
                            : rank === 2
                              ? "bg-gray-300"
                              : rank === 3
                                ? "bg-orange-500"
                                : "bg-lime-400"
                        }
                      `}
                    />

                    <div
                      className="
                        flex
                        items-center
                        gap-2.5
                      "
                    >
                      {/* RANK */}

                      <div
                        className="
                          w-8
                          text-center
                          shrink-0
                        "
                      >
                        <p
                          className={`
                            text-base
                            font-black

                            ${
                              rank === 1
                                ? "text-yellow-400"
                                : rank === 2
                                  ? "text-gray-300"
                                  : rank === 3
                                    ? "text-orange-500"
                                    : "text-lime-400"
                            }
                          `}
                        >
                          #{rank}
                        </p>
                      </div>

                      {/* LOGO */}

                      <div
                        className="
                          w-10
                          h-10
                          rounded-xl
                          bg-white/10
                          border
                          border-white/10
                          flex
                          items-center
                          justify-center
                          overflow-hidden
                          shrink-0
                        "
                      >
                        {team.logo ? (
                          <img
                            src={team.logo}
                            alt={team.teamName}
                            loading="lazy"
                            className="
                              w-8
                              h-8
                              object-contain
                            "
                          />
                        ) : (
                          <span
                            className="
                              text-[10px]
                              font-black
                              text-gray-500
                            "
                          >
                            {team.teamCode?.slice(
                              0,
                              2,
                            )}
                          </span>
                        )}
                      </div>

                      {/* TEAM */}

                      <div
                        className="
                          min-w-0
                          flex-1
                        "
                      >
                        <p
                          className="
                            truncate
                            text-sm
                            font-black
                          "
                        >
                          {team.teamCode}
                        </p>
                      </div>

                      {/* SCORE */}

                      <div
                        className="
                          text-right
                          shrink-0
                        "
                      >
                        <p
                          className="
                            text-[9px]
                            text-gray-500
                            font-bold
                          "
                        >
                          ОНОО
                        </p>

                        <p
                          className="
                            text-base
                            font-black
                            tabular-nums
                          "
                        >
                          {team.score}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              },
            )}

          {/* EMPTY */}

          {!loading &&
            !error &&
            filtered.length === 0 && (
              <div
                className="
                  text-center
                  py-10
                  text-gray-500
                  text-xs
                "
              >
                Одоогоор мэдээлэл алга
              </div>
            )}
        </div>
      </div>
    </div>
  );
}