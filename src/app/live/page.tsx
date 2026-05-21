"use client";

import { useEffect, useState } from "react";
import { getDeviceId } from "@/src/lib/device";
import { Play, Globe, History } from "lucide-react";
import { Gem } from "lucide-react";
import { Hd } from "lucide-react";

/* ================= TYPES ================= */

type MatchStatus = "live" | "upcoming" | "finished";

interface Match {
  _id: string;
  date: string;
  teamA: string;
  teamB: string;
  logoA: string;
  logoB: string;
  gender: string;
  time: string;
  status: MatchStatus;
  liveUrl: string;
  competition?: string;
}

interface Competition {
  _id: string;
  name: string;
  logo: string;
}

interface ReplayVideo {
  _id: string;
  title: string;
  thumbnail: string;
  videoUrl: string;
  competitionId: string;
}

/* ================= PAGE ================= */

export default function LivePage() {
  const [tab, setTab] = useState<"live" | "replay">("live");
  const [matches, setMatches] = useState<Match[]>([]);
  const [todayLabel, setTodayLabel] = useState<string>("");

  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [videos, setVideos] = useState<ReplayVideo[]>([]);
  const [selectedCompetition, setSelectedCompetition] = useState<string>("");

  const [isPro, setIsPro] = useState<boolean>(false);
  const [proPopup, setProPopup] = useState(false);

  const [replayOpen, setReplayOpen] = useState(false);
  const [replayUrl, setReplayUrl] = useState("");
  const [replayTitle, setReplayTitle] = useState("");

  const [loadingAccess, setLoadingAccess] = useState(true);

  const [disabledComps, setDisabledComps] = useState<Record<string, boolean>>(
    {},
  );

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  /* ================= LOAD MATCHES ================= */

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/matches");
      const data: Match[] = await res.json();
      setMatches(data);
    };
    load();

    const label = new Date().toLocaleDateString("mn-MN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    setTodayLabel(label);
  }, []);

  /* ================= CHECK ACCESS ================= */
  useEffect(() => {
    const check = async () => {
      const deviceId = getDeviceId();

      const res = await fetch("/api/auth/me", {
        headers: {
          "x-device-id": deviceId,
        },
      });

      const data = await res.json();

      if (data.forceLogout) {
        window.location.href = "/login";
        return;
      }

      if (!data.user) {
        setIsLoggedIn(false);
        setLoadingAccess(false);
        return;
      }

      if (!data.user) {
        setIsLoggedIn(false);
        setLoadingAccess(false);
        return;
      }
      setIsLoggedIn(true);

      setIsPro(data.isPro);
      setLoadingAccess(false);
    };

    check();
  }, []);

  /* ================= REPLAY ================= */
  useEffect(() => {
    if (tab !== "replay") return;
    fetch("/api/competitions")
      .then((r) => r.json())
      .then((data: Competition[]) => setCompetitions(data));
  }, [tab]);

  const pickCompetition = async (id: string) => {
    // өмнө нь тоглолтгүй гэж мэдэгдсэн бол даруулахгүй
    if (disabledComps[id]) return;

    const res = await fetch(`/api/replay?competitionId=${id}`);
    const data: ReplayVideo[] = await res.json();

    // video байхгүй
    if (!data || data.length === 0) {
      setDisabledComps((p) => ({ ...p, [id]: true }));
      return;
    }

    // video байвал хэвийн нээнэ
    setSelectedCompetition(id);
    setVideos(data);
  };

  const openReplay = (url: string, title: string) => {
    if (loadingAccess) return;

    if (!isLoggedIn) {
      window.location.href = "/login";
      return;
    }

    if (!isPro) {
      setProPopup(true);
      return;
    }

    if (!url) return;

    setReplayTitle(title);
    setReplayUrl(url);
    setReplayOpen(true);
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-[#020617] via-[#020617] to-black flex flex-col items-center justify-start p-4 pt-8 mb-15">
      <div className="w-full max-w-md ">
        {!isPro && !loadingAccess && (
          <div className="mb-6">
            <div
              className="
      relative overflow-hidden
      rounded-2xl
      border border-violet-400/40
      bg-gradient-to-r from-[#12071f] via-[#1a0d2e] to-[#0b0617]
      text-violet-200
      text-[11px] font-bold tracking-wider
      text-center py-3
      shadow-[0_0_25px_rgba(168,85,247,0.25)]
    "
            >
              {/* subtle glow */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.25),transparent_60%)]" />

              <span className="relative">
                <Gem className="inline mr-1" size={12} /> Зөвхөн Pro эрхтэй
                хэрэглэгч үзэх боломжтой
              </span>
            </div>
          </div>
        )}

        <div className="relative">
          <div className=" absolute -inset-1 rounded-3xl bg-linear-to-r from-purple-600 via-purple-600 to-purple-600 blur opacity-60 animate-pulseGlow" />

          <div className="relative bg-[#020617] rounded-3xl border border-white/10 p-4 text-white">
            {/* TABS */}
            <div className="flex gap-2 mb-3">
              <button
                onClick={() => {
                  setTab("live");
                  setSelectedCompetition("");
                }}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold tracking-wider transition ${
                  tab === "live"
                    ? "bg-red-600 text-white shadow-md"
                    : "bg-[#121726] text-gray-400 hover:text-white"
                }`}
              >
                Шууд
              </button>

              <button
                onClick={() => {
                  setTab("replay");
                }}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold tracking-wider transition ${
                  tab === "replay"
                    ? "bg-cyan-600 text-white shadow-md"
                    : "bg-[#121726] text-gray-400 hover:text-white"
                }`}
              >
                <Play className="inline mr-1" size={12} /> Нөхөж үзэх
              </button>
            </div>

            {/* HEADER */}
            {tab === "live" && (
              <div className="text-center font-bold text-sm tracking-wide mb-3 text-white">
                {todayLabel || " "} өдрийн тоглолтууд
              </div>
            )}

            {/* LIVE LIST */}
            {tab === "live" && (
              <div className="space-y-4">
                {matches.length === 0 && (
                  <div className="text-center text-sm text-gray-400 py-8">
                    Одоогоор тоглолт байхгүй
                  </div>
                )}

                {[...matches]
                  .sort((a, b) => {
                    const toMin = (t: string) => {
                      const [h, m] = t.split(":").map(Number);
                      return h * 60 + m;
                    };
                    return toMin(a.time) - toMin(b.time);
                  })
                  .map((m) => (
                    <MatchRow
                      key={m._id}
                      match={m}
                      isPro={isPro}
                      isLoggedIn={isLoggedIn}
                    />
                  ))}
              </div>
            )}

            {/* REPLAY */}
            {tab === "replay" && (
              <div className="space-y-4">
                {!isPro && !loadingAccess && (
                  <div className="text-center text-[11px] text-gray-400"></div>
                )}

                {!selectedCompetition && (
                  <div className="grid grid-cols-2 gap-3">
                    {competitions.map((c) => (
                      <div
                        key={c._id}
                        onClick={() => pickCompetition(c._id)}
                        className={`cursor-pointer ${disabledComps[c._id] ? "pointer-events-none opacity-50" : ""}`}
                      >
                        {/* CARD (image only) */}

                        <div className="bg-[#121726] rounded-2xl overflow-hidden border border-white/10 hover:scale-[1.03] transition">
                          {/* Image area */}
                          <div className="relative w-full aspect-[16/10] bg-black">
                            <img
                              src={c.logo}
                              alt={c.name}
                              className="absolute inset-0 w-full h-full object-cover"
                            />

                            {/* optional dark overlay for readability */}
                            <div className="absolute inset-0 bg-black/10" />
                          </div>
                        </div>

                        {/* TEXT (outside border) */}
                        <div className="mt-2 text-center text-xs font-extrabold text-white/90">
                          {c.name}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedCompetition && (
                  <>
                    {/* <button
                      onClick={() => {
                        setSelectedCompetition("");
                        setVideos([]);
                      }}
                      className="text-xs text-cyan-400 mb-2"
                    >
                      ← Буцах
                    </button> */}

                    <button
                      onClick={() => {
                        setSelectedCompetition("");
                        setVideos([]);
                      }}
                      className="
    relative overflow-hidden
    flex items-center gap-2
    px-4 py-2
    rounded-xl
    bg-gradient-to-r from-[#0f172a] to-[#1e293b]
    text-white text-sm font-semibold
    shadow-lg
    hover:shadow-cyan-500/20
    transition-all duration-300
    group
  "
                    >
                      {/* Glow effect */}
                      <span
                        className="
    absolute inset-0
    bg-gradient-to-r from-cyan-500/0 via-cyan-400/20 to-cyan-500/0
    opacity-0 group-hover:opacity-100
    transition duration-500
  "
                      />

                      {/* Arrow */}
                      <span
                        className="
    z-10
    transform group-hover:-translate-x-2 group-hover:scale-110
    transition duration-300
  "
                      >
                        ⟵
                      </span>

                      {/* Text */}
                      <span className="z-10 tracking-wide">Буцах</span>
                    </button>

                    <div className="grid grid-cols-2 gap-3">
                      {videos.map((v) => (
                        <div
                          key={v._id}
                          onClick={() => openReplay(v.videoUrl, v.title)}
                          className="cursor-pointer"
                        >
                          {/* CARD (image only) */}
                          <div className="bg-[#121726] rounded-2xl overflow-hidden border border-white/10 hover:scale-[1.03] transition">
                            <div className="relative w-full aspect-video bg-black">
                              <img
                                src={v.thumbnail}
                                alt={v.title}
                                className="absolute inset-0 w-full h-full object-cover"
                              />
                            </div>
                          </div>

                          {/* TEXT OUTSIDE */}
                          <div className="mt-2 text-center text-xs font-bold text-white/90 leading-tight line-clamp-2">
                            {v.title}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* <div className="mt-2 p-5 rounded-3xl flex justify-center ">
        <div className="flex flex-col   text-xs text-gray-400">
          <span className="flex items-center gap-2 px-4 py-1 rounded-full ">
            <History className="w-4 h-4" />
            24/7 Шууд дамжуулалт
          </span>

          <span className="flex items-center gap-2 px-4 py-1 rounded-full ">
            <Hd className="w-4 h-4" />
            1080p дүрсний чанар
          </span>

          <span className="flex items-center gap-2 px-4 py-1 rounded-full ">
            <Play className="w-4 h-4" />
            Нөхөж үзэх боломж
          </span>

          <span className="flex items-center gap-2 px-4 py-1 rounded-full">
            <Globe className="w-4 h-4" />
            Дэлхийн шилдэг лигүүд
          </span>
        </div>
      </div> */}

      {proPopup && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur flex items-center justify-center z-50">
          <div className="relative w-[320px]">
            {/* outer glow */}
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-purple-600 blur opacity-70" />

            {/* card */}
            <div className="relative bg-[#05010b] border border-violet-400/30 rounded-3xl p-6 text-center overflow-hidden">
              {/* subtle glow overlay */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.25),transparent_60%)]" />

              {/* title */}
              <div className="relative text-xl font-extrabold mb-2 text-white">
                Pro эрх шаардлагатай
              </div>

              {/* subtitle */}
              <div className="relative text-xs text-violet-200/80 mb-5">
                Нөхөж үзэхийн тулд эрх сунгана уу
              </div>

              {/* button */}
              <button
                onClick={() => (window.location.href = "/packages")}
                className="
            relative w-full py-2.5 rounded-xl font-bold
            bg-gradient-to-r from-violet-600 to-fuchsia-600
            hover:from-violet-500 hover:to-fuchsia-500
            transition-all duration-300
            shadow-[0_0_25px_rgba(168,85,247,0.5)]
            active:scale-95
            mb-2
          "
              >
                Pro авах
              </button>

              {/* close */}
              <button
                onClick={() => setProPopup(false)}
                className="relative text-xs text-gray-400 hover:text-white"
              >
                Хаах
              </button>
            </div>
          </div>
        </div>
      )}
      <div
        className={`
    fixed inset-0 z-50 flex items-center justify-center p-4
    transition-all duration-300 ease-out
    ${replayOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}
  `}
      >
        {/* backdrop */}
        <div
          className={`
      absolute inset-0 bg-black/75 backdrop-blur-md
      transition-all duration-300
      ${replayOpen ? "opacity-100" : "opacity-0"}
    `}
        />

        {/* modal */}
        {/* <div
          className={`
      relative w-full max-w-3xl border border-cyan-400 rounded-[28px] 
      transition-all duration-300 ease-out
      ${
        replayOpen
          ? "opacity-100 scale-100 translate-y-0"
          : "opacity-0 scale-95 translate-y-6"
      }
    `}
          onClick={(e) => e.stopPropagation()}
        > */}

<div
  className={`
    relative w-full max-w-3xl
    transition-all duration-300 ease-out
    ${
      replayOpen
        ? "opacity-100 scale-100 translate-y-0"
        : "opacity-0 scale-95 translate-y-6"
    }
  `}
>
  {/* Gradient border layer */}
  <div className="absolute inset-0 rounded-[28px] bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500" />

  {/* Inner content */}
  <div
    className="relative rounded-[28px] bg-[#0f172a] m-[1.5px]"
    onClick={(e) => e.stopPropagation()}
  >
            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#050812] shadow-[0_0_40px_rgba(0,0,0,0.6)]">
              {/* top bar */}
              <div className="relative px-4 py-3 border-b border-white/10 bg-linear-to-r from-white/5 via-white/0 to-white/5">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.10),transparent_60%)]" />

                <div className="relative flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-[0.25em] text-cyan-300/80 font-bold">
                      Нөхөж үзэх
                    </div>
                    <div className="text-sm font-extrabold text-white truncate">
                      {replayTitle || "Нөхөж үзэх"}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setReplayOpen(false);
                      setReplayUrl("");
                      setReplayTitle("");
                    }}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-bold
            bg-red-600/90 text-white
            hover:bg-red-500 active:scale-95 transition"
                  >
                    Хаах
                  </button>
                </div>
              </div>

              {/* player */}
              <div className="p-3 sm:p-4">
                <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
                  {replayUrl && (
                    <iframe
                      src={replayUrl}
                      className="absolute inset-0 w-full h-full"
                      allow="autoplay; fullscreen; picture-in-picture"
                      allowFullScreen
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScrollingName({ name }: { name: string }) {
  const shouldScroll = name.length > 9;

  return (
    <div className="overflow-hidden">
      {shouldScroll ? (
        <div className="whitespace-nowrap font-semibold text-sm animate-marquee-left">
          {name} &nbsp;&nbsp;&nbsp; {name}
        </div>
      ) : (
        <span className="font-semibold text-sm">{name}</span>
      )}
    </div>
  );
}

/* ================= MATCH ROW ================= */

function MatchRow({
  match,
  isPro,
  isLoggedIn,
}: {
  match: Match;
  isPro: boolean;
  isLoggedIn: boolean;
}) {
  const [popup, setPopup] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [playerUrl, setPlayerUrl] = useState("");

  const isLive = match.status === "live";
  const isUpcoming = match.status === "upcoming";
  const isFinished = match.status === "finished";

  const genderMN = (g: string) => {
    if (g === "men") return "Эрэгтэй";
    if (g === "women" || g === "woman") return "Эмэгтэй";
    return g;
  };

  const handleClick = () => {
    // 1. Login шалгана
    if (!isLoggedIn) {
      window.location.href = "/login";
      return;
    }

    // 2. Pro шалгана
    if (!isPro) {
      setPopup(true);
      return;
    }

    // 3. Match status
    if (isFinished) return;

    // 4. Play
    if (match.liveUrl) {
      setPlayerUrl(match.liveUrl);
      setPlayerOpen(true);
    }
  };

  return (
    <>
      <div
        onClick={handleClick}
        className={`relative rounded-2xl p-3 transition ${
          isLive
            ? "bg-linear-to-r from-red-900/40 to-red-600/20 border border-red-500/40 cursor-pointer"
            : isUpcoming
              ? "bg-linear-to-r from-yellow-900/30 to-yellow-600/10 border border-yellow-400/30 cursor-pointer"
              : "bg-linear-to-r from-gray-800/40 to-gray-700/20 border border-gray-500/30 opacity-60 cursor-not-allowed"
        } ${!isFinished ? "hover:scale-[1.02]" : ""}`}
      >
        {/* TOP ROW: STATUS LEFT + COMPETITION CENTER */}

        <div className="relative mb-2">
          {/* status left */}
          <div className="absolute left-0 top-0 text-[10px] font-bold tracking-widest ">
            {isLive && (
              <span className="text-red-400 live-blink border rounded-full px-2 py-1">
                ● LIVE
              </span>
            )}
            {isUpcoming && (
              <span className="text-yellow-400 border rounded-full px-2 py-1">
                Тун удахгүй
              </span>
            )}
            {isFinished && (
              <span className="text-gray-400 border rounded-full px-2 py-1">
                Дууссан
              </span>
            )}
          </div>
        </div>

        {/* competition center */}
        {match.competition && (
          <div className="text-center text-[10px] font-bold tracking-widest text-blue-400 pt-3">
            {match.competition}
          </div>
        )}

        {/* TIME */}
        <div className="flex justify-between text-xs mb-2">
          <span>{genderMN(match.gender)}</span>
          <span className="font-bold">{match.time}</span>
        </div>

        {/* TEAMS */}
        <div className="flex items-center gap-2">
          {/* TEAM A */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {match.logoA && (
              <img
                src={match.logoA}
                className="w-8 h-8 object-contain shrink-0"
              />
            )}

            <div className="min-w-0 flex-1 max-w-[100px]">
              <ScrollingName name={match.teamA} />
            </div>
          </div>

          {/* VS */}
          <span className="text-xs text-gray-400 font-bold shrink-0">VS</span>

          {/* TEAM B */}
          <div className="flex items-center gap-2 min-w-0 flex-1 justify-end">
            <div className="min-w-0 flex-1 max-w-[100px] text-right">
              <ScrollingName name={match.teamB} />
            </div>

            {match.logoB && (
              <img
                src={match.logoB}
                className="w-8 h-8 object-contain shrink-0"
              />
            )}
          </div>
        </div>
      </div>

      {/* 🔒 POPUP */}
      {popup && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur flex items-center justify-center z-50">
          <div className="relative w-[320px]">
            {/* glow */}
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-purple-600 blur opacity-70" />

            {/* card */}
            <div className="relative bg-[#05010b] border border-violet-400/30 rounded-3xl p-6 text-center overflow-hidden">
              {/* radial glow */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.25),transparent_60%)]" />

              {/* title */}
              <div className="relative text-xl font-extrabold mb-2 text-white">
                Pro эрх шаардлагатай
              </div>

              {/* desc */}
              <div className="relative text-xs text-violet-200/80 mb-5">
                Тоглолт үзэхийн тулд эрх сунгана уу
              </div>

              {/* button */}
              <button
                onClick={() => (window.location.href = "/packages")}
                className="
            relative w-full py-2.5 rounded-xl font-bold
            bg-gradient-to-r from-violet-600 to-fuchsia-600
            hover:from-violet-500 hover:to-fuchsia-500
            transition-all duration-300
            shadow-[0_0_25px_rgba(168,85,247,0.5)]
            active:scale-95
            mb-2
          "
              >
                Эрх сунгах
              </button>

              {/* close */}
              <button
                onClick={() => setPopup(false)}
                className="relative text-xs text-gray-400 hover:text-white"
              >
                Хаах
              </button>
            </div>
          </div>
        </div>
      )}
      {playerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* backdrop (CLICK хийхэд хаагдахгүй) */}
          <div className="absolute inset-0 bg-black/75 backdrop-blur-md" />

          {/* modal */}
          <div
            className="relative w-full max-w-3xl border border-black rounded-[28px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div />

            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#050812] shadow-[0_0_40px_rgba(0,0,0,0.6)]">
              {/* top bar */}
              <div className="relative px-4 py-3 border-b border-white/10 bg-linear-to-r from-white/5 via-white/0 to-white/5">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.10),transparent_60%)]" />

                <div className="relative flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-[0.25em] text-cyan-300/80 font-bold">
                      Volley live
                    </div>
                    <div className="text-sm font-extrabold text-white truncate">
                      {match.teamA} <span className="text-gray-400">vs</span>{" "}
                      {match.teamB}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setPlayerOpen(false);
                      setPlayerUrl("");
                    }}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-bold
                bg-red-600/90 text-white
                hover:bg-red-500 active:scale-95 transition"
                  >
                    Хаах
                  </button>
                </div>
              </div>

              {/* player area */}
              <div className="p-3 sm:p-4">
                <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
                  <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.18),transparent_55%)]" />
                  <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.18),transparent_55%)]" />

                  <iframe
                    src={playerUrl}
                    className="absolute inset-0 w-full h-full"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                    title="Live Player"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-gray-400">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 border ${
                        match.status === "live"
                          ? "border-red-500/40 text-red-300 bg-red-500/10"
                          : "border-yellow-500/40 text-yellow-200 bg-yellow-500/10"
                      }`}
                    >
                      <span
                        className={`text-xs ${
                          match.status === "live" ? "live-blink" : ""
                        }`}
                      >
                        ●
                      </span>
                      {match.status === "live" ? "LIVE" : "UPCOMING"}
                    </span>
                  </div>

                  <div className="font-mono text-gray-300/80">{match.time}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// "use client";

// import { useEffect, useState } from "react";
// import { getDeviceId } from "@/src/lib/device";
// import { Play } from "lucide-react";
// import { Gem } from "lucide-react";

// /* ================= TYPES ================= */

// type MatchStatus = "live" | "upcoming" | "finished";

// interface Match {
//   _id: string;
//   date: string;
//   teamA: string;
//   teamB: string;
//   logoA: string;
//   logoB: string;
//   image: string;
//   title: string;
//   gender: string;
//   time: string;
//   status: MatchStatus;
//   liveUrl: string;
//   competition?: string;
// }

// interface Competition {
//   _id: string;
//   name: string;
//   logo: string;
// }

// interface ReplayVideo {
//   _id: string;
//   title: string;
//   thumbnail: string;
//   videoUrl: string;
//   competitionId: string;
// }

// /* ================= PAGE ================= */

// export default function LivePage() {
//   const [tab, setTab] = useState<"live" | "replay">("live");
//   const [matches, setMatches] = useState<Match[]>([]);
//   const [todayLabel, setTodayLabel] = useState<string>("");

//   const [competitions, setCompetitions] = useState<Competition[]>([]);
//   const [videos, setVideos] = useState<ReplayVideo[]>([]);
//   const [selectedCompetition, setSelectedCompetition] = useState<string>("");

//   const [isPro, setIsPro] = useState<boolean>(false);
//   const [proPopup, setProPopup] = useState(false);

//   const [replayOpen, setReplayOpen] = useState(false);
//   const [replayUrl, setReplayUrl] = useState("");
//   const [replayTitle, setReplayTitle] = useState("");

//   const [loadingAccess, setLoadingAccess] = useState(true);

//   const [disabledComps, setDisabledComps] = useState<Record<string, boolean>>(
//     {},
//   );

//   /* ================= LOAD MATCHES ================= */

//   useEffect(() => {
//     const load = async () => {
//       const res = await fetch("/api/matches");
//       const data: Match[] = await res.json();
//       setMatches(data);
//     };
//     load();

//     const label = new Date().toLocaleDateString("mn-MN", {
//       year: "numeric",
//       month: "2-digit",
//       day: "2-digit",
//     });
//     setTodayLabel(label);
//   }, []);

//   /* ================= CHECK ACCESS ================= */
//   useEffect(() => {
//     const check = async () => {
//       const deviceId = getDeviceId();

//       const res = await fetch("/api/auth/me", {
//         headers: {
//           "x-device-id": deviceId,
//         },
//       });

//       const data = await res.json();

//       if (data.forceLogout) {
//         window.location.href = "/login";
//         return;
//       }

//       setIsPro(data.isPro);
//       setLoadingAccess(false);
//     };

//     check();
//   }, []);

//   /* ================= REPLAY ================= */
//   useEffect(() => {
//     if (tab !== "replay") return;
//     fetch("/api/competitions")
//       .then((r) => r.json())
//       .then((data: Competition[]) => setCompetitions(data));
//   }, [tab]);

//   const pickCompetition = async (id: string) => {
//     if (disabledComps[id]) return;

//     const res = await fetch(`/api/replay?competitionId=${id}`);
//     const data: ReplayVideo[] = await res.json();

//     if (!data || data.length === 0) {
//       setDisabledComps((p) => ({ ...p, [id]: true }));
//       return;
//     }

//     setSelectedCompetition(id);
//     setVideos(data);
//   };

//   const openReplay = (url: string, title: string) => {
//     if (loadingAccess) return;

//     if (!isPro) {
//       setProPopup(true);
//       return;
//     }

//     if (!url) return;

//     setReplayTitle(title);
//     setReplayUrl(url);
//     setReplayOpen(true);
//   };

//   return (
//     <div className="min-h-screen bg-linear-to-b from-[#020617] via-[#020617] to-black flex items-start justify-center p-4 pt-8 mb-15">
//       <div className="w-full max-w-md">
//         {!isPro && !loadingAccess && (
//           <div className="mb-6">
//             <div
//               className="
//       relative overflow-hidden
//       rounded-2xl
//       border border-violet-400/40
//       bg-gradient-to-r from-[#12071f] via-[#1a0d2e] to-[#0b0617]
//       text-violet-200
//       text-[11px] font-bold tracking-wider
//       text-center py-3
//       shadow-[0_0_25px_rgba(168,85,247,0.25)]
//     "
//             >
//               <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.25),transparent_60%)]" />

//               <span className="relative">
//                 <Gem className="inline mr-1" size={12} /> Зөвхөн Pro эрхтэй
//                 хэрэглэгч үзэх боломжтой
//               </span>
//             </div>
//           </div>
//         )}

//         <div className="relative">
//           <div className="absolute -inset-1 rounded-3xl bg-linear-to-r from-purple-600 via-purple-600 to-purple-600 blur opacity-60 animate-pulseGlow" />

//           <div className="relative bg-[#020617] rounded-3xl border border-white/10 p-4 text-white">
//             {/* TABS */}
//             <div className="flex gap-2 mb-3">
//               <button
//                 onClick={() => {
//                   setTab("live");
//                   setSelectedCompetition("");
//                 }}
//                 className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold tracking-wider transition ${
//                   tab === "live"
//                     ? "bg-red-600 text-white shadow-md"
//                     : "bg-[#121726] text-gray-400 hover:text-white"
//                 }`}
//               >
//                 Шууд
//               </button>

//               <button
//                 onClick={() => {
//                   setTab("replay");
//                 }}
//                 className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold tracking-wider transition ${
//                   tab === "replay"
//                     ? "bg-cyan-600 text-white shadow-md"
//                     : "bg-[#121726] text-gray-400 hover:text-white"
//                 }`}
//               >
//                 <Play className="inline mr-1" size={12} /> Нөхөж үзэх
//               </button>
//             </div>

//             {/* HEADER */}
//             {tab === "live" && (
//               <div className="text-center font-bold text-sm tracking-wide mb-3 text-white">
//                 {todayLabel || " "} өдрийн тоглолтууд
//               </div>
//             )}

//             {/* LIVE LIST */}
// {tab === "live" && (
//   <div>
//     {matches.length === 0 && (
//       <div className="text-center text-sm text-gray-400 py-8">
//         Одоогоор тоглолт байхгүй
//       </div>
//     )}

//     <div className="grid grid-cols-2 gap-3">
//       {[...matches]
//         .sort((a, b) => {
//           const toMin = (t: string) => {
//             const [h, m] = t.split(":").map(Number);
//             return h * 60 + m;
//           };
//           return toMin(a.time) - toMin(b.time);
//         })
//         .map((m) => (
//           <MatchRow key={m._id} match={m} isPro={isPro} />
//         ))}
//     </div>
//   </div>
// )}

//             {/* REPLAY */}
//             {tab === "replay" && (
//               <div className="space-y-4">
//                 {!isPro && !loadingAccess && (
//                   <div className="text-center text-[11px] text-gray-400"></div>
//                 )}

//                 {!selectedCompetition && (
//                   <div className="grid grid-cols-2 gap-3">
//                     {competitions.map((c) => (
//                       <div
//                         key={c._id}
//                         onClick={() => pickCompetition(c._id)}
//                         className={`cursor-pointer ${disabledComps[c._id] ? "pointer-events-none opacity-50" : ""}`}
//                       >
//                         <div className="bg-[#121726] rounded-2xl overflow-hidden border border-white/10 hover:scale-[1.03] transition">
//                           <div className="relative w-full aspect-[16/10] bg-black">
//                             <img
//                               src={c.logo}
//                               alt={c.name}
//                               className="absolute inset-0 w-full h-full object-cover"
//                             />
//                             <div className="absolute inset-0 bg-black/10" />
//                           </div>
//                         </div>

//                         <div className="mt-2 text-center text-xs font-extrabold text-white/90">
//                           {c.name}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 )}

//                 {selectedCompetition && (
//                   <>
//                     <button
//                       onClick={() => {
//                         setSelectedCompetition("");
//                         setVideos([]);
//                       }}
//                       className="text-xs text-cyan-400 mb-2"
//                     >
//                       ← Буцах
//                     </button>
//                     <div className="grid grid-cols-2 gap-3">
//                       {videos.map((v) => (
//                         <div
//                           key={v._id}
//                           onClick={() => openReplay(v.videoUrl, v.title)}
//                           className="cursor-pointer"
//                         >
//                           <div className="bg-[#121726] rounded-2xl overflow-hidden border border-white/10 hover:scale-[1.03] transition">
//                             <div className="relative w-full aspect-video bg-black">
//                               <img
//                                 src={v.thumbnail}
//                                 alt={v.title}
//                                 className="absolute inset-0 w-full h-full object-cover"
//                               />
//                             </div>
//                           </div>

//                           <div className="mt-2 text-center text-xs font-bold text-white/90 leading-tight line-clamp-2">
//                             {v.title}
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       {proPopup && (
//         <div className="fixed inset-0 bg-black/70 backdrop-blur flex items-center justify-center z-50">
//           <div className="relative w-[320px]">
//             <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-purple-600 blur opacity-70" />

//             <div className="relative bg-[#05010b] border border-violet-400/30 rounded-3xl p-6 text-center overflow-hidden">
//               <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.25),transparent_60%)]" />

//               <div className="relative text-xl font-extrabold mb-2 text-white">
//                 Pro эрх шаардлагатай
//               </div>

//               <div className="relative text-xs text-violet-200/80 mb-5">
//                 Нөхөж үзэхийн тулд эрх сунгана уу
//               </div>

//               <button
//                 onClick={() => (window.location.href = "/packages")}
//                 className="
//             relative w-full py-2.5 rounded-xl font-bold
//             bg-gradient-to-r from-violet-600 to-fuchsia-600
//             hover:from-violet-500 hover:to-fuchsia-500
//             transition-all duration-300
//             shadow-[0_0_25px_rgba(168,85,247,0.5)]
//             active:scale-95
//             mb-2
//           "
//               >
//                 Pro авах
//               </button>

//               <button
//                 onClick={() => setProPopup(false)}
//                 className="relative text-xs text-gray-400 hover:text-white"
//               >
//                 Хаах
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {replayOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/75 backdrop-blur-md" />

//           <div
//             className="relative w-full max-w-3xl border border-cyan-400 rounded-[28px]"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#050812] shadow-[0_0_40px_rgba(0,0,0,0.6)]">
//               <div className="relative px-4 py-3 border-b border-white/10 bg-linear-to-r from-white/5 via-white/0 to-white/5">
//                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.10),transparent_60%)]" />

//                 <div className="relative flex items-center justify-between gap-3">
//                   <div className="min-w-0">
//                     <div className="text-[10px] uppercase tracking-[0.25em] text-cyan-300/80 font-bold">
//                       Нөхөж үзэх
//                     </div>
//                     <div className="text-sm font-extrabold text-white truncate">
//                       {replayTitle || "Нөхөж үзэх"}
//                     </div>
//                   </div>

//                   <button
//                     onClick={() => {
//                       setReplayOpen(false);
//                       setReplayUrl("");
//                       setReplayTitle("");
//                     }}
//                     className="px-3 py-1.5 rounded-xl text-[11px] font-bold
//                 bg-red-600/90 text-white
//                 hover:bg-red-500 active:scale-95 transition"
//                   >
//                     Хаах
//                   </button>
//                 </div>
//               </div>

//               <div className="p-3 sm:p-4">
//                 <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
//                   <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.18),transparent_55%)]" />
//                   <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.18),transparent_55%)]" />

//                   <iframe
//                     src={replayUrl}
//                     className="absolute inset-0 w-full h-full"
//                     allow="autoplay; fullscreen; picture-in-picture"
//                     allowFullScreen
//                     title="Replay Player"
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// /* ================= MATCH ROW ================= */

// function MatchRow({ match, isPro }: { match: Match; isPro: boolean }) {
//   const [popup, setPopup] = useState(false);
//   const [playerOpen, setPlayerOpen] = useState(false);
//   const [playerUrl, setPlayerUrl] = useState("");

//   const isLive = match.status === "live";
//   const isUpcoming = match.status === "upcoming";
//   const isFinished = match.status === "finished";

//   const genderMN = (g: string) => {
//     if (g === "men") return "Эрэгтэй";
//     if (g === "women" || g === "woman") return "Эмэгтэй";
//     return g;
//   };

//   const statusMN = (status: MatchStatus) => {
//     if (status === "live") return "ШУУД";
//     if (status === "upcoming") return "ТУН УДАХГҮЙ";
//     return "ДУУССАН";
//   };

//   const statusClass = isLive
//     ? "border-red-500/70"
//     : isUpcoming
//       ? "border-yellow-400/70"
//       : "border-gray-500/60";

//   const badgeClass = isLive
//     ? "bg-red-600 text-white"
//     : isUpcoming
//       ? "bg-yellow-400 text-black"
//       : "bg-gray-500 text-white";

//   const handleClick = () => {
//     if (!isPro) {
//       setPopup(true);
//       return;
//     }

//     if (isFinished) return;

//     if (match.liveUrl) {
//       setPlayerUrl(match.liveUrl);
//       setPlayerOpen(true);
//     }
//   };

//   return (
//     <>
// <div
//   onClick={handleClick}
//   className={`rounded-2xl border bg-black/40 overflow-hidden transition ${statusClass} ${
//     isFinished
//       ? "opacity-75 cursor-not-allowed"
//       : "cursor-pointer hover:scale-[1.01]"
//   }`}
// >
//   <div className="relative aspect-[24/13] bg-[#0b1220]">
//     {match.image ? (
//       <img
//         src={match.image}
//         alt={match.title || "match"}
//         className="absolute inset-0 w-full h-full object-cover"
//       />
//     ) : (
//       <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-500">
//         Зураг алга
//       </div>
//     )}

//     <div className="absolute inset-0 bg-black/20" />

//     <div
//       className={`absolute right-2 top-2 rounded-full px-2.5 py-1 text-[4px] font-extrabold tracking-wide ${badgeClass}`}
//     >
//       {statusMN(match.status)}
//     </div>
//   </div>

//   <div className="px-2.5 py-2.5 bg-[#050b16]">
//     <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-gray-200">
//       <span>{genderMN(match.gender)}</span>
//       <span>{match.time}</span>
//     </div>

//     <div className="text-[12px] font-extrabold leading-snug text-white line-clamp-2">
//       {match.title}
//     </div>
//   </div>
// </div>

//       {popup && (
//         <div className="fixed inset-0 bg-black/70 backdrop-blur flex items-center justify-center z-50">
//           <div className="relative w-[320px]">
//             <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-purple-600 blur opacity-70" />

//             <div className="relative bg-[#05010b] border border-violet-400/30 rounded-3xl p-6 text-center overflow-hidden">
//               <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.25),transparent_60%)]" />

//               <div className="relative text-xl font-extrabold mb-2 text-white">
//                 Pro эрх шаардлагатай
//               </div>

//               <div className="relative text-xs text-violet-200/80 mb-5">
//                 Тоглолт үзэхийн тулд эрх сунгана уу
//               </div>

//               <button
//                 onClick={() => (window.location.href = "/packages")}
//                 className="
//             relative w-full py-2.5 rounded-xl font-bold
//             bg-gradient-to-r from-violet-600 to-fuchsia-600
//             hover:from-violet-500 hover:to-fuchsia-500
//             transition-all duration-300
//             shadow-[0_0_25px_rgba(168,85,247,0.5)]
//             active:scale-95
//             mb-2
//           "
//               >
//                 Эрх сунгах
//               </button>

//               <button
//                 onClick={() => setPopup(false)}
//                 className="relative text-xs text-gray-400 hover:text-white"
//               >
//                 Хаах
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {playerOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/75 backdrop-blur-md" />

//           <div
//             className="relative w-full max-w-3xl border border-black rounded-[28px]"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#050812] shadow-[0_0_40px_rgba(0,0,0,0.6)]">
//               <div className="relative px-4 py-3 border-b border-white/10 bg-linear-to-r from-white/5 via-white/0 to-white/5">
//                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.10),transparent_60%)]" />

//                 <div className="relative flex items-center justify-between gap-3">
//                   <div className="min-w-0">
//                     <div className="text-[10px] uppercase tracking-[0.25em] text-cyan-300/80 font-bold">
//                       Volley live
//                     </div>
//                     <div className="text-sm font-extrabold text-white truncate">
//                       {match.title}
//                     </div>
//                   </div>

//                   <button
//                     onClick={() => {
//                       setPlayerOpen(false);
//                       setPlayerUrl("");
//                     }}
//                     className="px-3 py-1.5 rounded-xl text-[11px] font-bold
//                 bg-red-600/90 text-white
//                 hover:bg-red-500 active:scale-95 transition"
//                   >
//                     Хаах
//                   </button>
//                 </div>
//               </div>

//               <div className="p-3 sm:p-4">
//                 <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border border-white/10">
//                   <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.18),transparent_55%)]" />
//                   <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.18),transparent_55%)]" />

//                   <iframe
//                     src={playerUrl}
//                     className="absolute inset-0 w-full h-full"
//                     allow="autoplay; fullscreen; picture-in-picture"
//                     allowFullScreen
//                     title="Live Player"
//                   />
//                 </div>

//                 <div className="mt-3 flex items-center justify-between text-[11px] text-gray-400">
//                   <div className="flex items-center gap-2">
//                     <span
//                       className={`inline-flex items-center gap-1 rounded-full px-2 py-1 border ${
//                         match.status === "live"
//                           ? "border-red-500/40 text-red-300 bg-red-500/10"
//                           : "border-yellow-500/40 text-yellow-200 bg-yellow-500/10"
//                       }`}
//                     >
//                       <span
//                         className={`text-xs ${
//                           match.status === "live" ? "live-blink" : ""
//                         }`}
//                       >
//                         ●
//                       </span>
//                       {match.status === "live" ? "ШУУД" : "ТУН УДАХГҮЙ"}
//                     </span>
//                   </div>

//                   <div className="font-mono text-gray-300/80">{match.time}</div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }
