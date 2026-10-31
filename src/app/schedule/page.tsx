"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import VolleyballLoader from "@/src/components/PremiumVolleyballLoader";

type Gender = "men" | "women";
type Competition = "vnl" | "top_league";

interface Game {
  _id: string;
  date: string;
  time: string;

  // ✅ NEW
  week?: string;
  description?: string;
  gender?: Gender;
  competition?: Competition;

  finished?: boolean;
  liveUrl?: string;
  score?: { a: number; b: number };
  sets?: string[];
  teamA: { name: string; logo: string };
  teamB: { name: string; logo: string };
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function getMonthLabelMN(dateStr: string) {
  const d = new Date(dateStr);
  const y = d.getFullYear();
  const m = d.getMonth() + 1; // 1-12
  return `${y} оны ${m} сар`;
}

// Хэрвээ өдөр дээрээ ч гэсэн дан монголоор форматлах бол:
function getDateLabelMN(dateStr: string) {
  const d = new Date(dateStr);
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return `${y}-${pad2(m)}-${pad2(day)}`; // эсвэл `${y} оны ${m} сарын ${day}`
}

function getMonthLabel(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("mn-MN", { year: "numeric", month: "long" });
}
function getWeekLabelMN(dateStr: string) {
  const d = new Date(dateStr);
  const day = d.getDay();
  const map = ["Ня", "Да", "Мя", "Лх", "Пү", "Ба", "Бя"];
  return map[day];
}

export default function SchedulePage() {
  const [games, setGames] = useState<Game[]>([]);
  const [competition, setCompetition] = useState<Competition>("top_league");

  const [selectedDate, setSelectedDate] = useState<string>("");

  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/schedule")
      .then(async (r) => {
        const text = await r.text();

        if (!r.ok) {
          throw new Error(text || "Schedule API error");
        }

        if (!text) {
          return [];
        }

        return JSON.parse(text) as Game[];
      })
      .then((data: Game[]) => {
        setGames(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Schedule fetch error:", err);
        setGames([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const competitionGames = useMemo(() => {
    return games.filter((g) => (g.competition || "vnl") === competition);
  }, [games, competition]);
  const days = useMemo(() => {
    const map = new Map<string, Game>();

    competitionGames.forEach((g) => {
      if (!map.has(g.date)) {
        map.set(g.date, g);
      }
    });

    return Array.from(map.values()).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
  }, [competitionGames]);

  useEffect(() => {
    if (competitionGames.length === 0) {
      setSelectedDate("");
      setPage(0);
      return;
    }

    const sorted = [...competitionGames].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    const todayStr = new Date().toLocaleDateString("sv-SE");

    const nearest = sorted.find((g) => g.date >= todayStr) || sorted[0];

    setSelectedDate(nearest.date);
    setPage(0);
  }, [competition, competitionGames]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(days.length / 4));
  }, [days.length]);

  useEffect(() => {
    if (!selectedDate || days.length === 0) return;
    const idx = days.findIndex((d) => d.date === selectedDate);
    if (idx >= 0) setPage(Math.floor(idx / 4));
  }, [selectedDate, days]);

  const pageDays = useMemo(() => {
    const start = page * 4;
    return days.slice(start, start + 4);
  }, [days, page]);

  const filteredGames = useMemo(
    () => competitionGames.filter((g) => g.date === selectedDate),
    [competitionGames, selectedDate],
  );

  const monthTitle = useMemo(() => {
    if (!selectedDate) return "";
    return getMonthLabelMN(selectedDate);
  }, [selectedDate]);

  const canPrev = page > 0;
  const canNext = page < totalPages - 1;

  return (
    <div className="max-w-md mx-auto min-h-screen bg-black">
      {/* COMPETITION SELECTOR */}
      <div className="px-4 pt-4">
        <div className="grid grid-cols-2 gap-2">
                    <button
            type="button"
            onClick={() => setCompetition("top_league")}
            className={`flex-1 min-w-0 px-2 py-2 rounded-full text-[10px] font-semibold border whitespace-nowrap transition ${
              competition === "top_league"
                ? "bg-white text-black border-white"
                : "bg-black text-gray-400 border-white/20"
            }`}
          >
            Үндэсний дээд лиг
          </button>
          <button
            type="button"
            onClick={() => setCompetition("vnl")}
            className={`flex-1 min-w-0 px-2 py-2 rounded-full text-[10px] font-semibold border whitespace-nowrap transition ${
              competition === "vnl"
                ? "bg-white text-black border-white"
                : "bg-black text-gray-400 border-white/20"
            }`}
          >
            Дэлхийн Волейбол
          </button>


        </div>
      </div>
      {/* HEADER */}
      <div className="px-4 pt-4 pb-2 sticky top-0 bg-black z-10 ">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-white tracking-wide">
            {monthTitle}
          </h1>
        </div>

        {/* DATE SELECTOR (7-day) */}

        {/* DATE SELECTOR */}
        <div className="flex items-center gap-2 mt-3 pb-3">
          <button
            onClick={() => canPrev && setPage((p) => Math.max(0, p - 1))}
            disabled={!canPrev}
            className={`shrink-0 p-1 transition ${
              canPrev
                ? "text-gray-300 hover:text-white"
                : "text-gray-600 opacity-40"
            }`}
            aria-label="Previous days"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="flex flex-1 items-center justify-between gap-2 min-w-0">
            {pageDays.map((d) => {
              const isSelected = d.date === selectedDate;
              const date = new Date(`${d.date}T12:00:00`);

              return (
                <button
                  key={d.date}
                  onClick={() => setSelectedDate(d.date)}
                  className={`
            flex-1 min-w-0 h-[70px]
            flex flex-col items-center justify-center
            rounded-[17px] border
            transition-all duration-300 ease-out
            ${
              isSelected
                ? "bg-[#6048B5] border-[#6048B5] text-white -translate-y-1.5 scale-[1.04] shadow-[0_8px_18px_rgba(96,72,181,0.35)]"
                : "bg-white border-gray-200 text-gray-400 shadow-[0_2px_6px_rgba(0,0,0,0.08)] hover:-translate-y-0.5"
            }
          `}
                >
                  <span
                    className={`text-[10px] font-semibold uppercase leading-tight ${
                      isSelected ? "text-white/75" : "text-gray-400"
                    }`}
                  >
                    {getWeekLabelMN(d.date)}
                  </span>

                  <span
                    className={`text-[21px] font-extrabold leading-tight tabular-nums ${
                      isSelected ? "text-white" : "text-gray-500"
                    }`}
                  >
                    {String(date.getDate()).padStart(2, "0")}
                  </span>

                  <span
                    className={`text-[10px] leading-tight ${
                      isSelected ? "text-white/70" : "text-gray-400"
                    }`}
                  >
                    {String(date.getMonth() + 1).padStart(2, "0")} сар
                  </span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() =>
              canNext && setPage((p) => Math.min(totalPages - 1, p + 1))
            }
            disabled={!canNext}
            className={`shrink-0 p-1 transition ${
              canNext
                ? "text-gray-300 hover:text-white"
                : "text-gray-600 opacity-40"
            }`}
            aria-label="Next days"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="text-[10px] text-gray-500 text-center">
          {days.length > 0 ? `${page + 1}/${totalPages}` : ""}
        </div>
      </div>

      {/* MATCH LIST */}

      {/* MATCH LIST */}
      <div className="px-4 mt-4 space-y-3 pb-16">
        {loading && (
          <div className="py-20">
            <VolleyballLoader />
          </div>
        )}

        {!loading && filteredGames.length === 0 && (
          <div className="text-center text-sm text-gray-500 mt-10">
            Энэ өдөр тоглолт байхгүй
          </div>
        )}

        {!loading &&
          filteredGames.map((m) => {
            return (
              <Link
                key={m._id}
                href={`/games/${m._id}`}
                className="
            block
            bg-[#18191F]
            text-[#E5E5EA]
            border border-[#292B34]
            rounded-[21px]
            shadow-[0_4px_14px_rgba(0,0,0,0.12)]
            hover:bg-[#1D1E25]
            hover:border-[#383A46]
            transition-all duration-300
            active:scale-[0.99]
          "
              >
                <div className="px-4 py-4">
                  {/* TOP LINE */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 w-full">
                      {/* GENDER + WEEK */}
                      <div className="flex items-center justify-between gap-3">
                        <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-white/5 text-[#9899A8] border border-white/5">
                          {(() => {
                            const g = (m.gender ?? "men").toLowerCase();
                            return g === "women" ? "ЭМЭГТЭЙ" : "ЭРЭГТЭЙ";
                          })()}
                        </span>

                        <span className="text-[11px] font-medium text-[#9899A8] truncate">
                          {m.week && m.week.trim().length > 0 ? m.week : "Week"}
                        </span>
                      </div>

                      {m.description ? (
                        <div className="mt-1 text-xs font-medium text-[#A2A3AE] line-clamp-1">
                          {m.description}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* MAIN GRID */}
                  <div className="mt-4 grid grid-cols-[1fr_auto] gap-4 items-start">
                    {/* LEFT: TEAMS */}
                    <div className="relative space-y-4 min-w-0 pr-14">
                      {/* UPCOMING TIME */}
                      {!m.finished ? (
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 text-right">
                          <div className="text-[10px] text-[#888B9B] tracking-wide">
                            Эхлэх цаг
                          </div>

                          <div className="text-[22px] font-bold text-[#D5D5DD] tabular-nums">
                            {m.time}
                          </div>
                        </div>
                      ) : null}

                      {/* TEAM A */}
                      <div className="flex items-center gap-3 min-w-0">
                   <div className="relative w-[34px] h-[34px] min-w-[34px] min-h-[34px] shrink-0 rounded-full border border-white/10 bg-[#242630] overflow-hidden">
  <Image
    src={m.teamA.logo}
    alt={m.teamA.name}
    fill
    sizes="34px"
    className="object-contain p-1"
  />
</div>

                        <div className="min-w-0">
                          <div className="text-[14px] font-medium text-[#D5D5DD]">
                            {m.teamA.name}
                          </div>
                        </div>
                      </div>

                      {/* TEAM B */}
                      <div className="flex items-center gap-3 min-w-0">
               <div className="relative w-[34px] h-[34px] min-w-[34px] min-h-[34px] shrink-0 rounded-full border border-white/10 bg-[#242630] overflow-hidden">
  <Image
    src={m.teamB.logo}
    alt={m.teamB.name}
    fill
    sizes="34px"
    className="object-contain p-1"
  />
</div>

                        <div className="min-w-0">
                          <div className="text-[14px] font-medium text-[#D5D5DD]">
                            {m.teamB.name}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT: SETS + SCORE */}
                    {m.finished ? (
                      <div className="shrink-0 flex items-center gap-3">
                        {(m.sets?.length ?? 0) > 0 ? (
                          <div className="flex flex-col justify-between h-[56px]">
                            {/* SET A */}
                            <div className="flex justify-end gap-2 text-[12px] tabular-nums font-normal">
                              {m.sets!.map((s, i) => {
                                const norm = String(s)
                                  .replace(":", "-")
                                  .replace("–", "-");

                                const [aStr, bStr] = norm
                                  .split("-")
                                  .map((x) => x?.trim());

                                const a = Number(aStr);
                                const b = Number(bStr);

                                const aWin =
                                  Number.isFinite(a) && Number.isFinite(b)
                                    ? a > b
                                    : false;

                                return (
                                  <span
                                    key={i}
                                    className={
                                      aWin ? "text-gray-100" : "text-gray-500"
                                    }
                                  >
                                    {aStr}
                                  </span>
                                );
                              })}
                            </div>

                            {/* SET B */}
                            <div className="flex justify-end gap-2 text-[12px] tabular-nums font-semibold">
                              {m.sets!.map((s, i) => {
                                const norm = String(s)
                                  .replace(":", "-")
                                  .replace("–", "-");

                                const [aStr, bStr] = norm
                                  .split("-")
                                  .map((x) => x?.trim());

                                const a = Number(aStr);
                                const b = Number(bStr);

                                const bWin =
                                  Number.isFinite(a) && Number.isFinite(b)
                                    ? b > a
                                    : false;

                                return (
                                  <span
                                    key={i}
                                    className={
                                      bWin ? "text-gray-100" : "text-gray-500"
                                    }
                                  >
                                    {bStr}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="pt-1 text-sm text-gray-500"></div>
                        )}

                        {/* FINAL SCORE */}
                        {(() => {
                          const scoreA = m.score?.a ?? 0;
                          const scoreB = m.score?.b ?? 0;

                          const aWin = scoreA > scoreB;
                          const bWin = scoreB > scoreA;

                          return (
                            <div className="text-right flex flex-col justify-center h-[56px]">
                              <div className="flex flex-col items-end gap-3">
                                <div
                                  className={`text-3xl font-extrabold leading-none tabular-nums ${
                                    aWin ? "text-gray-100" : "text-gray-500"
                                  }`}
                                >
                                  {scoreA}
                                </div>

                                <div
                                  className={`text-3xl font-extrabold leading-none tabular-nums ${
                                    bWin ? "text-gray-100" : "text-gray-500"
                                  }`}
                                >
                                  {scoreB}
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    ) : (
                      <div className="shrink-0 text-right"></div>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
      </div>
    </div>
  );
}
