// "use client";

// import Hls from "hls.js";
// import {
//   Maximize,
//   Minimize,
//   Pause,
//   Play,
//   Settings,
//   Volume1,
//   Volume2,
//   VolumeX,
// } from "lucide-react";
// import {
//   useCallback,
//   useEffect,
//   useRef,
//   useState,
// } from "react";

// type QualityLevel = {
//   index: number;
//   label: string;
//   height: number;
// };

// type Props = {
//   src: string;
//   title?: string;
// };

// function formatTime(seconds: number) {
//   if (!Number.isFinite(seconds)) return "0:00";

//   const total = Math.floor(seconds);
//   const hours = Math.floor(total / 3600);
//   const minutes = Math.floor((total % 3600) / 60);
//   const secs = total % 60;

//   if (hours > 0) {
//     return `${hours}:${String(minutes).padStart(2, "0")}:${String(
//       secs
//     ).padStart(2, "0")}`;
//   }

//   return `${minutes}:${String(secs).padStart(2, "0")}`;
// }

// export default function HlsPlayer({ src, title }: Props) {
//   const containerRef = useRef<HTMLDivElement | null>(null);
//   const videoRef = useRef<HTMLVideoElement | null>(null);
//   const hlsRef = useRef<Hls | null>(null);
//   const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

//   const [levels, setLevels] = useState<QualityLevel[]>([]);
//   const [selectedLevel, setSelectedLevel] = useState(-1);

//   const [playing, setPlaying] = useState(false);
//   const [duration, setDuration] = useState(0);
//   const [currentTime, setCurrentTime] = useState(0);

//   const [volume, setVolume] = useState(1);
//   const [muted, setMuted] = useState(false);

//   const [fullscreen, setFullscreen] = useState(false);
//   const [showControls, setShowControls] = useState(true);
//   const [showSettings, setShowSettings] = useState(false);

//   const [buffered, setBuffered] = useState(0);
//   const [loading, setLoading] = useState(true);

//   const resetHideTimer = useCallback(() => {
//     if (hideTimerRef.current) {
//       clearTimeout(hideTimerRef.current);
//     }

//     setShowControls(true);

//     if (playing && !showSettings) {
//       hideTimerRef.current = setTimeout(() => {
//         setShowControls(false);
//       }, 3000);
//     }
//   }, [playing, showSettings]);

//   useEffect(() => {
//     const video = videoRef.current;

//     if (!video || !src) return;

//     setLevels([]);
//     setSelectedLevel(-1);
//     setLoading(true);
//     setCurrentTime(0);
//     setDuration(0);
//     setBuffered(0);

//     if (hlsRef.current) {
//       hlsRef.current.destroy();
//       hlsRef.current = null;
//     }

//     video.pause();
//     video.removeAttribute("src");
//     video.load();

//     const cleanSrc = src.split("?")[0].toLowerCase();
//     const isMp4 = cleanSrc.endsWith(".mp4");

//     // =========================
//     // MP4
//     // =========================
//     if (isMp4) {
//       video.src = src;
//       video.load();

//       video.play().catch(() => {
//         // autoplay browser block хийвэл user Play дарна
//       });

//       return;
//     }

//     // =========================
//     // HLS.JS
//     // =========================
//     if (Hls.isSupported()) {
//       // const hls = new Hls({
//       //   enableWorker: true,

//       //   lowLatencyMode: false,

//       //   startLevel: -1,

//       //   maxBufferLength: 30,
//       //   maxMaxBufferLength: 60,

//       //   backBufferLength: 30,

//       //   capLevelToPlayerSize: true,

//       //   abrEwmaDefaultEstimate: 1_000_000,
//       // });

// // const hls = new Hls({
// //   enableWorker: true,

// //   // Энгийн HLS live
// //   lowLatencyMode: false,

// //   // Auto quality
// //   startLevel: -1,

// //   // Buffer
// //   maxBufferLength: 30,
// //   maxMaxBufferLength: 60,
// //   backBufferLength: 30,

// //   // Live edge-ээс 3 segment (~6 сек) ард тоглуулна
// //   liveSyncDurationCount: 4,

// //   // Хэт хоцорвол 6 segment (~12 сек)-ээс цааш явуулахгүй
// //   liveMaxLatencyDurationCount: 8,

// //   // Stall үед buffer нөхөх боломж өгнө
// //   maxBufferHole: 0.5,
// //   nudgeOffset: 0.1,
// //   nudgeMaxRetry: 5,

// //   capLevelToPlayerSize: true,

// //   // Auto quality эхлэхдээ хэт өндөр bitrate гэж таахгүй
// //   abrEwmaDefaultEstimate: 2_500_000,

// //   // Bandwidth савлахад quality-г арай эрт буулгана
// //   abrBandWidthFactor: 0.7,
// //   abrBandWidthUpFactor: 0.6,
// // });

// const isLiveStream =
//   src.includes("live.volleylive.mn") ||
//   src.includes("/abr/");

// const hls = new Hls({
//   enableWorker: true,
//   lowLatencyMode: false,

//   startLevel: -1,

//   // Replay дээр хуучин хэвийн buffer,
//   // LIVE дээр илүү их хамгаалалтын buffer
//   maxBufferLength: isLiveStream ? 45 : 30,
//   maxMaxBufferLength: isLiveStream ? 90 : 60,
//   backBufferLength: 30,

//   ...(isLiveStream
//     ? {
//         // 2 sec segment × 6 = live edge-ээс ~12 sec ард
//         // бага latency-аас илүү тогтвортой playback-ийг сонгож байна
//         liveSyncDurationCount: 6,
//         liveMaxLatencyDurationCount: 15,

//         maxBufferHole: 0.5,
//         nudgeOffset: 0.1,
//         nudgeMaxRetry: 5,

//         // Auto эхлэхдээ 720/1080 руу хэт хурдан үсрэхгүй
//         abrEwmaDefaultEstimate: 1_500_000,
//         abrBandWidthFactor: 0.65,
//         abrBandWidthUpFactor: 0.55,
//       }
//     : {}),

//   capLevelToPlayerSize: true,
// });

//       hlsRef.current = hls;

//       hls.loadSource(src);
//       hls.attachMedia(video);

//       hls.on(Hls.Events.MANIFEST_PARSED, () => {
//         const uniqueLevels = new Map<number, QualityLevel>();

//         hls.levels.forEach((level, index) => {
//           const height = level.height || 0;

//           if (!height) return;

//           const existing = uniqueLevels.get(height);

//           if (!existing) {
//             uniqueLevels.set(height, {
//               index,
//               height,
//               label: `${height}p`,
//             });
//           }
//         });

//         const nextLevels = Array.from(uniqueLevels.values()).sort(
//           (a, b) => b.height - a.height
//         );

//         setLevels(nextLevels);
//         setSelectedLevel(-1);

//         video.play().catch(() => {
//           // autoplay browser block
//         });
//       });

//       hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
//         if (hls.autoLevelEnabled) {
//           setSelectedLevel(-1);
//         } else {
//           setSelectedLevel(data.level);
//         }
//       });

//       hls.on(Hls.Events.ERROR, (_, data) => {
//         if (!data.fatal) return;

//         switch (data.type) {
//           case Hls.ErrorTypes.NETWORK_ERROR:
//             hls.startLoad();
//             break;

//           case Hls.ErrorTypes.MEDIA_ERROR:
//             hls.recoverMediaError();
//             break;

//           default:
//             hls.destroy();
//             break;
//         }
//       });

//       if (isLiveStream) {
//   hls.on(Hls.Events.ERROR, (_, data) => {
//     // Fatal биш buffer stall гарсан үед
//     if (
//       !data.fatal &&
//       (
//         data.details === Hls.ErrorDetails.BUFFER_STALLED_ERROR ||
//         data.details === Hls.ErrorDetails.BUFFER_NUDGE_ON_STALL
//       )
//     ) {
//       const video = videoRef.current;

//       if (!video) return;

//       // Buffer байгаа бол playback-ийг сэргээх
//       if (video.buffered.length > 0) {
//         try {
//           const bufferEnd = video.buffered.end(
//             video.buffered.length - 1
//           );

//           // Одоогийн position-оос buffer хол байвал
//           // buffered хэсэг рүү бага зэрэг урагшлуулна
//           if (bufferEnd - video.currentTime > 1) {
//             video.currentTime = Math.min(
//               video.currentTime + 0.1,
//               bufferEnd - 0.1
//             );
//           }
//         } catch {
//           // ignore
//         }
//       }

//       video.play().catch(() => {});
//     }
//   });
// }

//       return () => {
//         hls.destroy();

//         if (hlsRef.current === hls) {
//           hlsRef.current = null;
//         }
//       };
//     }

//     // =========================
//     // Safari native HLS
//     // =========================
//     if (video.canPlayType("application/vnd.apple.mpegurl")) {
//       video.src = src;
//       video.load();

//       video.play().catch(() => {});
//     }

//     return () => {
//       video.pause();
//     };
//   }, [src]);

//   useEffect(() => {
//     const video = videoRef.current;

//     if (!video) return;

//     const onPlay = () => {
//       setPlaying(true);
//       setLoading(false);
//     };

//     const onPause = () => {
//       setPlaying(false);
//       setShowControls(true);
//     };

//     const onTimeUpdate = () => {
//       setCurrentTime(video.currentTime);
//     };

//     const onDurationChange = () => {
//       if (Number.isFinite(video.duration)) {
//         setDuration(video.duration);
//       }
//     };

//     const onLoadedMetadata = () => {
//       if (Number.isFinite(video.duration)) {
//         setDuration(video.duration);
//       }

//       setLoading(false);
//     };

//     const onWaiting = () => {
//       setLoading(true);
//     };

//     const onPlaying = () => {
//       setLoading(false);
//     };

//     const onProgress = () => {
//       if (!video.buffered.length || !video.duration) return;

//       try {
//         const end = video.buffered.end(video.buffered.length - 1);

//         setBuffered(
//           Math.min(100, Math.max(0, (end / video.duration) * 100))
//         );
//       } catch {
//         // ignore
//       }
//     };

//     const onVolumeChange = () => {
//       setVolume(video.volume);
//       setMuted(video.muted);
//     };

//     video.addEventListener("play", onPlay);
//     video.addEventListener("pause", onPause);
//     video.addEventListener("timeupdate", onTimeUpdate);
//     video.addEventListener("durationchange", onDurationChange);
//     video.addEventListener("loadedmetadata", onLoadedMetadata);
//     video.addEventListener("waiting", onWaiting);
//     video.addEventListener("playing", onPlaying);
//     video.addEventListener("progress", onProgress);
//     video.addEventListener("volumechange", onVolumeChange);

//     return () => {
//       video.removeEventListener("play", onPlay);
//       video.removeEventListener("pause", onPause);
//       video.removeEventListener("timeupdate", onTimeUpdate);
//       video.removeEventListener("durationchange", onDurationChange);
//       video.removeEventListener("loadedmetadata", onLoadedMetadata);
//       video.removeEventListener("waiting", onWaiting);
//       video.removeEventListener("playing", onPlaying);
//       video.removeEventListener("progress", onProgress);
//       video.removeEventListener("volumechange", onVolumeChange);
//     };
//   }, []);

//   useEffect(() => {
//     const onFullscreenChange = () => {
//       setFullscreen(document.fullscreenElement === containerRef.current);
//     };

//     document.addEventListener("fullscreenchange", onFullscreenChange);

//     return () => {
//       document.removeEventListener(
//         "fullscreenchange",
//         onFullscreenChange
//       );
//     };
//   }, []);

//   useEffect(() => {
//     resetHideTimer();

//     return () => {
//       if (hideTimerRef.current) {
//         clearTimeout(hideTimerRef.current);
//       }
//     };
//   }, [playing, showSettings, resetHideTimer]);

//   const togglePlay = () => {
//     const video = videoRef.current;

//     if (!video) return;

//     if (video.paused) {
//       video.play().catch(() => {});
//     } else {
//       video.pause();
//     }
//   };

//   const seek = (value: number) => {
//     const video = videoRef.current;

//     if (!video) return;

//     video.currentTime = value;
//     setCurrentTime(value);
//   };

//   const toggleMute = () => {
//     const video = videoRef.current;

//     if (!video) return;

//     video.muted = !video.muted;

//     if (!video.muted && video.volume === 0) {
//       video.volume = 0.7;
//     }
//   };

//   const changeVolume = (value: number) => {
//     const video = videoRef.current;

//     if (!video) return;

//     video.volume = value;
//     video.muted = value === 0;
//   };

//   const changeQuality = (levelIndex: number) => {
//     const hls = hlsRef.current;

//     if (!hls) return;

//     if (levelIndex === -1) {
//       hls.currentLevel = -1;
//       hls.nextLevel = -1;
//       setSelectedLevel(-1);
//     } else {
//       hls.currentLevel = levelIndex;
//       setSelectedLevel(levelIndex);
//     }

//     setShowSettings(false);
//   };

//   const toggleFullscreen = async () => {
//     const container = containerRef.current;

//     if (!container) return;

//     try {
//       if (!document.fullscreenElement) {
//         await container.requestFullscreen();
//       } else {
//         await document.exitFullscreen();
//       }
//     } catch {
//       // fullscreen unsupported
//     }
//   };

//   const progressPercent =
//     duration > 0 ? (currentTime / duration) * 100 : 0;

//   const selectedQuality =
//     selectedLevel === -1
//       ? "Auto"
//       : levels.find((level) => level.index === selectedLevel)?.label ||
//         "Auto";

//   return (
//     <div
//       ref={containerRef}
//       className="
//         group relative h-full w-full
//         overflow-hidden bg-black
//         select-none
//       "
//       onMouseMove={resetHideTimer}
//       onMouseLeave={() => {
//         if (playing && !showSettings) {
//           setShowControls(false);
//         }
//       }}
//       onTouchStart={resetHideTimer}
//     >
//       <video
//         ref={videoRef}
//         autoPlay
//         playsInline
//         preload="auto"
//         title={title}
//         className="
//           absolute inset-0
//           h-full w-full
//           bg-black
//           object-contain
//         "
//         onClick={togglePlay}
//         onDoubleClick={toggleFullscreen}
//       />

//       {/* Loading */}
//       {loading && (
//         <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
//           <div
//             className="
//               h-10 w-10
//               animate-spin
//               rounded-full
//               border-4 border-white/20
//               border-t-white
//             "
//           />
//         </div>
//       )}

//       {/* Center play button */}
//       {!playing && !loading && (
//         <button
//           type="button"
//           onClick={togglePlay}
//           className="
//             absolute left-1/2 top-1/2 z-20
//             flex h-16 w-16
//             -translate-x-1/2 -translate-y-1/2
//             items-center justify-center
//             rounded-full
//             bg-white/90
//             text-black
//             shadow-xl
//             transition
//             hover:scale-105
//           "
//         >
//           <Play size={30} fill="currentColor" className="ml-1" />
//         </button>
//       )}

//       {/* Bottom gradient */}
//       <div
//         className={`
//           pointer-events-none
//           absolute inset-x-0 bottom-0 z-20
//           h-40
//           bg-gradient-to-t
//           from-black/90 via-black/50 to-transparent
//           transition-opacity duration-300
//           ${
//             showControls
//               ? "opacity-100"
//               : "opacity-0"
//           }
//         `}
//       />

//       {/* Controls */}
//       <div
//         className={`
//           absolute inset-x-0 bottom-0 z-30
//           px-3 pb-3
//           sm:px-5 sm:pb-4
//           transition-all duration-300
//           ${
//             showControls
//               ? "translate-y-0 opacity-100"
//               : "pointer-events-none translate-y-3 opacity-0"
//           }
//         `}
//       >
//         {/* Progress */}
//         <div className="relative mb-3 h-4 w-full">
//           {/* buffered */}
//           <div
//             className="
//               absolute left-0 top-1/2
//               h-1
//               -translate-y-1/2
//               rounded-full
//               bg-white/30
//             "
//             style={{ width: `${buffered}%` }}
//           />

//           {/* played */}
//           <div
//             className="
//               absolute left-0 top-1/2
//               h-1
//               -translate-y-1/2
//               rounded-full
//               bg-white
//               pointer-events-none
//             "
//             style={{ width: `${progressPercent}%` }}
//           />

//           <input
//             type="range"
//             min={0}
//             max={duration || 0}
//             step={0.1}
//             value={Math.min(currentTime, duration || 0)}
//             onChange={(e) => seek(Number(e.target.value))}
//             className="
//               absolute inset-0
//               h-full w-full
//               cursor-pointer
//               opacity-0
//             "
//           />

//           <div
//             className="
//               pointer-events-none
//               absolute top-1/2
//               h-3 w-3
//               -translate-x-1/2 -translate-y-1/2
//               rounded-full
//               bg-white
//               shadow
//             "
//             style={{
//               left: `${progressPercent}%`,
//             }}
//           />
//         </div>

//         <div className="flex items-center gap-3 text-white">
//           {/* Play */}
//           <button
//             type="button"
//             onClick={togglePlay}
//             className="transition hover:scale-110"
//           >
//             {playing ? (
//               <Pause size={23} fill="currentColor" />
//             ) : (
//               <Play size={23} fill="currentColor" />
//             )}
//           </button>

//           {/* Volume */}
//           <div className="group/volume flex items-center gap-2">
//             <button
//               type="button"
//               onClick={toggleMute}
//               className="transition hover:scale-110"
//             >
//               {muted || volume === 0 ? (
//                 <VolumeX size={22} />
//               ) : volume < 0.5 ? (
//                 <Volume1 size={22} />
//               ) : (
//                 <Volume2 size={22} />
//               )}
//             </button>

//             <input
//               type="range"
//               min={0}
//               max={1}
//               step={0.01}
//               value={muted ? 0 : volume}
//               onChange={(e) =>
//                 changeVolume(Number(e.target.value))
//               }
//               className="
//                 hidden w-20 cursor-pointer
//                 sm:block
//               "
//             />
//           </div>

//           {/* Time */}
//           <div className="text-xs font-medium sm:text-sm">
//             {formatTime(currentTime)}
//             <span className="text-white/50">
//               {" "}
//               / {formatTime(duration)}
//             </span>
//           </div>

//           <div className="flex-1" />

//           {/* Quality */}
//           {levels.length > 0 && (
//             <div className="relative">
//               <button
//                 type="button"
//                 onClick={() => {
//                   setShowSettings((prev) => !prev);
//                   setShowControls(true);
//                 }}
//                 className="
//                   flex items-center gap-1.5
//                   rounded-lg
//                   px-2 py-1.5
//                   text-xs font-bold
//                   transition
//                   hover:bg-white/10
//                 "
//               >
//                 <Settings size={19} />

//                 <span className="hidden sm:inline">
//                   {selectedQuality}
//                 </span>
//               </button>

//               {showSettings && (
//                 <div
//                   className="
//                     absolute bottom-11 right-0
//                     min-w-[140px]
//                     overflow-hidden
//                     rounded-xl
//                     border border-white/10
//                     bg-black/95
//                     py-1
//                     shadow-2xl
//                     backdrop-blur-xl
//                   "
//                 >
//                   <button
//                     type="button"
//                     onClick={() => changeQuality(-1)}
//                     className={`
//                       flex w-full items-center
//                       justify-between
//                       px-4 py-2.5
//                       text-left text-sm
//                       hover:bg-white/10
//                       ${
//                         selectedLevel === -1
//                           ? "font-bold text-white"
//                           : "text-white/70"
//                       }
//                     `}
//                   >
//                     Auto

//                     {selectedLevel === -1 && (
//                       <span>✓</span>
//                     )}
//                   </button>

//                   {levels.map((level) => (
//                     <button
//                       key={level.index}
//                       type="button"
//                       onClick={() =>
//                         changeQuality(level.index)
//                       }
//                       className={`
//                         flex w-full items-center
//                         justify-between
//                         px-4 py-2.5
//                         text-left text-sm
//                         hover:bg-white/10
//                         ${
//                           selectedLevel === level.index
//                             ? "font-bold text-white"
//                             : "text-white/70"
//                         }
//                       `}
//                     >
//                       {level.label}

//                       {selectedLevel === level.index && (
//                         <span>✓</span>
//                       )}
//                     </button>
//                   ))}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Fullscreen */}
//           <button
//             type="button"
//             onClick={toggleFullscreen}
//             className="
//               rounded-lg p-1.5
//               transition
//               hover:bg-white/10
//             "
//           >
//             {fullscreen ? (
//               <Minimize size={21} />
//             ) : (
//               <Maximize size={21} />
//             )}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";

import Hls from "hls.js";
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  Settings,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type QualityLevel = {
  index: number;
  label: string;
  height: number;
};

type Props = {
  src: string;
  title?: string;
};

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";

  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(
      secs,
    ).padStart(2, "0")}`;
  }

  return `${minutes}:${String(secs).padStart(2, "0")}`;
}

export default function HlsPlayer({ src, title }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [levels, setLevels] = useState<QualityLevel[]>([]);
  const [selectedLevel, setSelectedLevel] = useState(-1);

  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);

  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  const [buffered, setBuffered] = useState(0);
  const [loading, setLoading] = useState(true);

  const isLiveStream =
    src.includes("live.volleylive.mn") ||
    src.includes("/abr/") ||
    src.includes("/multi/");

  const resetHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
    }

    setShowControls(true);

    if (playing && !showSettings) {
      hideTimerRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  }, [playing, showSettings]);

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !src) return;

    setLevels([]);
    setSelectedLevel(-1);
    setLoading(true);
    setCurrentTime(0);
    setDuration(0);
    setBuffered(0);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    video.pause();
    video.removeAttribute("src");
    video.load();

    const cleanSrc = src.split("?")[0].toLowerCase();
    const isMp4 = cleanSrc.endsWith(".mp4");

    // =====================================================
    // MP4
    // =====================================================
    if (isMp4) {
      video.src = src;
      video.load();

      video.play().catch(() => {
        // autoplay browser block хийвэл user Play дарна
      });

      return;
    }

    // =====================================================
    // HLS.JS
    // =====================================================
    if (Hls.isSupported()) {
      /*
       * LIVE болон REPLAY-г тусад нь тохируулна.
       *
       * LIVE:
       * https://live.volleylive.mn/...
       * эсвэл /abr/ master playlist
       *
       * REPLAY:
       * video.volleylive.mn болон бусад HLS
       */

      const hls = new Hls({
        enableWorker: true,

        // Энгийн HLS ашиглаж байгаа
        lowLatencyMode: false,

        // Auto quality
        startLevel: -1,

        // =================================================
        // BUFFER
        // =================================================

        // LIVE дээр илүү их safety buffer өгнө.
        // REPLAY дээр хуучин хэмжээг хэвээр үлдээнэ.
        maxBufferLength: isLiveStream ? 90 : 30,
        maxMaxBufferLength: isLiveStream ? 180 : 60,
        backBufferLength: isLiveStream ? 120 : 30,

        ...(isLiveStream
          ? {
              liveSyncDuration: 30,
              liveMaxLatencyDuration: 90,

              maxBufferHole: 1,
              nudgeOffset: 0.1,
              nudgeMaxRetry: 10,

              abrEwmaDefaultEstimate: 1_500_000,
              abrBandWidthFactor: 0.65,
              abrBandWidthUpFactor: 0.55,
            }
          : {}),
      });

      hlsRef.current = hls;

      hls.loadSource(src);
      hls.attachMedia(video);

      // =====================================================
      // MANIFEST READY
      // =====================================================
hls.on(Hls.Events.MANIFEST_PARSED, () => {
  const uniqueLevels = new Map<number, QualityLevel>();

  hls.levels.forEach((level, index) => {
    const height = level.height || 0;

    if (!height) return;

    const existing = uniqueLevels.get(height);

    if (!existing) {
      uniqueLevels.set(height, {
        index,
        height,
        label: `${height}p`,
      });
    }
  });

  const nextLevels = Array.from(uniqueLevels.values()).sort(
    (a, b) => b.height - a.height,
  );

  setLevels(nextLevels);
  setSelectedLevel(-1);

  // REPLAY бол шууд тоглоно
  // LIVE бол доорх startup buffer 12 секунд хүлээнэ
  if (!isLiveStream) {
    video.play().catch(() => {});
  }
});

let liveStarted = false;

hls.on(Hls.Events.BUFFER_APPENDED, () => {
  if (!isLiveStream || liveStarted) return;
  if (!video.buffered.length) return;

  const bufferEnd = video.buffered.end(video.buffered.length - 1);
  const bufferAhead = bufferEnd - video.currentTime;

  console.log("STARTUP BUFFER:", bufferAhead.toFixed(1));

  // 12 секундийн нөөцтэй болсны дараа LIVE тоглоно
  if (bufferAhead >= 12) {
    liveStarted = true;
    video.play().catch(() => {});
  }
});

      // =====================================================
      // QUALITY SWITCH
      // =====================================================
      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        if (hls.autoLevelEnabled) {
          setSelectedLevel(-1);
        } else {
          setSelectedLevel(data.level);
        }
      });

      // =====================================================
      // HLS ERROR HANDLING
      // =====================================================
      hls.on(Hls.Events.ERROR, (_, data) => {
        console.log("HLS ERROR:", {
          type: data.type,
          details: data.details,
          fatal: data.fatal,
          error: data.error,
          buffer:
            video.buffered.length > 0
              ? {
                  start: video.buffered.start(0),
                  end: video.buffered.end(video.buffered.length - 1),
                  current: video.currentTime,
                  ahead:
                    video.buffered.end(video.buffered.length - 1) -
                    video.currentTime,
                }
              : null,
        });

        // -----------------------------------------------
        // LIVE BUFFER STALL
        // -----------------------------------------------
        if (
          isLiveStream &&
          !data.fatal &&
          (data.details === Hls.ErrorDetails.BUFFER_STALLED_ERROR ||
            data.details === Hls.ErrorDetails.BUFFER_NUDGE_ON_STALL)
        ) {
          /*
           * currentTime-ийг гараар seek хийхгүй.
           *
           * HLS.js-ийн nudge/recovery системд
           * өөрт нь stall-аа засах боломж өгнө.
           */
          video.play().catch(() => {});

          return;
        }

        // Fatal биш бусад error-ийг HLS.js өөрөө зохицуулна.
        if (!data.fatal) return;

        // -----------------------------------------------
        // FATAL NETWORK ERROR
        // -----------------------------------------------
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
          hls.startLoad();
          return;
        }

        // -----------------------------------------------
        // FATAL MEDIA ERROR
        // -----------------------------------------------
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
          hls.recoverMediaError();
          return;
        }

        // -----------------------------------------------
        // RECOVER хийх боломжгүй fatal error
        // -----------------------------------------------
        hls.destroy();

        if (hlsRef.current === hls) {
          hlsRef.current = null;
        }
      });

      const debugTimer = window.setInterval(() => {
        const v = videoRef.current;
        if (!v) return;

        const bufferEnd =
          v.buffered.length > 0 ? v.buffered.end(v.buffered.length - 1) : 0;

        console.log("LIVE DEBUG:", {
          currentTime: v.currentTime.toFixed(1),

          bufferAhead: Math.max(0, bufferEnd - v.currentTime).toFixed(1),

          readyState: v.readyState,
          paused: v.paused,
          networkState: v.networkState,

          level: hls.currentLevel,
          nextLevel: hls.nextLevel,

          bandwidthMbps: hls.bandwidthEstimate
            ? (hls.bandwidthEstimate / 1_000_000).toFixed(2)
            : null,
        });
      }, 2000);

      // =====================================================
      // CLEANUP
      // =====================================================
      return () => {
        window.clearInterval(debugTimer);

        hls.destroy();

        if (hlsRef.current === hls) {
          hlsRef.current = null;
        }
      };
    }

    // =====================================================
    // SAFARI / iOS NATIVE HLS
    // =====================================================
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      video.load();

      video.play().catch(() => {});
    }

    return () => {
      video.pause();
    };
  }, [src]);

  // =========================================================
  // VIDEO EVENTS
  // =========================================================
  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    const onPlay = () => {
      setPlaying(true);
      setLoading(false);
    };

    const onPause = () => {
      setPlaying(false);
      setShowControls(true);
    };

    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
    };

    const onDurationChange = () => {
      if (Number.isFinite(video.duration)) {
        setDuration(video.duration);
      }
    };

    const onLoadedMetadata = () => {
      if (Number.isFinite(video.duration)) {
        setDuration(video.duration);
      }

      setLoading(false);
    };

    const onWaiting = () => {
      setLoading(true);
    };

    const onPlaying = () => {
      setLoading(false);
    };

    const onProgress = () => {
      if (!video.buffered.length || !video.duration) return;

      try {
        const end = video.buffered.end(video.buffered.length - 1);

        setBuffered(Math.min(100, Math.max(0, (end / video.duration) * 100)));
      } catch {
        // ignore
      }
    };

    const onVolumeChange = () => {
      setVolume(video.volume);
      setMuted(video.muted);
    };

    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("durationchange", onDurationChange);
    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("progress", onProgress);
    video.addEventListener("volumechange", onVolumeChange);

    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("durationchange", onDurationChange);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("progress", onProgress);
      video.removeEventListener("volumechange", onVolumeChange);
    };
  }, []);

  // =========================================================
  // FULLSCREEN
  // =========================================================
  useEffect(() => {
    const onFullscreenChange = () => {
      setFullscreen(document.fullscreenElement === containerRef.current);
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, []);

  // =========================================================
  // AUTO HIDE CONTROLS
  // =========================================================
  useEffect(() => {
    resetHideTimer();

    return () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
    };
  }, [playing, showSettings, resetHideTimer]);

  // =========================================================
  // PLAY / PAUSE
  // =========================================================
  const togglePlay = () => {
    const video = videoRef.current;

    if (!video) return;

    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  // =========================================================
  // SEEK
  // =========================================================
  const seek = (value: number) => {
    const video = videoRef.current;

    if (!video) return;

    video.currentTime = value;
    setCurrentTime(value);
  };

  // =========================================================
  // MUTE
  // =========================================================
  const toggleMute = () => {
    const video = videoRef.current;

    if (!video) return;

    video.muted = !video.muted;

    if (!video.muted && video.volume === 0) {
      video.volume = 0.7;
    }
  };

  // =========================================================
  // VOLUME
  // =========================================================
  const changeVolume = (value: number) => {
    const video = videoRef.current;

    if (!video) return;

    video.volume = value;
    video.muted = value === 0;
  };

  // =========================================================
  // QUALITY
  // =========================================================
  const changeQuality = (levelIndex: number) => {
    const hls = hlsRef.current;

    if (!hls) return;

    if (levelIndex === -1) {
      // Auto ABR
      hls.currentLevel = -1;
      hls.nextLevel = -1;

      setSelectedLevel(-1);
    } else {
      // Manual quality
      hls.currentLevel = levelIndex;

      setSelectedLevel(levelIndex);
    }

    setShowSettings(false);
  };

  // =========================================================
  // FULLSCREEN TOGGLE
  // =========================================================
  const toggleFullscreen = async () => {
    const container = containerRef.current;
    const video = videoRef.current;

    if (!container || !video) return;

    try {
      // iPhone / iOS Safari native video fullscreen
      const iosVideo = video as HTMLVideoElement & {
        webkitEnterFullscreen?: () => void;
        webkitExitFullscreen?: () => void;
        webkitDisplayingFullscreen?: boolean;
      };

      if (
        typeof iosVideo.webkitEnterFullscreen === "function" &&
        !document.fullscreenEnabled
      ) {
        if (iosVideo.webkitDisplayingFullscreen) {
          iosVideo.webkitExitFullscreen?.();
        } else {
          iosVideo.webkitEnterFullscreen();
        }

        return;
      }

      // Android Chrome / Desktop
      if (!document.fullscreenElement) {
        if (container.requestFullscreen) {
          await container.requestFullscreen();
        }
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const selectedQuality =
    selectedLevel === -1
      ? "Auto"
      : levels.find((level) => level.index === selectedLevel)?.label || "Auto";

  return (
    <div
      ref={containerRef}
      className="
        group relative h-full w-full
        overflow-hidden bg-black
        select-none
      "
      onMouseMove={resetHideTimer}
      onMouseLeave={() => {
        if (playing && !showSettings) {
          setShowControls(false);
        }
      }}
      onTouchStart={resetHideTimer}
    >
      <video
        ref={videoRef}
         autoPlay={!isLiveStream}
        playsInline
        preload="auto"
        title={title}
        className="
          absolute inset-0
          h-full w-full
          bg-black
          object-contain
        "
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
      />

      {/* Loading */}
      {loading && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div
            className="
              h-10 w-10
              animate-spin
              rounded-full
              border-4 border-white/20
              border-t-white
            "
          />
        </div>
      )}

      {/* Center play button */}
      {!playing && !loading && (
        <button
          type="button"
          onClick={togglePlay}
          className="
            absolute left-1/2 top-1/2 z-20
            flex h-16 w-16
            -translate-x-1/2 -translate-y-1/2
            items-center justify-center
            rounded-full
            bg-white/90
            text-black
            shadow-xl
            transition
            hover:scale-105
          "
        >
          <Play size={30} fill="currentColor" className="ml-1" />
        </button>
      )}

      {/* Bottom gradient */}
      <div
        className={`
          pointer-events-none
          absolute inset-x-0 bottom-0 z-20
          h-40
          bg-gradient-to-t
          from-black/90 via-black/50 to-transparent
          transition-opacity duration-300
          ${showControls ? "opacity-100" : "opacity-0"}
        `}
      />

      {/* Controls */}
      <div
        className={`
          absolute inset-x-0 bottom-0 z-30
          px-3 pb-3
          sm:px-5 sm:pb-4
          transition-all duration-300
          ${
            showControls
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-3 opacity-0"
          }
        `}
      >
        {/* Progress */}
        {!isLiveStream && (
          <div className="relative mb-3 h-4 w-full">
            {/* buffered */}
            <div
              className="
              absolute left-0 top-1/2
              h-1
              -translate-y-1/2
              rounded-full
              bg-white/30
            "
              style={{
                width: `${buffered}%`,
              }}
            />

            {/* played */}
            <div
              className="
              absolute left-0 top-1/2
              h-1
              -translate-y-1/2
              rounded-full
              bg-white
              pointer-events-none
            "
              style={{
                width: `${progressPercent}%`,
              }}
            />

            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(currentTime, duration || 0)}
              onChange={(e) => seek(Number(e.target.value))}
              className="
              absolute inset-0
              h-full w-full
              cursor-pointer
              opacity-0
            "
            />

            <div
              className="
              pointer-events-none
              absolute top-1/2
              h-3 w-3
              -translate-x-1/2 -translate-y-1/2
              rounded-full
              bg-white
              shadow
            "
              style={{
                left: `${progressPercent}%`,
              }}
            />
          </div>
        )}

        <div className="flex items-center gap-3 text-white">
          {/* Play */}
          <button
            type="button"
            onClick={togglePlay}
            className="transition hover:scale-110"
          >
            {playing ? (
              <Pause size={23} fill="currentColor" />
            ) : (
              <Play size={23} fill="currentColor" />
            )}
          </button>

          {/* Volume */}
          <div className="group/volume flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              className="transition hover:scale-110"
            >
              {muted || volume === 0 ? (
                <VolumeX size={22} />
              ) : volume < 0.5 ? (
                <Volume1 size={22} />
              ) : (
                <Volume2 size={22} />
              )}
            </button>

            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : volume}
              onChange={(e) => changeVolume(Number(e.target.value))}
              className="
                hidden w-20 cursor-pointer
                sm:block
              "
            />
          </div>

          {/* Time */}
          <div className="text-xs font-medium sm:text-sm">
            {isLiveStream ? (
              <span className="flex items-center gap-1.5 font-bold">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                LIVE
              </span>
            ) : (
              <>
                {formatTime(currentTime)}
                <span className="text-white/50"> / {formatTime(duration)}</span>
              </>
            )}
          </div>

          <div className="flex-1" />

          {/* Quality */}
          {levels.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowSettings((prev) => !prev);

                  setShowControls(true);
                }}
                className="
                  flex items-center gap-1.5
                  rounded-lg
                  px-2 py-1.5
                  text-xs font-bold
                  transition
                  hover:bg-white/10
                "
              >
                <Settings size={19} />

                <span className="hidden sm:inline">{selectedQuality}</span>
              </button>

              {showSettings && (
                <div
                  className="
                    absolute bottom-11 right-0
                    min-w-[140px]
                    overflow-hidden
                    rounded-xl
                    border border-white/10
                    bg-black/95
                    py-1
                    shadow-2xl
                    backdrop-blur-xl
                  "
                >
                  {/* AUTO */}
                  <button
                    type="button"
                    onClick={() => changeQuality(-1)}
                    className={`
                      flex w-full items-center
                      justify-between
                      px-4 py-2.5
                      text-left text-sm
                      hover:bg-white/10
                      ${
                        selectedLevel === -1
                          ? "font-bold text-white"
                          : "text-white/70"
                      }
                    `}
                  >
                    Auto
                    {selectedLevel === -1 && <span>✓</span>}
                  </button>

                  {/* MANUAL LEVELS */}
                  {levels.map((level) => (
                    <button
                      key={level.index}
                      type="button"
                      onClick={() => changeQuality(level.index)}
                      className={`
                        flex w-full items-center
                        justify-between
                        px-4 py-2.5
                        text-left text-sm
                        hover:bg-white/10
                        ${
                          selectedLevel === level.index
                            ? "font-bold text-white"
                            : "text-white/70"
                        }
                      `}
                    >
                      {level.label}

                      {selectedLevel === level.index && <span>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Fullscreen */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="
              rounded-lg p-1.5
              transition
              hover:bg-white/10
            "
          >
            {fullscreen ? <Minimize size={21} /> : <Maximize size={21} />}
          </button>
        </div>
      </div>
    </div>
  );
}
