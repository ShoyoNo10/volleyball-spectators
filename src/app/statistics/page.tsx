"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import VolleyballLoader from "@/src/components/PremiumVolleyballLoader";

type Gender = "men" | "women";
type Competition = "vnl" | "top_league";

type CategoryKey = "points" | "block" | "serve" | "set" | "defense" | "receive";

type Team = {
  _id: string;
  code: string;
  gender: Gender;
  competition?: Competition;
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

const CATEGORIES: { key: CategoryKey; label: string }[] = [
  { key: "points", label: "ОНОО" },
  { key: "receive", label: "ДОВТОЛГОО" },
  { key: "block", label: "ХААЛТ" },
  { key: "serve", label: "ДАВУУЛАЛТ" },
  { key: "set", label: "ХОЛБОЛТ" },
  { key: "defense", label: "ХАМГААЛАЛТ" },
];

const CATEGORY_IMG: Record<CategoryKey, string> = {
  points: "/icons/ptslogo.png",
  receive: "/icons/attack.png",
  block: "/icons/block.png",
  serve: "/icons/serve.png",
  set: "/icons/set.png",
  defense: "/icons/defense.png",
};

const SCORE_FIELD: Record<CategoryKey, string> = {
  points: "totalPoints",
  receive: "attackPoints",
  block: "blockPoints",
  serve: "servePoints",
  set: "attackEfficiency",
  defense: "blockSuccess",
};

export default function StatisticsPage() {
  const router = useRouter();

  const [competition, setCompetition] = useState<Competition>("top_league");

  const [gender, setGender] = useState<Gender>("men");
  const [cat, setCat] = useState<CategoryKey>("points");

  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);

  const [loading, setLoading] = useState(false);

  const current = useMemo(() => CATEGORIES.find((c) => c.key === cat)!, [cat]);

  const cols =
    "grid grid-cols-[0.3fr_3.1fr_1fr_0.5fr] lg:grid-cols-[0.7fr_4.5fr_1.4fr_1.4fr]";

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      try {
        const [playersRes, teamsRes] = await Promise.all([
          fetch("/api/players"),
          fetch("/api/teams"),
        ]);

        const playersData = await playersRes.json();
        const teamsData = await teamsRes.json();

        setPlayers(Array.isArray(playersData) ? playersData : []);
        setTeams(Array.isArray(teamsData) ? teamsData : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const genericFiltered = useMemo(() => {
    const mapped: GenericStat[] = players
      .filter((p) => {
        const team = teams.find((t) => t._id === p.teamId) || p.team;

        if (!team) return false;

        const teamCompetition = team.competition || "vnl";

        return team.gender === gender && teamCompetition === competition;
      })
      .map((p) => {
        const team = teams.find((t) => t._id === p.teamId) || p.team;

        const field = SCORE_FIELD[cat];

        const score =
          Number((p.stats as Record<string, number | undefined>)?.[field]) || 0;

        return {
          _id: p._id,
          gender: (team?.gender === "women" ? "women" : "men") as Gender,
          playerNumber: p.number,
          playerName: p.name,
          avatar: p.avatarUrl,
          teamCode: team?.code || "-",
          score,
        };
      })
      // .sort((a, b) => {
      //   if (b.score !== a.score) {
      //     return b.score - a.score;
      //   }

      //   return a.playerNumber - b.playerNumber;
      // })
      // .slice(0, 10);
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }

        return a.playerNumber - b.playerNumber;
      });

    return mapped;
  }, [players, teams, gender, competition, cat]);

  const categoryRefs = useRef<
    Partial<Record<CategoryKey, HTMLButtonElement | null>>
  >({});

  return (
    <div className="min-h-screen bg-black text-white mb-15">
      {/* HEADER */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur border-b border-white/10">
        <div className="max-w-md mx-auto px-4 pt-4 pb-3 space-y-4 lg:max-w-5xl">
          {/* Competition Toggle */}
          {/* <div className="flex w-full bg-black border border-white/10 rounded-full p-1">
            <button
              type="button"
              onClick={() => setCompetition("vnl")}
              className={`flex-1 min-w-0 px-2 py-2 rounded-full text-[10px] font-semibold whitespace-nowrap transition-all duration-300 ${
                competition === "vnl"
                  ? `
        text-black
        bg-white
        shadow-[0_0_18px_rgba(80,120,255,0.35)]
      `
                  : `
        text-gray-400
        hover:text-white
        hover:bg-white/5
      `
              }`}
            >
              Дэлхийн Волейбол
            </button>

            <button
              type="button"
              onClick={() => setCompetition("top_league")}
              className={`flex-1 min-w-0 px-2 py-2 rounded-full text-[10px] font-semibold whitespace-nowrap transition-all duration-300 ${
                competition === "top_league"
                  ? `
        text-black
        bg-white
        shadow-[0_0_18px_rgba(80,120,255,0.35)]
      `
                  : `
        text-gray-400
        hover:text-white
        hover:bg-white/5
      `
              }`}
            >
              Үндэсний дээд лиг
            </button>
          </div> */}

          <div className="flex w-full bg-black border border-white/10 rounded-full p-1">
            <button
              type="button"
              onClick={() => setCompetition("top_league")}
              className={`flex-1 min-w-0 px-2 py-2 rounded-full text-[10px] font-semibold whitespace-nowrap transition-all duration-300 ${
                competition === "top_league"
                  ? "text-black bg-white shadow-[0_0_18px_rgba(80,120,255,0.35)]"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              Үндэсний дээд лиг
            </button>

            <button
              type="button"
              onClick={() => setCompetition("vnl")}
              className={`flex-1 min-w-0 px-2 py-2 rounded-full text-[10px] font-semibold whitespace-nowrap transition-all duration-300 ${
                competition === "vnl"
                  ? "text-black bg-white shadow-[0_0_18px_rgba(80,120,255,0.35)]"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              Дэлхийн Волейбол
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 relative lg:w-12 lg:h-12">
                <Image
                  src={CATEGORY_IMG[current.key]}
                  alt="icon"
                  fill
                  className="object-contain"
                />
              </div>

              <div>
                <div className="text-xs text-gray-400 lg:text-sm">
                  STATISTICS
                </div>

                <div className="text-lg font-extrabold tracking-wide lg:text-2xl">
                  {current.label}
                </div>
              </div>
            </div>

            {/* Gender Toggle */}
            <div className="flex w-full max-w-[320px] bg-black border border-white/10 rounded-full p-1 lg:max-w-[420px]">
              {(["men", "women"] as const).map((g) => {
                const active = gender === g;

                return (
                  <button
                    key={g}
                    onClick={() => setGender(g)}
                    className={`flex-1 py-2 rounded-full text-[10px] font-bold transition-all duration-300 px-2
  lg:py-3 lg:text-sm lg:px-4  ${
    active
      ? `
        text-white
        bg-[#6550B8]
     
        shadow-[0_0_18px_rgba(80,120,255,0.35)]
      `
      : `
        text-gray-400
        border-transparent
        hover:text-white
        hover:bg-white/5
      `
  }`}
                  >
                    {g === "men" ? "ЭРЭГТЭЙ" : "ЭМЭГТЭЙ"}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Tabs */}

          {/* Category Tabs */}
          <div className="w-full overflow-x-auto overscroll-x-contain border-b border-white/15 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex w-max min-w-full items-stretch">
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  ref={(el) => {
                    categoryRefs.current[c.key] = el;
                  }}
                  type="button"
                  onClick={() => {
                    setCat(c.key);

                    categoryRefs.current[c.key]?.scrollIntoView({
                      behavior: "smooth",
                      block: "nearest",
                      inline: "center",
                    });
                  }}
                  className={`
          relative shrink-0
          min-w-[95px] sm:min-w-[115px]
          rounded-none bg-transparent
          px-4 py-4
          text-center
          text-[12px] sm:text-[13px] lg:text-sm
          font-bold whitespace-nowrap
          transition-colors duration-200
          ${
            cat === c.key
              ? "text-[#ff3b85]"
              : "text-white/50 hover:text-white/80"
          }
        `}
                >
                  {c.label}

                  {cat === c.key && (
                    <span
                      className="
              absolute bottom-0 left-0
              h-[3px] w-full
              bg-[#ff3b85]
            "
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}

      <div className="p-4">
        {loading ? (
          <div className="max-w-md mx-auto lg:max-w-5xl">
            <VolleyballLoader />
          </div>
        ) : (
          <div className="max-w-md mx-auto overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b12] lg:max-w-5xl">
            {/* HEADER */}
            <div
              className={`${cols} items-center border-b border-[#ff3b85]/25 bg-[#17111f] px-3 py-3 text-[11px] font-extrabold tracking-wide text-white/50 lg:px-6 lg:py-4 lg:text-sm`}
            >
              <span>#</span>
              <span>Тоглогч</span>
              <span>Баг</span>
              <span>Оноо</span>
            </div>

            {genericFiltered.length === 0 ? (
              <div className="p-6 text-center text-gray-400">Мэдээлэл алга</div>
            ) : (
              genericFiltered.map((p, i) => (
                <div
                  key={p._id}
                  onClick={() => router.push(`/players/${p._id}`)}
                  className={`
              ${cols}
              group relative cursor-pointer items-center
              border-b border-white/[0.06]
              bg-[#111018]
              px-3 py-3 text-sm
              transition-all duration-200
              hover:bg-[#211526]
              lg:px-6 lg:py-4 lg:text-base
            `}
                >
                  {/* RANK */}
                  <span className="font-extrabold text-[#ff3b85] tabular-nums">
                    {i + 1}
                  </span>

                  {/* PLAYER */}
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#ff3b85]/25 bg-[#211827] lg:h-12 lg:w-12">
                      <Image
                        src={p.avatar || "/user.png"}
                        alt={p.playerName}
                        width={48}
                        height={48}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 truncate font-bold text-white transition-colors group-hover:text-[#ff6aa5]">
                      {p.playerName}
                    </div>
                  </div>

                  {/* TEAM */}
                  <span className="font-bold text-white/60 tabular-nums">
                    {p.teamCode}
                  </span>

                  {/* SCORE */}
                  <span className="flex justify-end font-extrabold text-[#ff3b85] tabular-nums">
                    {p.score}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
