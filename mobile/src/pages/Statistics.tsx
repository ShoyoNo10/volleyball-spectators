import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import { apiUrl } from "../lib/api";

type Gender =
  | "men"
  | "women";

type CategoryKey =
  | "points"
  | "block"
  | "serve"
  | "set"
  | "defense"
  | "receive";

type Team = {
  _id: string;
  code: string;
  gender: Gender;
};

type Player = {
  _id: string;

  teamId?: string;

  number: number;
  name: string;

  avatarUrl?: string;

  stats?: {
    totalPoints?: number;
    attackPoints?: number;
    blockPoints?: number;
    servePoints?: number;
    attackEfficiency?: number;
    blockSuccess?: number;
  };

  team?: Team;
};

type GenericStat = {
  _id: string;

  gender: Gender;

  playerNumber: number;
  playerName: string;

  avatar?: string;

  teamCode: string;

  score: number;
};

/* =========================================================
   CATEGORIES
========================================================= */

const CATEGORIES: {
  key: CategoryKey;
  label: string;
}[] = [
  {
    key: "points",
    label: "ОНОО",
  },
  {
    key: "receive",
    label: "ДОВТОЛГОО",
  },
  {
    key: "block",
    label: "ХААЛТ",
  },
  {
    key: "serve",
    label: "ДАВУУЛАЛТ",
  },
  {
    key: "set",
    label: "ХОЛБОЛТ",
  },
  {
    key: "defense",
    label: "ХАМГААЛАЛТ",
  },
];

/* =========================================================
   ICONS
========================================================= */

const CATEGORY_IMG: Record<
  CategoryKey,
  string
> = {
  points:
    "/icons/ptslogo.png",

  receive:
    "/icons/attack.png",

  block:
    "/icons/block.png",

  serve:
    "/icons/serve.png",

  set:
    "/icons/set.png",

  defense:
    "/icons/defense.png",
};

/* =========================================================
   PLAYER STAT FIELD
========================================================= */

const SCORE_FIELD: Record<
  CategoryKey,
  string
> = {
  points:
    "totalPoints",

  receive:
    "attackPoints",

  block:
    "blockPoints",

  serve:
    "servePoints",

  set:
    "attackEfficiency",

  defense:
    "blockSuccess",
};

/* =========================================================
   PAGE
========================================================= */

export default function StatisticsPage() {
  const navigate =
    useNavigate();

  const [
    gender,
    setGender,
  ] =
    useState<Gender>(
      "men",
    );

  const [
    cat,
    setCat,
  ] =
    useState<CategoryKey>(
      "points",
    );

  const [
    players,
    setPlayers,
  ] =
    useState<Player[]>(
      [],
    );

  const [
    teams,
    setTeams,
  ] =
    useState<Team[]>(
      [],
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
     CURRENT CATEGORY
  ========================================================= */

  const current =
    useMemo(
      () =>
        CATEGORIES.find(
          (c) =>
            c.key === cat,
        )!,
      [cat],
    );

  /*
    Mobile дээр web-ийн үндсэн column ratio-г
    хэвээр ашиглаж байна.
  */

  const cols =
    "grid grid-cols-[0.3fr_3.1fr_1fr_0.5fr]";

  /* =========================================================
     LOAD PLAYERS + TEAMS
  ========================================================= */

  useEffect(() => {
    let cancelled =
      false;

    const load =
      async () => {
        setLoading(true);
        setError("");

        try {
          const [
            playersRes,
            teamsRes,
          ] =
            await Promise.all([
              fetch(
                apiUrl(
                  "/api/players",
                ),
                {
                  method:
                    "GET",
                  cache:
                    "no-store",
                },
              ),

              fetch(
                apiUrl(
                  "/api/teams",
                ),
                {
                  method:
                    "GET",
                  cache:
                    "no-store",
                },
              ),
            ]);

          if (
            !playersRes.ok
          ) {
            throw new Error(
              `Players API ${playersRes.status}`,
            );
          }

          if (
            !teamsRes.ok
          ) {
            throw new Error(
              `Teams API ${teamsRes.status}`,
            );
          }

          const playersData =
            await playersRes.json();

          const teamsData =
            await teamsRes.json();

          if (cancelled) {
            return;
          }

          setPlayers(
            Array.isArray(
              playersData,
            )
              ? playersData
              : [],
          );

          setTeams(
            Array.isArray(
              teamsData,
            )
              ? teamsData
              : [],
          );
        } catch (err) {
          console.error(
            "STATISTICS LOAD ERROR:",
            err,
          );

          if (
            !cancelled
          ) {
            setPlayers(
              [],
            );

            setTeams(
              [],
            );

            setError(
              "Статистик мэдээлэл авахад алдаа гарлаа",
            );
          }
        } finally {
          if (
            !cancelled
          ) {
            setLoading(
              false,
            );
          }
        }
      };

    load();

    return () => {
      cancelled =
        true;
    };
  }, []);

  /* =========================================================
     FILTER + SORT + TOP 10
  ========================================================= */

  const genericFiltered =
    useMemo(() => {
      const mapped: GenericStat[] =
        players
          .map(
            (player) => {
              const team =
                teams.find(
                  (t) =>
                    t._id ===
                    player.teamId,
                ) ||
                player.team;

              const playerGender: Gender =
                team?.gender ===
                "women"
                  ? "women"
                  : "men";

              const field =
                SCORE_FIELD[
                  cat
                ];

              const playerStats =
                player.stats as
                  | Record<
                      string,
                      number | undefined
                    >
                  | undefined;

              const score =
                Number(
                  playerStats?.[
                    field
                  ],
                ) || 0;

              return {
                _id:
                  player._id,

                gender:
                  playerGender,

                playerNumber:
                  player.number,

                playerName:
                  player.name,

                avatar:
                  player.avatarUrl,

                teamCode:
                  team?.code ||
                  "-",

                score,
              };
            },
          )
          .filter(
            (player) =>
              player.gender ===
              gender,
          )
          .sort(
            (a, b) => {
              if (
                b.score !==
                a.score
              ) {
                return (
                  b.score -
                  a.score
                );
              }

              return (
                a.playerNumber -
                b.playerNumber
              );
            },
          )
          .slice(
            0,
            10,
          );

      return mapped;
    }, [
      players,
      teams,
      gender,
      cat,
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
            pt-4
            pb-3
            space-y-4
          "
        >
          {/* TOP */}

          <div
            className="
              flex
              items-center
              justify-between
              gap-3
            "
          >
            {/* CATEGORY */}

            <div
              className="
                flex
                items-center
                gap-3
                min-w-0
              "
            >
              <div
                className="
                  w-10
                  h-10
                  shrink-0
                "
              >
                <img
                  src={
                    CATEGORY_IMG[
                      current.key
                    ]
                  }
                  alt={
                    current.label
                  }
                  className="
                    w-full
                    h-full
                    object-contain
                  "
                />
              </div>

              <div className="min-w-0">
                <div
                  className="
                    text-[10px]
                    text-gray-400
                    tracking-wider
                  "
                >
                  STATISTICS
                </div>

                <div
                  className="
                    text-[16px]
                    font-extrabold
                    tracking-wide
                    truncate
                  "
                >
                  {
                    current.label
                  }
                </div>
              </div>
            </div>

            {/* =================================================
                GENDER TOGGLE
            ================================================= */}

            <div
              className="
                flex
                flex-1
                max-w-[210px]
                bg-black
                border
                border-white/10
                rounded-full
                p-1
              "
            >
              {(
                [
                  "men",
                  "women",
                ] as const
              ).map(
                (g) => {
                  const active =
                    gender ===
                    g;

                  return (
                    <button
                      type="button"
                      key={
                        g
                      }
                      onClick={() =>
                        setGender(
                          g,
                        )
                      }
                      className={`
                        flex-1
                        py-2
                        rounded-full
                        text-[9px]
                        font-bold
                        transition-all
                        duration-300
                        px-1

                        ${
                          active
                            ? `
                              text-white
                              bg-gradient-to-r
                              from-[#173B7A]
                              via-[#3346A3]
                              to-[#7C3AED]
                              shadow-[0_0_18px_rgba(80,120,255,0.35)]
                            `
                            : `
                              text-gray-400
                              active:bg-white/5
                            `
                        }
                      `}
                    >
                      {g ===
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
              CATEGORY TABS
          ================================================= */}

          <div
            className="
              grid
              grid-cols-3
              gap-2
            "
          >
            {CATEGORIES.map(
              (category) => (
                <button
                  type="button"
                  key={
                    category.key
                  }
                  onClick={() =>
                    setCat(
                      category.key,
                    )
                  }
                  className={`
                    py-2
                    rounded-xl
                    text-[11px]
                    font-bold
                    border
                    border-white/10
                    transition
                    active:scale-[0.97]

                    ${
                      cat ===
                      category.key
                        ? "bg-white text-black"
                        : "bg-gray-900 text-white"
                    }
                  `}
                >
                  {
                    category.label
                  }
                </button>
              ),
            )}
          </div>
        </div>
      </div>

      {/* =====================================================
          TABLE
      ===================================================== */}

      <div className="p-4">
        {/* LOADING */}

        {loading ? (
          <div
            className="
              max-w-md
              mx-auto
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
              Статистик
              ачаалж байна...
            </div>
          </div>
        ) : error ? (
          /* ERROR */

          <div
            className="
              max-w-md
              mx-auto
              py-20
              text-center
              text-sm
              text-red-400
            "
          >
            {error}
          </div>
        ) : (
          /* TABLE */

          <div
            className="
              max-w-md
              mx-auto
              bg-[#020617]
              rounded-2xl
              overflow-hidden
              border
              border-white/10
            "
          >
            {/* HEADER */}

            <div
              className={`
                ${cols}
                px-3
                py-2
                text-[11px]
                font-bold
                text-gray-400
                border-b
                border-white/10
                items-center
              `}
            >
              <span>
                #
              </span>

              <span>
                Тоглогч
              </span>

              <span>
                Баг
              </span>

              <span className="text-right">
                Оноо
              </span>
            </div>

            {/* EMPTY */}

            {genericFiltered.length ===
            0 ? (
              <div
                className="
                  p-8
                  text-center
                  text-gray-400
                  text-sm
                "
              >
                Мэдээлэл алга
              </div>
            ) : (
              /* PLAYERS */

              genericFiltered.map(
                (
                  player,
                  index,
                ) => (
                  <button
                    type="button"
                    key={
                      player._id
                    }
                    onClick={() =>
                      navigate(
                        `/players/${player._id}`,
                      )
                    }
                    className={`
                      ${cols}
                      w-full
                      text-left
                      px-3
                      py-2
                      text-sm
                      border-b
                      border-white/5
                      transition
                      items-center
                      bg-gradient-to-r
                      from-[#020617]
                      to-[#051a3a]
                      active:bg-white/10
                      active:scale-[0.995]
                    `}
                  >
                    {/* RANK */}

                    <span
                      className="
                        font-extrabold
                        text-yellow-400
                        tabular-nums
                      "
                    >
                      {index +
                        1}
                    </span>

                    {/* PLAYER */}

                    <div
                      className="
                        flex
                        items-center
                        gap-3
                        min-w-0
                      "
                    >
                      <div
                        className="
                          w-9
                          h-9
                          rounded-full
                          overflow-hidden
                          bg-white/5
                          border
                          border-white/10
                          shrink-0
                        "
                      >
                        <img
                          src={
                            player.avatar ||
                            "/user.png"
                          }
                          alt={
                            player.playerName
                          }
                          loading="lazy"
                          onError={(
                            e,
                          ) => {
                            const img =
                              e.currentTarget;

                            if (
                              !img.src.endsWith(
                                "/user.png",
                              )
                            ) {
                              img.src =
                                "/user.png";
                            }
                          }}
                          className="
                            w-full
                            h-full
                            object-cover
                          "
                        />
                      </div>

                      <div
                        className="
                          truncate
                          font-semibold
                          pr-1
                        "
                      >
                        {
                          player.playerName
                        }
                      </div>
                    </div>

                    {/* TEAM */}

                    <span
                      className="
                        font-bold
                        text-cyan-400
                        tabular-nums
                        truncate
                      "
                    >
                      {
                        player.teamCode
                      }
                    </span>

                    {/* SCORE */}

                    <span
                      className="
                        font-extrabold
                        tabular-nums
                        text-right
                      "
                    >
                      {
                        player.score
                      }
                    </span>
                  </button>
                ),
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}