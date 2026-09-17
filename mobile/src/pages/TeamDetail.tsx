import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { Info } from "lucide-react";

import { apiUrl } from "../lib/api";

/* ================= TYPES ================= */

interface Player {
  _id: string;
  number: number;
  name: string;
  position: string;
  isVisible?: boolean;
}

interface BestResult {
  title: string;
  year: number;
}

interface CompetitionBlock {
  _id: string;
  competitionName: string;
  appearances: number;
  firstYear: number;
  bestResults: BestResult[];
}

interface TeamSuccess {
  _id: string;
  teamId: string;
  competitions: CompetitionBlock[];
}

interface SetScore {
  teamA: number;
  teamB: number;
}

interface TeamSchedule {
  _id: string;
  teamId: string;

  teamA: string;
  teamB: string;

  logoA: string;
  logoB: string;

  gender: "men" | "women";
  week: string;

  matchDate: string;
  matchTime: string;

  finished: boolean;

  finalA: number;
  finalB: number;

  sets: SetScore[];
}

/* ================= PAGE ================= */

export default function TeamDetailPage() {
  const navigate = useNavigate();

  const { teamId } = useParams<{
    teamId: string;
  }>();

  const [searchParams] = useSearchParams();

  const teamNameFromQuery =
    searchParams.get("name");

  const [openLegend, setOpenLegend] =
    useState(false);

  const [tab, setTab] = useState<
    "players" | "success" | "schedule"
  >("players");

  const [players, setPlayers] = useState<
    Player[]
  >([]);

  const [success, setSuccess] =
    useState<TeamSuccess | null>(null);

  const [schedule, setSchedule] = useState<
    TeamSchedule[]
  >([]);

  const [
    loadingPlayers,
    setLoadingPlayers,
  ] = useState(false);

  const [loadingTab, setLoadingTab] =
    useState(false);

  const tabs = [
    {
      key: "players",
      label: "Тоглогчид",
    },
    {
      key: "success",
      label: "Амжилт",
    },
    {
      key: "schedule",
      label: "Хуваарь",
    },
  ] as const;

  /* ================= LOAD PLAYERS ================= */

  useEffect(() => {
    if (!teamId) return;

    const loadPlayers = async () => {
      setLoadingPlayers(true);

      try {
        const res = await fetch(
          apiUrl(
            `/api/players?teamId=${encodeURIComponent(
              teamId,
            )}`,
          ),
          {
            method: "GET",
            cache: "no-store",
          },
        );

        if (!res.ok) {
          throw new Error(
            `Players request failed: ${res.status}`,
          );
        }

        const data: unknown =
          await res.json();

        if (Array.isArray(data)) {
          setPlayers(
            (data as Player[]).filter(
              (p) =>
                p.isVisible !== false,
            ),
          );
        } else {
          setPlayers([]);
        }
      } catch (error) {
        console.error(
          "LOAD PLAYERS ERROR:",
          error,
        );

        setPlayers([]);
      } finally {
        setLoadingPlayers(false);
      }
    };

    loadPlayers();
  }, [teamId]);

  /* ================= LOAD SUCCESS / SCHEDULE ================= */

  useEffect(() => {
    if (!teamId) return;

    const loadTabData = async () => {
      if (tab === "players") {
        return;
      }

      setLoadingTab(true);

      try {
        /* SUCCESS */

        if (tab === "success") {
          const res = await fetch(
            apiUrl(
              `/api/team-success?teamId=${encodeURIComponent(
                teamId,
              )}`,
            ),
            {
              method: "GET",
              cache: "no-store",
            },
          );

          if (!res.ok) {
            throw new Error(
              `Team success request failed: ${res.status}`,
            );
          }

          const data: unknown =
            await res.json();

          if (
            data &&
            typeof data === "object"
          ) {
            setSuccess(
              data as TeamSuccess,
            );
          } else {
            setSuccess(null);
          }
        }

        /* SCHEDULE */

        if (tab === "schedule") {
          const res = await fetch(
            apiUrl(
              `/api/team-schedule?teamId=${encodeURIComponent(
                teamId,
              )}`,
            ),
            {
              method: "GET",
              cache: "no-store",
            },
          );

          if (!res.ok) {
            throw new Error(
              `Team schedule request failed: ${res.status}`,
            );
          }

          const data: unknown =
            await res.json();

          if (Array.isArray(data)) {
            setSchedule(
              data as TeamSchedule[],
            );
          } else {
            setSchedule([]);
          }
        }
      } catch (error) {
        console.error(
          "LOAD TEAM TAB ERROR:",
          error,
        );

        if (tab === "success") {
          setSuccess(null);
        }

        if (tab === "schedule") {
          setSchedule([]);
        }
      } finally {
        setLoadingTab(false);
      }
    };

    loadTabData();
  }, [tab, teamId]);

  /* ================= GUARD ================= */

  if (!teamId) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-red-500">
        Invalid team ID
      </div>
    );
  }

  /* ================= RENDER ================= */

  return (
    <div className="min-h-screen bg-black px-4 py-6 pb-28">
      <div className="max-w-3xl mx-auto">

        {/* ================= HEADER ================= */}

        <div className="flex items-center justify-between gap-3 mb-4">

          <h1 className="text-2xl font-bold text-white tracking-wide truncate">
            {teamNameFromQuery || "Team"}
          </h1>

          <button
            type="button"
            onClick={() =>
              setOpenLegend(true)
            }
            className="
              shrink-0
              px-3
              py-1.5
              rounded-xl
              text-xs
              font-extrabold
              tracking-wider
              bg-white/10
              text-white
              border
              border-white/10
              active:scale-[0.97]
              transition
            "
          >
            <Info className="w-4 h-4 inline-block mr-1" />

            Тайлбар
          </button>

        </div>

        {/* ================= TABS ================= */}

        <div className="flex gap-2 mb-6">

          {tabs.map((t) => (
            <button
              type="button"
              key={t.key}
              onClick={() =>
                setTab(t.key)
              }
              className={`
                flex-1
                py-2
                rounded-xl
                text-xs
                font-bold
                tracking-widest
                transition

                ${
                  tab === t.key
                    ? `
                      bg-red-600
                      text-white
                      shadow
                    `
                    : `
                      bg-gray-900
                      text-gray-400
                    `
                }
              `}
            >
              {t.label}
            </button>
          ))}

        </div>

        {/* =====================================================
            PLAYERS
        ===================================================== */}

        {tab === "players" && (
          <>
            {loadingPlayers && (
              <div className="py-10 text-center">

                <div
                  className="
                    mx-auto
                    h-8
                    w-8
                    animate-spin
                    rounded-full
                    border-[3px]
                    border-white/10
                    border-t-red-500
                  "
                />

                <div className="mt-3 text-xs text-gray-500">
                  Тоглогчид ачаалж байна...
                </div>

              </div>
            )}

            {!loadingPlayers &&
              players.length === 0 && (
                <div className="text-gray-500 text-center py-8">
                  Тоглогч олдсонгүй
                </div>
              )}

            {!loadingPlayers &&
              players.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-gray-800 shadow-lg mb-15">

                  <table className="w-full border-collapse">

                    <thead>
                      <tr className="bg-gradient-to-r from-gray-900 to-black">

                        <th className="p-2 text-left text-[10px] text-gray-400">
                          No.
                        </th>

                        <th className="p-2 text-left text-[10px] text-gray-400">
                          Тоглогч
                        </th>

                        <th className="p-2 text-left text-[10px] text-gray-400">
                          Байрлал
                        </th>

                      </tr>
                    </thead>

                    <tbody>

                      {players.map(
                        (player, index) => (
                          <tr
                            key={
                              player._id
                            }
                            onClick={() =>
                              navigate(
                                `/players/${player._id}`,
                              )
                            }
                            className={`
                              cursor-pointer
                              transition
                              active:bg-gray-800

                              ${
                                index % 2 ===
                                0
                                  ? "bg-gray-950"
                                  : "bg-black"
                              }
                            `}
                          >

                            <td className="p-2 font-bold text-red-500 text-xs w-12">
                              {
                                player.number
                              }
                            </td>

                            <td className="p-2 font-semibold text-white text-[13px]">
                              {
                                player.name
                              }
                            </td>

                            <td className="p-2 text-gray-400 text-[12px]">
                              {
                                player.position
                              }
                            </td>

                          </tr>
                        ),
                      )}

                    </tbody>

                  </table>

                </div>
              )}
          </>
        )}

        {/* =====================================================
            SUCCESS
        ===================================================== */}

        {tab === "success" && (
          <div className="space-y-4 mb-15">

            {loadingTab && (
              <div className="py-10 text-center">

                <div
                  className="
                    mx-auto
                    h-8
                    w-8
                    animate-spin
                    rounded-full
                    border-[3px]
                    border-white/10
                    border-t-red-500
                  "
                />

                <div className="mt-3 text-xs text-gray-500">
                  Амжилт ачаалж байна...
                </div>

              </div>
            )}

            {!loadingTab &&
              (!success ||
                !Array.isArray(
                  success.competitions,
                ) ||
                success.competitions
                  .length === 0) && (
                <div className="text-gray-400 text-center py-8">
                  Амжилтын мэдээлэл
                  байхгүй
                </div>
              )}

            {!loadingTab &&
              success?.competitions?.map(
                (competition) => (
                  <div
                    key={
                      competition._id
                    }
                    className="
                      bg-gray-950
                      border
                      border-gray-800
                      rounded-xl
                      overflow-hidden
                    "
                  >

                    {/* TITLE */}

                    <div className="bg-gray-900 text-center py-2 font-bold text-white">
                      {
                        competition.competitionName
                      }
                    </div>

                    {/* RESULTS */}

                    <div className="p-3">

                      {Array.isArray(
                        competition.bestResults,
                      ) &&
                      competition.bestResults
                        .length > 0 ? (
                        <div className="divide-y divide-white/10">

                          {competition.bestResults
                            .slice()
                            .sort(
                              (a, b) =>
                                b.year -
                                a.year,
                            )
                            .map(
                              (
                                result,
                                index,
                              ) => (
                                <div
                                  key={`${result.title}-${result.year}-${index}`}
                                  className="
                                    py-2
                                    flex
                                    items-center
                                    justify-between
                                    gap-3
                                  "
                                >

                                  <div className="text-[13px] font-semibold text-white">
                                    {
                                      result.year
                                    }
                                  </div>

                                  <div className="text-[13px] text-gray-300 text-right">
                                    {
                                      result.title
                                    }
                                  </div>

                                </div>
                              ),
                            )}

                        </div>
                      ) : (
                        <div className="text-gray-500 text-sm text-center py-2">
                          —
                        </div>
                      )}

                    </div>

                  </div>
                ),
              )}

          </div>
        )}

        {/* =====================================================
            SCHEDULE
        ===================================================== */}

        {tab === "schedule" && (
          <div className="space-y-4 mb-15">

            {loadingTab && (
              <div className="py-10 text-center">

                <div
                  className="
                    mx-auto
                    h-8
                    w-8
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

            {!loadingTab &&
              schedule.length === 0 && (
                <div className="text-gray-400 text-center py-8">
                  Тоглолт байхгүй
                </div>
              )}

            {!loadingTab &&
              schedule.map((match) => (
                <div
                  key={match._id}
                  className="
                    block
                    bg-gradient-to-b
                    from-[#0b1220]
                    to-black
                    text-white
                    border
                    border-white/10
                    rounded-2xl
                    shadow-[0_10px_40px_rgba(0,0,0,0.6)]
                    transition
                    active:scale-[0.995]
                  "
                >

                  <div className="p-4">

                    {/* TOP */}

                    <div className="flex items-center justify-between gap-3">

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
                        {match.week}
                      </span>

                      <span className="text-[12px] font-semibold text-gray-400">
                        {
                          match.matchDate
                        }
                      </span>

                    </div>

                    {/* MAIN */}

                    <div className="mt-4 grid grid-cols-[1fr_auto] gap-4 items-start">

                      {/* LEFT */}

                      <div className="relative space-y-3 min-w-0 pr-14">

                        {!match.finished && (
                          <div className="absolute right-0 top-1/2 -translate-y-1/2 text-[25px] font-extrabold text-gray-200">
                            {
                              match.matchTime
                            }
                          </div>
                        )}

                        {/* TEAM A */}

                        <div className="flex items-center gap-3 min-w-0">

                          {match.logoA && (
                            <img
                              src={
                                match.logoA
                              }
                              alt={
                                match.teamA
                              }
                              loading="lazy"
                              className="
                                w-9
                                h-6
                                rounded
                                border
                                border-white/10
                                object-cover
                                bg-black
                              "
                            />
                          )}

                          <div className="text-sm font-semibold text-gray-100 truncate">
                            {
                              match.teamA
                            }
                          </div>

                        </div>

                        {/* TEAM B */}

                        <div className="flex items-center gap-3 min-w-0">

                          {match.logoB && (
                            <img
                              src={
                                match.logoB
                              }
                              alt={
                                match.teamB
                              }
                              loading="lazy"
                              className="
                                w-9
                                h-6
                                rounded
                                border
                                border-white/10
                                object-cover
                                bg-black
                              "
                            />
                          )}

                          <div className="text-sm font-semibold text-gray-100 truncate">
                            {
                              match.teamB
                            }
                          </div>

                        </div>

                      </div>

                      {/* RIGHT / FINISHED SCORE */}

                      {match.finished ? (
                        <div className="shrink-0 flex items-center gap-3">

                          {/* SETS */}

                          {match.sets?.length >
                            0 && (
                            <div className="flex flex-col justify-between h-[56px]">

                              {/* TEAM A SETS */}

                              <div className="flex justify-end gap-2 text-[12px] font-normal">

                                {match.sets.map(
                                  (
                                    set,
                                    index,
                                  ) => (
                                    <span
                                      key={
                                        index
                                      }
                                      className={
                                        set.teamA >
                                        set.teamB
                                          ? "text-white"
                                          : "text-gray-500"
                                      }
                                    >
                                      {
                                        set.teamA
                                      }
                                    </span>
                                  ),
                                )}

                              </div>

                              {/* TEAM B SETS */}

                              <div className="flex justify-end gap-2 text-[12px] font-semibold">

                                {match.sets.map(
                                  (
                                    set,
                                    index,
                                  ) => (
                                    <span
                                      key={
                                        index
                                      }
                                      className={
                                        set.teamB >
                                        set.teamA
                                          ? "text-white"
                                          : "text-gray-500"
                                      }
                                    >
                                      {
                                        set.teamB
                                      }
                                    </span>
                                  ),
                                )}

                              </div>

                            </div>
                          )}

                          {/* FINAL SCORE */}

                          <div className="text-right flex flex-col justify-center h-[56px]">

                            <div className="flex flex-col items-end gap-1">

                              <div className="text-3xl font-extrabold text-gray-100">
                                {
                                  match.finalA
                                }
                              </div>

                              <div className="text-3xl font-extrabold text-gray-500">
                                {
                                  match.finalB
                                }
                              </div>

                            </div>

                          </div>

                        </div>
                      ) : (
                        <div />
                      )}

                    </div>

                  </div>

                </div>
              ))}

          </div>
        )}

      </div>

      {/* =====================================================
          POSITION LEGEND POPUP
      ===================================================== */}

      {openLegend && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">

          {/* BACKDROP */}

          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() =>
              setOpenLegend(false)
            }
          />

          {/* MODAL */}

          <div
            className="
              relative
              w-full
              max-w-sm
              rounded-3xl
              border
              border-white/10
              bg-[#060913]
              shadow-[0_20px_60px_rgba(0,0,0,0.7)]
              overflow-hidden
            "
          >

            {/* TOP */}

            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">

              <div className="text-sm font-extrabold text-white tracking-wider">
                Байрлалын тайлбар
              </div>

              <button
                type="button"
                onClick={() =>
                  setOpenLegend(false)
                }
                className="
                  px-2
                  py-1
                  rounded-lg
                  text-xs
                  font-bold
                  text-gray-300
                  active:bg-white/10
                "
              >
                ✕
              </button>

            </div>

            {/* BODY */}

            <div className="p-4 space-y-2">

              {[
                {
                  code: "S",
                  text: "Холбогч",
                },
                {
                  code: "OH",
                  text:
                    "Жигүүрийн довтлогч",
                },
                {
                  code: "MB",
                  text: "Голын хаагч",
                },
                {
                  code: "OP",
                  text:
                    "Эсрэг довтлогч",
                },
                {
                  code: "L",
                  text:
                    "Чөлөөт хамгаалагч",
                },
              ].map((item) => (
                <div
                  key={item.code}
                  className="
                    flex
                    items-center
                    justify-between
                    gap-3
                    rounded-xl
                    border
                    border-white/10
                    bg-white/5
                    px-3
                    py-2
                  "
                >

                  <div className="font-extrabold text-white">
                    {item.code}
                  </div>

                  <div className="text-sm text-gray-300 text-right">
                    {item.text}
                  </div>

                </div>
              ))}

              <div className="pt-2 text-[11px] text-gray-400">
                * Тоглогчийн “Байрлал”
                дээрх товчлолын утга.
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}