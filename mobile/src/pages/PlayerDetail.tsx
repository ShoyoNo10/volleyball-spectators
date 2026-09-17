import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Heart } from "lucide-react";

import { apiUrl } from "../lib/api";
import { getDeviceId } from "../lib/device";

/* ================= TYPES ================= */

interface Stats {
  totalPoints: number;
  avgByMatch: number;
  attackPoints: number;
  attackEfficiency: number;
  blockPoints: number;
  blockSuccess: number;
  servePoints: number;
}

type Handedness = "right" | "left";

type AchievementEntry = {
  year?: number | string;
  medals?: string[];
  trophies?: string[];
  note?: string;
};

type AchievementGroup = {
  competition?: string;
  entries?: AchievementEntry[];
};

interface Player {
  _id: string;
  number: number;
  name: string;
  position: string;
  nationality: string;
  birthDate: string;
  height: number;
  avatarUrl: string;

  likes?: number;
  likedBy?: string[];

  stats?: Partial<Stats>;

  handedness?: Handedness;

  nationalTeamFromYear?: number;
  nationalTeamToYear?: number;

  spikeHeight?: number;
  blockHeight?: number;

  achievements?: AchievementGroup[];
}

/* ================= HELPERS ================= */

const defaultStats: Stats = {
  totalPoints: 0,
  avgByMatch: 0,
  attackPoints: 0,
  attackEfficiency: 0,
  blockPoints: 0,
  blockSuccess: 0,
  servePoints: 0,
};

function toDateSafe(
  input?: string,
): Date | null {
  if (!input) return null;

  const normalized =
    /^\d{4}-\d{2}$/.test(input)
      ? `${input}-01`
      : input;

  const date = new Date(normalized);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return null;
  }

  return date;
}

function calcAge(
  birthDate?: string,
): number | null {
  const date =
    toDateSafe(birthDate);

  if (!date) return null;

  const now = new Date();

  let age =
    now.getFullYear() -
    date.getFullYear();

  const month =
    now.getMonth() -
    date.getMonth();

  if (
    month < 0 ||
    (month === 0 &&
      now.getDate() <
        date.getDate())
  ) {
    age--;
  }

  return age >= 0
    ? age
    : null;
}

function formatHand(
  handedness?: Handedness,
) {
  if (handedness === "right") {
    return "Баруун";
  }

  if (handedness === "left") {
    return "Зүүн";
  }

  return "-";
}

function fmtYearRange(
  from?: number,
  to?: number,
) {
  if (!from && !to) {
    return "-";
  }

  if (from && !to) {
    return `${from}`;
  }

  if (!from && to) {
    return `- ${to}`;
  }

  return `${from} - ${to}`;
}

/* ================= PAGE ================= */

type TabKey =
  | "stats"
  | "achievements"
  | "general";

export default function PlayerDetailPage() {
  const { playerId } =
    useParams<{
      playerId: string;
    }>();

  const [player, setPlayer] =
    useState<Player | null>(
      null,
    );

  const [loading, setLoading] =
    useState(true);

  const [likeCount, setLikeCount] =
    useState(0);

  const [liked, setLiked] =
    useState(false);

  const [tab, setTab] =
    useState<TabKey>("stats");

  /* ================= LOAD PLAYER ================= */

  useEffect(() => {
    if (!playerId) {
      setLoading(false);
      return;
    }

    const loadPlayer =
      async () => {
        try {
          setLoading(true);

          const res =
            await fetch(
              apiUrl(
                `/api/players?playerId=${encodeURIComponent(
                  playerId,
                )}`,
              ),
              {
                method: "GET",
                cache: "no-store",
              },
            );

          if (!res.ok) {
            setPlayer(null);
            return;
          }

          const data: unknown =
            await res.json();

          if (!data) {
            setPlayer(null);
            return;
          }

          const p =
            data as Player;

          setPlayer(p);

          const deviceId =
            getDeviceId();

          setLikeCount(
            p.likes ?? 0,
          );

          setLiked(
            (
              p.likedBy ?? []
            ).includes(
              deviceId,
            ),
          );
        } catch (error) {
          console.error(
            "LOAD PLAYER ERROR:",
            error,
          );

          setPlayer(null);
        } finally {
          setLoading(false);
        }
      };

    loadPlayer();
  }, [playerId]);

  /* ================= LIKE ================= */

  const toggleLike =
    async () => {
      if (!player?._id) {
        return;
      }

      const deviceId =
        getDeviceId();

      const wasLiked =
        liked;

      /* optimistic */

      setLiked(!wasLiked);

      setLikeCount(
        (count) =>
          wasLiked
            ? Math.max(
                0,
                count - 1,
              )
            : count + 1,
      );

      try {
        const res =
          await fetch(
            apiUrl(
              "/api/players/like",
            ),
            {
              method:
                "POST",

              headers: {
                "Content-Type":
                  "application/json",

                "x-client":
                  "mobile",

                "x-device-id":
                  deviceId,
              },

              body:
                JSON.stringify(
                  {
                    playerId:
                      player._id,

                    deviceId,
                  },
                ),
            },
          );

        if (!res.ok) {
          throw new Error(
            "Like failed",
          );
        }

        const out =
          (await res.json()) as {
            likes: number;
            liked: boolean;
          };

        setLikeCount(
          out.likes,
        );

        setLiked(
          out.liked,
        );
      } catch (error) {
        console.error(
          "LIKE ERROR:",
          error,
        );

        /* rollback */

        setLiked(
          wasLiked,
        );

        setLikeCount(
          (count) =>
            wasLiked
              ? count + 1
              : Math.max(
                  0,
                  count - 1,
                ),
        );
      }
    };

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-[#0b0f19] flex flex-col items-center justify-center text-gray-400">

        <div
          className="
            h-9
            w-9
            animate-spin
            rounded-full
            border-[3px]
            border-white/10
            border-t-red-500
          "
        />

        <div className="mt-3 text-xs">
          Тоглогч ачаалж
          байна...
        </div>

      </div>
    );
  }

  /* ================= NOT FOUND ================= */

  if (!player) {
    return (
      <div className="min-h-[60vh] bg-[#0b0f19] flex items-center justify-center text-red-500">
        Тоглогч олдсонгүй
      </div>
    );
  }

  /* ================= DATA ================= */

  const stats: Stats = {
    ...defaultStats,
    ...(player.stats || {}),
  };

  const age =
    calcAge(
      player.birthDate,
    );

  const achievements =
    player.achievements ??
    [];

  /* ================= RENDER ================= */

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white p-4 pb-28">

      <div
        className="
          max-w-5xl
          mx-auto
          grid
          grid-cols-1
          lg:grid-cols-[380px_1fr]
          gap-6
          relative
        "
      >

        {/* =================================================
            LEFT — PROFILE
        ================================================= */}

        <div
          className="
            text-center
            relative

            lg:bg-[#0f1629]
            lg:border
            lg:border-white/10
            lg:rounded-2xl
            lg:p-6
            lg:shadow-xl
          "
        >

          {/* AVATAR */}

          <img
            src={
              player.avatarUrl ||
              "/user.png"
            }
            alt={player.name}
            className="
              w-32
              h-32
              rounded-full
              border
              border-black
              bg-black
              mx-auto
              object-cover

              lg:border-4
              lg:border-red-500/40
              lg:shadow-lg
            "
          />

          {/* NUMBER */}

          <div className="text-red-500 text-4xl font-bold mt-3">
            {player.number}
          </div>

          {/* NAME */}

          <h1 className="text-2xl font-bold mt-1">
            {player.name.toUpperCase()}
          </h1>

          {/* LIKE */}

          <button
            type="button"
            onClick={
              toggleLike
            }
            className={`
              inline-flex
              items-center
              gap-1
              px-3
              py-1
              rounded-full
              text-sm
              font-bold
              border
              border-white/10

              absolute
              right-1
              top-1

              bg-[#121826]

              transition
              active:scale-[0.95]

              ${
                liked
                  ? "text-white"
                  : "text-gray-200"
              }
            `}
          >

            <Heart
              size={16}
              className={
                liked
                  ? "fill-red-500 text-red-500"
                  : "text-white"
              }
            />

            <span className="text-white/70">
              •
            </span>

            <span className="text-white">
              {likeCount}
            </span>

          </button>

          {/* BIO */}

          <div className="grid grid-cols-2 gap-3 my-4 text-sm">

            <InfoBox
              label="Байрлал"
              value={
                player.position ||
                "-"
              }
            />

            <InfoBox
              label="Улс"
              value={
                player.nationality ||
                "-"
              }
            />

            <InfoBox
              label="Төрсөн он, сар"
              value={
                player.birthDate ||
                "-"
              }
            />

            <InfoBox
              label="Өндөр"
              value={
                player.height
                  ? `${player.height} cm`
                  : "-"
              }
            />

          </div>

        </div>

        {/* =================================================
            RIGHT — TABS
        ================================================= */}

        <div
          className="
            lg:bg-[#0f1629]
            lg:border
            lg:border-white/10
            lg:rounded-2xl
            lg:p-6
            lg:shadow-xl
          "
        >

          {/* TABS */}

          <div className="flex items-center justify-center gap-3 mb-4">

            <div
              className="
                flex
                gap-2
                bg-[#0b1222]
                border
                border-white/10
                rounded-full
                p-1
              "
            >

              <TabBtn
                active={
                  tab ===
                  "stats"
                }
                onClick={() =>
                  setTab(
                    "stats",
                  )
                }
              >
                Үзүүлэлт
              </TabBtn>

              <TabBtn
                active={
                  tab ===
                  "achievements"
                }
                onClick={() =>
                  setTab(
                    "achievements",
                  )
                }
              >
                Амжилт
              </TabBtn>

              <TabBtn
                active={
                  tab ===
                  "general"
                }
                onClick={() =>
                  setTab(
                    "general",
                  )
                }
              >
                Ерөнхий
              </TabBtn>

            </div>

          </div>

          {/* =================================================
              STATS
          ================================================= */}

          {tab === "stats" && (
            <div className="space-y-1">

              <Stat
                label="Оноо"
                value={
                  stats.totalPoints
                }
                iconSrc="/icons/ptslogo.png"
              />

              <Stat
                label="Довтолгоо"
                value={
                  stats.attackPoints
                }
                iconSrc="/icons/attack.png"
              />

              <Stat
                label="Холболт"
                value={
                  stats.attackEfficiency
                }
                iconSrc="/icons/set.png"
              />

              <Stat
                label="Хаалт"
                value={
                  stats.blockPoints
                }
                iconSrc="/icons/block.png"
              />

              <Stat
                label="Хамгаалалт"
                value={
                  stats.blockSuccess
                }
                iconSrc="/icons/defense.png"
              />

              <Stat
                label="Давуулалт"
                value={
                  stats.servePoints
                }
                iconSrc="/icons/serve.png"
              />

            </div>
          )}

          {/* =================================================
              ACHIEVEMENTS
          ================================================= */}

          {tab ===
            "achievements" && (
            <div className="space-y-3">

              {achievements.length ===
              0 ? (
                <div
                  className="
                    text-gray-400
                    text-sm
                    bg-[#121826]
                    border
                    border-white/10
                    rounded-xl
                    p-4
                  "
                >
                  Одоогоор амжилтын
                  мэдээлэл алга байна.
                </div>
              ) : (
                <AchievementGroups
                  achievements={
                    achievements
                  }
                />
              )}

            </div>
          )}

          {/* =================================================
              GENERAL
          ================================================= */}

          {tab ===
            "general" && (
            <div className="space-y-3">

              <div className="grid grid-cols-2 gap-3 text-sm">

                <InfoBox
                  label="Нас"
                  value={
                    age != null
                      ? `${age}`
                      : "-"
                  }
                />

                <InfoBox
                  label="Гар"
                  value={formatHand(
                    player.handedness,
                  )}
                />

                <InfoBox
                  label="Шигшээд тоглосон жил"
                  value={fmtYearRange(
                    player.nationalTeamFromYear,
                    player.nationalTeamToYear,
                  )}
                />

                <InfoBox
                  label="Довтолгооны өндөр"
                  value={
                    player.spikeHeight
                      ? `${player.spikeHeight} cm`
                      : "-"
                  }
                />

                <InfoBox
                  label="Хаалтны өндөр"
                  value={
                    player.blockHeight
                      ? `${player.blockHeight} cm`
                      : "-"
                  }
                />

              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}

/* =========================================================
   TAB BUTTON
========================================================= */

function TabBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        px-3
        py-1.5
        rounded-full
        text-xs
        font-bold
        transition
        active:scale-[0.96]

        ${
          active
            ? "bg-red-600 text-white"
            : "text-gray-300"
        }
      `}
    >
      {children}
    </button>
  );
}

/* =========================================================
   INFO
========================================================= */

function InfoBox({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="bg-[#121826] p-2 rounded">

      <div className="text-gray-400 text-xs">
        {label}
      </div>

      <div className="font-bold">
        {value}
      </div>

    </div>
  );
}

/* =========================================================
   STAT
========================================================= */

function Stat({
  label,
  value,
  iconSrc,
}: {
  label: string;
  value: string | number;
  iconSrc: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-gray-700 py-2">

      <div className="flex items-center gap-2">

        <img
          src={iconSrc}
          alt={label}
          className="w-6 h-6 object-contain"
        />

        <span className="text-gray-400">
          {label}
        </span>

      </div>

      <span className="text-white font-bold">
        {value}
      </span>

    </div>
  );
}

/* =========================================================
   ACHIEVEMENTS
========================================================= */

function AchievementGroups({
  achievements,
}: {
  achievements: AchievementGroup[];
}) {
  const groups =
    achievements.reduce<
      Record<
        string,
        AchievementEntry[]
      >
    >((acc, group) => {
      const competitionKey =
        (
          group.competition?.trim() ||
          "ТЭМЦЭЭН"
        ).toUpperCase();

      const entries =
        Array.isArray(
          group.entries,
        )
          ? group.entries
          : [];

      (
        acc[
          competitionKey
        ] ||= []
      ).push(...entries);

      return acc;
    }, {});

  const list =
    Object.entries(groups);

  const normalizeYear = (
    year:
      | number
      | string
      | undefined,
  ): number => {
    if (
      typeof year ===
        "number" &&
      Number.isFinite(year)
    ) {
      return year;
    }

    const number =
      Number(
        String(
          year ?? "",
        ).trim(),
      );

    return Number.isFinite(
      number,
    )
      ? number
      : -1;
  };

  return (
    <div className="space-y-4">

      {list.map(
        ([
          competition,
          entries,
        ]) => {
          const sorted = [
            ...entries,
          ].sort(
            (a, b) =>
              normalizeYear(
                b.year,
              ) -
              normalizeYear(
                a.year,
              ),
          );

          return (
            <div
              key={
                competition
              }
              className="
                overflow-hidden
                rounded-2xl
                border
                border-white/10
                bg-[#0b0f19]
              "
            >

              {/* HEADER */}

              <div
                className="
                  px-4
                  py-3
                  text-center
                  font-extrabold
                  tracking-wide
                  bg-gradient-to-b
                  from-white/10
                  to-white/0
                "
              >
                {competition}
              </div>

              {/* ROWS */}

              <div>

                {sorted.map(
                  (
                    entry,
                    index,
                  ) => {
                    const medals =
                      (
                        entry.medals ??
                        []
                      )
                        .map(
                          (item) =>
                            item.trim(),
                        )
                        .filter(
                          Boolean,
                        );

                    const trophies =
                      (
                        entry.trophies ??
                        []
                      )
                        .map(
                          (item) =>
                            item.trim(),
                        )
                        .filter(
                          Boolean,
                        );

                    const note =
                      (
                        entry.note ??
                        ""
                      ).trim();

                    return (
                      <div
                        key={`${competition}-${index}`}
                        className="
                          px-4
                          py-3
                          border-t
                          border-white/10
                        "
                      >

                        <div className="flex items-center justify-between gap-4">

                          {/* YEAR */}

                          <div className="text-white font-semibold tabular-nums">
                            {entry.year ??
                              "-"}
                          </div>

                          {/* MEDALS / TROPHIES */}

                          <div className="text-sm font-semibold text-gray-200 flex items-center gap-1">

                            {medals.length >
                            0 ? (
                              <div>

                                {medals.map(
                                  (
                                    medal,
                                    medalIndex,
                                  ) => (
                                    <span
                                      key={`m-${medalIndex}`}
                                    >
                                      {
                                        medal
                                      }
                                    </span>
                                  ),
                                )}

                              </div>
                            ) : (
                              <div className="text-gray-400">
                                —
                              </div>
                            )}

                            {trophies.length >
                              0 && (
                              <div>

                                {trophies.map(
                                  (
                                    trophy,
                                    trophyIndex,
                                  ) => (
                                    <span
                                      key={`t-${trophyIndex}`}
                                    >
                                      {
                                        trophy
                                      }
                                    </span>
                                  ),
                                )}

                              </div>
                            )}

                          </div>

                        </div>

                        {/* NOTE */}

                        {note && (
                          <div className="mt-2 text-xs text-gray-400 border-t border-white/10 pt-2">
                            {note}
                          </div>
                        )}

                      </div>
                    );
                  },
                )}

              </div>

            </div>
          );
        },
      )}

    </div>
  );
}