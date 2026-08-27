import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authHeaders } from "../lib/auth";

import { Gem, Play, RadioTower } from "lucide-react";

import HlsPlayer from "../components/video/HlsPlayer";
import { getDeviceId } from "../lib/device";
import { apiUrl } from "../lib/api";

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

export default function LivePage() {
  const navigate = useNavigate();

  const [tab, setTab] = useState<"live" | "replay">("live");

  const [matches, setMatches] = useState<Match[]>([]);

  const [todayLabel, setTodayLabel] = useState("");

  const [competitions, setCompetitions] = useState<Competition[]>([]);

  const [videos, setVideos] = useState<ReplayVideo[]>([]);

  const [selectedCompetition, setSelectedCompetition] = useState("");

  const [isPro, setIsPro] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [loadingAccess, setLoadingAccess] = useState(true);

  const [proPopup, setProPopup] = useState(false);

  const [replayOpen, setReplayOpen] = useState(false);

  const [replayUrl, setReplayUrl] = useState("");

  const [replayTitle, setReplayTitle] = useState("");

  const [disabledComps, setDisabledComps] = useState<Record<string, boolean>>(
    {},
  );

  /* ================= MATCHES ================= */

  useEffect(() => {
    const loadMatches = async () => {
      try {
        const res = await fetch(apiUrl("/api/matches"));

        const data: Match[] = await res.json();

        setMatches(data);
      } catch (error) {
        console.error("Matches load error:", error);
      }
    };

    loadMatches();

    const label = new Date().toLocaleDateString("mn-MN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    setTodayLabel(label);
  }, []);

  /* ================= ACCESS ================= */

  useEffect(() => {
    const checkAccess = async () => {
      try {
        const deviceId = getDeviceId();

const res = await fetch(
  apiUrl("/api/auth/me"),
  {
    headers: {
      "x-device-id": deviceId,
      "x-client": "mobile",
      ...authHeaders(),
    },
  },
);

        const data = await res.json();

        if (data.forceLogout) {
          setIsLoggedIn(false);
          setIsPro(false);

          navigate("/login", {
            replace: true,
          });

          return;
        }

        if (!data.user) {
          setIsLoggedIn(false);
          setIsPro(false);
          return;
        }

        setIsLoggedIn(true);
        setIsPro(Boolean(data.isPro));
      } catch (error) {
        console.error("Access check error:", error);
      } finally {
        setLoadingAccess(false);
      }
    };

    checkAccess();
  }, [navigate]);

  /* ================= REPLAY COMPETITIONS ================= */

  useEffect(() => {
    if (tab !== "replay") {
      return;
    }

    const loadCompetitions = async () => {
      try {
        const res = await fetch(apiUrl("/api/competitions"));

        const data: Competition[] = await res.json();

        setCompetitions(data);
      } catch (error) {
        console.error("Competition error:", error);
      }
    };

    loadCompetitions();
  }, [tab]);

  const pickCompetition = async (id: string) => {
    if (disabledComps[id]) {
      return;
    }

    try {
      const res = await fetch(apiUrl(`/api/replay?competitionId=${id}`));

      const data: ReplayVideo[] = await res.json();

      if (!data || data.length === 0) {
        setDisabledComps((prev) => ({
          ...prev,
          [id]: true,
        }));

        return;
      }

      setSelectedCompetition(id);
      setVideos(data);
    } catch (error) {
      console.error("Replay load error:", error);
    }
  };

  const openReplay = (url: string, title: string) => {
    if (loadingAccess) return;

    if (!isLoggedIn) {
      navigate("/login");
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
    <div
      className="
        min-h-screen
        bg-gradient-to-b
        from-[#020617]
        via-[#020617]
        to-black
        flex
        flex-col
        items-center
        justify-start
        p-4
        pt-8
        pb-28
      "
    >
      <div className="w-full max-w-md">
        {/* PRO WARNING */}

        {!isPro && !loadingAccess && (
          <div className="mb-6">
            <div
              className="
                  relative
                  overflow-hidden
                  rounded-2xl
                  border
                  border-violet-400/40
                  bg-gradient-to-r
                  from-[#12071f]
                  via-[#1a0d2e]
                  to-[#0b0617]
                  text-violet-200
                  text-[11px]
                  font-bold
                  tracking-wider
                  text-center
                  py-3
                  shadow-[0_0_25px_rgba(168,85,247,0.25)]
                "
            >
              <Gem className="inline mr-1" size={12} />
              Зөвхөн Pro эрхтэй хэрэглэгч үзэх боломжтой
            </div>
          </div>
        )}

        {/* MAIN BOX */}

        <div className="relative">
          <div
            className="
              absolute
              -inset-1
              rounded-3xl
              bg-gradient-to-r
              from-purple-600
              via-purple-600
              to-purple-600
              blur
              opacity-60
            "
          />

          <div
            className="
              relative
              bg-[#020617]
              rounded-3xl
              border
              border-white/10
              p-4
              text-white
            "
          >
            {/* TABS */}

            <div className="flex gap-2 mb-3">
              <button
                onClick={() => {
                  setTab("live");
                  setSelectedCompetition("");
                }}
                className={`
                  flex-1
                  py-1.5
                  rounded-lg
                  text-[11px]
                  font-bold
                  tracking-wider
                  transition
                  ${
                    tab === "live"
                      ? "bg-red-600 text-white shadow-md"
                      : "bg-[#121726] text-gray-400"
                  }
                `}
              >
                Шууд
              </button>

              <button
                onClick={() => setTab("replay")}
                className={`
                  flex-1
                  py-1.5
                  rounded-lg
                  text-[11px]
                  font-bold
                  tracking-wider
                  transition
                  ${
                    tab === "replay"
                      ? "bg-cyan-600 text-white shadow-md"
                      : "bg-[#121726] text-gray-400"
                  }
                `}
              >
                <Play className="inline mr-1" size={12} />
                Нөхөж үзэх
              </button>
            </div>

            {/* LIVE */}

            {tab === "live" && (
              <>
                <div
                  className="
                    text-center
                    font-bold
                    text-sm
                    tracking-wide
                    mb-3
                    text-white
                  "
                >
                  {todayLabel || " "} өдрийн тоглолтууд
                </div>

                <div className="space-y-4">
                  {matches.length === 0 && (
                    <div className="text-center text-sm text-gray-400 py-8">
                      Одоогоор тоглолт байхгүй
                    </div>
                  )}

                  {[...matches]
                    .sort((a, b) => {
                      const order = {
                        live: 0,
                        upcoming: 1,
                        finished: 2,
                      };

                      const diff = order[a.status] - order[b.status];

                      if (diff !== 0) {
                        return diff;
                      }

                      const toMinutes = (time: string) => {
                        const [h, m] = time.split(":").map(Number);

                        return h * 60 + m;
                      };

                      return toMinutes(a.time) - toMinutes(b.time);
                    })
                    .map((match) => (
                      <MatchRow
                        key={match._id}
                        match={match}
                        isPro={isPro}
                        isLoggedIn={isLoggedIn}
                      />
                    ))}
                </div>
              </>
            )}

            {/* REPLAY */}

            {tab === "replay" && (
              <div className="space-y-4">
                {!selectedCompetition && (
                  <div className="grid grid-cols-2 gap-3">
                    {competitions.map((competition) => (
                      <div
                        key={competition._id}
                        onClick={() => pickCompetition(competition._id)}
                        className={`
                            cursor-pointer
                            ${
                              disabledComps[competition._id]
                                ? "pointer-events-none opacity-50"
                                : ""
                            }
                          `}
                      >
                        <div
                          className="
                              bg-[#121726]
                              rounded-2xl
                              overflow-hidden
                              border
                              border-white/10
                              active:scale-[0.98]
                              transition
                            "
                        >
                          <div
                            className="
                                relative
                                w-full
                                aspect-[16/10]
                                bg-black
                              "
                          >
                            <img
                              src={competition.logo}
                              alt={competition.name}
                              className="
                                  absolute
                                  inset-0
                                  w-full
                                  h-full
                                  object-cover
                                "
                            />

                            <div className="absolute inset-0 bg-black/10" />
                          </div>
                        </div>

                        <div
                          className="
                              mt-2
                              text-center
                              text-xs
                              font-extrabold
                              text-white/90
                            "
                        >
                          {competition.name}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedCompetition && (
                  <>
                    <button
                      onClick={() => {
                        setSelectedCompetition("");

                        setVideos([]);
                      }}
                      className="
                        relative
                        overflow-hidden
                        flex
                        items-center
                        gap-2
                        px-4
                        py-2
                        rounded-xl
                        bg-gradient-to-r
                        from-[#0f172a]
                        to-[#1e293b]
                        text-white
                        text-sm
                        font-semibold
                        shadow-lg
                      "
                    >
                      <span>⟵</span>

                      <span>Буцах</span>
                    </button>

                    <div className="grid grid-cols-2 gap-3">
                      {videos.map((video) => (
                        <div
                          key={video._id}
                          onClick={() =>
                            openReplay(video.videoUrl, video.title)
                          }
                          className="cursor-pointer"
                        >
                          <div
                            className="
                                bg-[#121726]
                                rounded-2xl
                                overflow-hidden
                                border
                                border-white/10
                                active:scale-[0.98]
                                transition
                              "
                          >
                            <div className="relative w-full aspect-video bg-black">
                              <img
                                src={video.thumbnail}
                                alt={video.title}
                                className="
                                    absolute
                                    inset-0
                                    w-full
                                    h-full
                                    object-cover
                                  "
                              />
                            </div>
                          </div>

                          <div
                            className="
                                mt-2
                                text-center
                                text-xs
                                font-bold
                                text-white/90
                                leading-tight
                                line-clamp-2
                              "
                          >
                            {video.title}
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

      {/* PRO POPUP */}

      {proPopup && (
        <div
          className="
            fixed
            inset-0
            bg-black/70
            backdrop-blur-md
            flex
            items-center
            justify-center
            z-[100]
            p-4
          "
        >
          <div className="relative w-[320px] max-w-full">
            <div
              className="
                absolute
                -inset-1
                rounded-[30px]
                bg-gradient-to-r
                from-violet-600
                via-fuchsia-500
                to-purple-600
                blur-xl
                opacity-40
              "
            />

            <div
              className="
                relative
                overflow-hidden
                rounded-[30px]
                border
                border-white/10
                bg-[#070b18]
                p-6
                text-center
                text-white
              "
            >
              <div className="relative">
                <div className="text-2xl font-black">Pro эрх шаардлагатай</div>

                <div className="mt-2 text-sm text-white/60">
                  Тоглолт үзэхийн тулд эрх сунгана уу
                </div>

                <button
                  onClick={() => navigate("/packages")}
                  className="
                    mt-5
                    w-full
                    rounded-2xl
                    bg-gradient-to-r
                    from-violet-600
                    to-fuchsia-600
                    py-3
                    font-black
                    shadow-[0_0_30px_rgba(168,85,247,0.45)]
                  "
                >
                  Pro авах
                </button>

                <button
                  onClick={() => setProPopup(false)}
                  className="
                    mt-3
                    text-xs
                    text-gray-400
                  "
                >
                  Хаах
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REPLAY PLAYER */}

      <div
        className={`
          fixed
          inset-0
          z-[100]
          flex
          items-center
          justify-center
          p-4
          transition-all
          duration-300
          ${
            replayOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }
        `}
      >
        <div
          className="
            absolute
            inset-0
            bg-black/75
            backdrop-blur-md
          "
          onClick={() => setReplayOpen(false)}
        />

        <div
          className="
            relative
            w-full
            max-w-3xl
          "
        >
          <div
            className="
              absolute
              inset-0
              rounded-[28px]
              bg-gradient-to-r
              from-cyan-400
              via-blue-500
              to-purple-500
            "
          />

          <div
            className="
              relative
              rounded-[28px]
              bg-[#0f172a]
              m-[1.5px]
            "
          >
            <div
              className="
                overflow-hidden
                rounded-[28px]
                border
                border-white/10
                bg-[#050812]
              "
            >
              <div
                className="
                  px-4
                  py-3
                  border-b
                  border-white/10
                "
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div
                      className="
                        text-[10px]
                        uppercase
                        tracking-[0.25em]
                        text-cyan-300/80
                        font-bold
                      "
                    >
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
                    className="
                      px-3
                      py-1.5
                      rounded-xl
                      text-[11px]
                      font-bold
                      bg-red-600/90
                      text-white
                    "
                  >
                    Хаах
                  </button>
                </div>
              </div>

              <div className="p-3">
                <div
                  className="
                    relative
                    w-full
                    aspect-video
                    rounded-2xl
                    overflow-hidden
                    bg-black
                    border
                    border-white/10
                  "
                >
                  {replayUrl && (
                    <VideoRenderer url={replayUrl} title={replayTitle} />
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

/* ================= PLAYER ================= */

function getPlayerType(url: string): "iframe" | "hls" | "mp4" {
  const u = url.toLowerCase();

  if (
    u.includes("livepush.io") ||
    u.includes("rumble.com") ||
    u.includes("/embed/") ||
    u.includes("iframe")
  ) {
    return "iframe";
  }

  if (u.includes(".m3u8")) {
    return "hls";
  }

  if (u.includes(".mp4")) {
    return "mp4";
  }

  return "iframe";
}

function VideoRenderer({ url, title }: { url: string; title: string }) {
  const type = getPlayerType(url);

  if (type === "iframe") {
    return (
      <iframe
        src={url}
        className="
          absolute
          inset-0
          w-full
          h-full
        "
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        title={title}
      />
    );
  }

  if (type === "mp4") {
    return (
      <video
        src={url}
        controls
        autoPlay
        playsInline
        className="
          absolute
          inset-0
          w-full
          h-full
        "
      />
    );
  }

  return <HlsPlayer src={url} title={title} />;
}

/* ================= TEAM NAME ================= */

function ScrollingName({ name }: { name: string }) {
  const shouldScroll = name.length > 9;

  return (
    <div className="overflow-hidden">
      {shouldScroll ? (
        <div
          className="
            whitespace-nowrap
            font-semibold
            text-sm
          "
        >
          {name}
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
  const navigate = useNavigate();

  const [popup, setPopup] = useState(false);

  const [playerOpen, setPlayerOpen] = useState(false);

  const [playerUrl, setPlayerUrl] = useState("");

  const isLive = match.status === "live";

  const isUpcoming = match.status === "upcoming";

  const isFinished = match.status === "finished";

  const genderMN = (gender: string) => {
    if (gender === "men") {
      return "Эрэгтэй";
    }

    if (gender === "women" || gender === "woman") {
      return "Эмэгтэй";
    }

    return gender;
  };

  const handleClick = () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    if (!isPro) {
      setPopup(true);
      return;
    }

    if (isFinished) {
      return;
    }

    if (match.liveUrl) {
      setPlayerUrl(match.liveUrl);

      setPlayerOpen(true);
    }
  };

  return (
    <>
      <div
        onClick={handleClick}
        className={`
          relative
          rounded-2xl
          p-3
          transition
          ${
            isLive
              ? "bg-gradient-to-r from-red-900/40 to-red-600/20 border border-red-500/40 cursor-pointer"
              : isUpcoming
                ? "bg-gradient-to-r from-gray-800/40 to-gray-700/20 border border-amber-400/50 shadow-[0_0_20px_rgba(251,191,36,0.25)] cursor-pointer"
                : "bg-gradient-to-r from-gray-800/40 to-gray-700/20 border border-gray-500/30 opacity-60"
          }
        `}
      >
        {/* STATUS */}

        <div className="relative mb-2">
          <div
            className="
              absolute
              left-0
              top-0
              text-[10px]
              font-bold
              tracking-widest
            "
          >
            {isLive && (
              <span className="text-red-400 border rounded-full px-2 py-1">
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

        {/* COMPETITION */}

        {match.competition && (
          <div className="flex justify-center pt-3">
            <div
              className="
                text-center
                text-[10px]
                font-bold
                tracking-widest
                text-white
                pt-3
              "
            >
              {match.competition}
            </div>
          </div>
        )}

        {/* TIME */}

        <div className="flex justify-between text-xs mb-2">
          <span>{genderMN(match.gender)}</span>

          <span className="font-bold">{match.time}</span>
        </div>

        {/* TEAMS */}

        <div className="flex items-center gap-2">
          <div
            className="
              flex
              items-center
              gap-2
              min-w-0
              flex-1
            "
          >
            {match.logoA && (
              <img
                src={match.logoA}
                alt={match.teamA}
                className="
                  w-8
                  h-8
                  object-contain
                  shrink-0
                "
              />
            )}

            <div className="min-w-0 flex-1 max-w-[100px]">
              <ScrollingName name={match.teamA} />
            </div>
          </div>

          <span
            className="
              text-xs
              text-gray-400
              font-bold
              shrink-0
            "
          >
            VS
          </span>

          <div
            className="
              flex
              items-center
              gap-2
              min-w-0
              flex-1
              justify-end
            "
          >
            <div className="min-w-0 flex-1 max-w-[100px] text-right">
              <ScrollingName name={match.teamB} />
            </div>

            {match.logoB && (
              <img
                src={match.logoB}
                alt={match.teamB}
                className="
                  w-8
                  h-8
                  object-contain
                  shrink-0
                "
              />
            )}
          </div>
        </div>
      </div>

      {/* PRO POPUP */}

      {popup && (
        <div
          className="
            fixed
            inset-0
            bg-black/70
            backdrop-blur
            flex
            items-center
            justify-center
            z-[120]
            p-4
          "
        >
          <div className="relative w-[320px]">
            <div
              className="
                absolute
                -inset-1
                rounded-3xl
                bg-gradient-to-r
                from-violet-500
                via-fuchsia-500
                to-purple-600
                blur
                opacity-70
              "
            />

            <div
              className="
                relative
                bg-[#05010b]
                border
                border-violet-400/30
                rounded-3xl
                p-6
                text-center
              "
            >
              <div className="text-xl font-extrabold mb-2">
                Pro эрх шаардлагатай
              </div>

              <div className="text-xs text-violet-200/80 mb-5">
                Тоглолт үзэхийн тулд эрх сунгана уу
              </div>

              <button
                onClick={() => navigate("/packages")}
                className="
                  w-full
                  py-2.5
                  rounded-xl
                  font-bold
                  bg-gradient-to-r
                  from-violet-600
                  to-fuchsia-600
                  shadow-[0_0_25px_rgba(168,85,247,0.5)]
                  mb-2
                "
              >
                Эрх сунгах
              </button>

              <button
                onClick={() => setPopup(false)}
                className="text-xs text-gray-400"
              >
                Хаах
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIVE PLAYER */}

      {playerOpen && (
        <div
          className="
            fixed
            inset-0
            z-[150]
            bg-[#05060b]
            text-white
            overflow-y-auto
          "
        >
          <button
            onClick={() => {
              setPlayerOpen(false);

              setPlayerUrl("");
            }}
            className="
              fixed
              top-4
              right-4
              z-[160]
              w-11
              h-11
              rounded-full
              bg-white/10
              text-white
              text-xl
              font-black
            "
          >
            ×
          </button>

          <div
            className="
              min-h-screen
              w-full
              max-w-6xl
              mx-auto
              px-4
              pt-6
              pb-8
            "
          >
            <div className="flex items-center gap-3 pr-14">
              <div
                className="
                  w-12
                  h-12
                  rounded-2xl
                  bg-gradient-to-br
                  from-red-500
                  to-pink-600
                  flex
                  items-center
                  justify-center
                  shrink-0
                "
              >
                <RadioTower />
              </div>

              <div className="min-w-0">
                <div className="text-xl font-black">VolleyLive</div>

                <div className="text-gray-500 text-sm">Streaming</div>
              </div>

              <div
                className="
                  ml-auto
                  flex
                  items-center
                  gap-2
                  px-3
                  py-2
                  rounded-xl
                  border
                  border-cyan-400/40
                  bg-cyan-400/10
                  text-cyan-300
                  font-black
                  text-xs
                "
              >
                <Gem size={14} />
                ЭРХТЭЙ
              </div>
            </div>

            <div
              className="
                mt-6
                rounded-[28px]
                overflow-hidden
                bg-black
                border
                border-white/10
              "
            >
              <div className="relative w-full aspect-video bg-black">
                {playerUrl && (
                  <VideoRenderer url={playerUrl} title="Live Player" />
                )}
              </div>
            </div>

            <div
              className="
                mt-5
                rounded-[28px]
                bg-[#111219]
                border
                border-white/10
                p-5
              "
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-white text-2xl font-black leading-tight">
                  {match.teamA} vs {match.teamB}
                </h2>

                <div
                  className="
                    shrink-0
                    px-4
                    py-2
                    rounded-full
                    border
                    border-pink-500/40
                    bg-pink-500/10
                    text-pink-400
                    font-black
                    text-sm
                  "
                >
                  ● LIVE
                </div>
              </div>

              <p className="mt-4 text-gray-400 text-sm">
                Stream {match.time} цагт эхэлнэ.
              </p>

              <p className="mt-2 text-gray-500 text-xs">
                {match.competition || "VolleyLive"}
                {" • "}
                {match.gender === "men" ? "Эрэгтэй" : "Эмэгтэй"}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
