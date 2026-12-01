// "use client";

// import Hls from "hls.js";
// import {
//   Maximize,
//   Minimize,
//   Pause,
//   Play,
//   RotateCcw,
//   Settings,
//   Volume1,
//   Volume2,
//   VolumeX,
// } from "lucide-react";
// import { useCallback, useEffect, useRef, useState } from "react";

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
//       secs,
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
//   const [atLiveEdge, setAtLiveEdge] = useState(true);

//   const [fullscreen, setFullscreen] = useState(false);
//   const [showControls, setShowControls] = useState(true);
//   const [showSettings, setShowSettings] = useState(false);

//   const [activeLevel, setActiveLevel] = useState(-1);

//   const [buffered, setBuffered] = useState(0);
//   const [loading, setLoading] = useState(true);

//   const isLiveStream =
//     src.includes("live.volleylive.mn") ||
//     src.includes("/abr/") ||
//     src.includes("/multi/");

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

//     // =====================================================
//     // MP4
//     // =====================================================
//     if (isMp4) {
//       video.src = src;
//       video.load();

//       video.play().catch(() => {
//         // autoplay browser block хийвэл user Play дарна
//       });

//       return;
//     }

//     // =====================================================
//     // HLS.JS
//     // =====================================================
//     if (Hls.isSupported()) {
//       const hls = new Hls({
//         enableWorker: true,

//         // Энгийн HLS ашиглаж байгаа
//         lowLatencyMode: false,

//         // Auto quality
//         startLevel: -1,

//         // =================================================
//         // BUFFER
//         // =================================================

//         // LIVE дээр илүү их safety buffer өгнө.
//         // REPLAY дээр хуучин хэмжээг хэвээр үлдээнэ.
//         maxBufferLength: isLiveStream ? 90 : 30,
//         maxMaxBufferLength: isLiveStream ? 180 : 60,
//         backBufferLength: isLiveStream ? 120 : 30,

//         ...(isLiveStream
//           ? {
//               liveSyncDuration: 30,
//               liveMaxLatencyDuration: 90,

//               maxBufferHole: 1,
//               nudgeOffset: 0.1,
//               nudgeMaxRetry: 10,

//               abrEwmaDefaultEstimate: 1_500_000,
//               abrBandWidthFactor: 0.65,
//               abrBandWidthUpFactor: 0.55,
//             }
//           : {}),
//       });

//       hlsRef.current = hls;

//       hls.loadSource(src);
//       hls.attachMedia(video);

//       // =====================================================
//       // MANIFEST READY
//       // =====================================================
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
//           (a, b) => b.height - a.height,
//         );

//         setLevels(nextLevels);
//         if (isLiveStream) {
//           const lowestLevel = hls.levels.reduce(
//             (lowestIndex, level, index, allLevels) => {
//               if (lowestIndex === -1) return index;

//               const currentHeight = level.height || Number.MAX_SAFE_INTEGER;
//               const lowestHeight =
//                 allLevels[lowestIndex]?.height || Number.MAX_SAFE_INTEGER;

//               return currentHeight < lowestHeight ? index : lowestIndex;
//             },
//             -1,
//           );

//           if (lowestLevel !== -1) {
//             // Эхний segment-үүдийг 240p дээр тогтвортой эхлүүлнэ
//             hls.currentLevel = lowestLevel;
//             hls.nextLevel = lowestLevel;

//             setActiveLevel(lowestLevel);
//           }

//           // UI логикоор Auto хэвээр
//           setSelectedLevel(-1);

//           video.play().catch(() => {});

//           // 8 секундийн дараа ABR-д удирдлагыг өгнө.
//           // currentLevel-ийг -1 болгохгүй.
//           // Ингэснээр одоо тоглож байгаа 240p-г шууд таслахгүй.
//           window.setTimeout(() => {
//             if (hlsRef.current !== hls) return;

//             // Дараагийн segment-ээс ABR өөрөө тохирох quality сонгоно
//             hls.nextLevel = -1;
//             hls.loadLevel = -1;

//             setSelectedLevel(-1);
//           }, 8000);
//         } else {
//           setSelectedLevel(-1);

//           video.play().catch(() => {});
//         }
//       });

//       // =====================================================
//       // QUALITY SWITCH
//       // =====================================================
//       hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
//         setActiveLevel(data.level);
//       });

//       // =====================================================
//       // HLS ERROR HANDLING
//       // =====================================================
//       hls.on(Hls.Events.ERROR, (_, data) => {
//         console.log("HLS ERROR:", {
//           type: data.type,
//           details: data.details,
//           fatal: data.fatal,
//           error: data.error,
//           buffer:
//             video.buffered.length > 0
//               ? {
//                   start: video.buffered.start(0),
//                   end: video.buffered.end(video.buffered.length - 1),
//                   current: video.currentTime,
//                   ahead:
//                     video.buffered.end(video.buffered.length - 1) -
//                     video.currentTime,
//                 }
//               : null,
//         });

//         // -----------------------------------------------
//         // LIVE BUFFER STALL
//         // -----------------------------------------------
//         if (
//           isLiveStream &&
//           !data.fatal &&
//           (data.details === Hls.ErrorDetails.BUFFER_STALLED_ERROR ||
//             data.details === Hls.ErrorDetails.BUFFER_NUDGE_ON_STALL)
//         ) {
//           /*
//            * currentTime-ийг гараар seek хийхгүй.
//            *
//            * HLS.js-ийн nudge/recovery системд
//            * өөрт нь stall-аа засах боломж өгнө.
//            */
//           video.play().catch(() => {});

//           return;
//         }

//         // Fatal биш бусад error-ийг HLS.js өөрөө зохицуулна.
//         if (!data.fatal) return;

//         // -----------------------------------------------
//         // FATAL NETWORK ERROR
//         // -----------------------------------------------
//         if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
//           hls.startLoad();
//           return;
//         }

//         // -----------------------------------------------
//         // FATAL MEDIA ERROR
//         // -----------------------------------------------
//         if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
//           hls.recoverMediaError();
//           return;
//         }

//         // -----------------------------------------------
//         // RECOVER хийх боломжгүй fatal error
//         // -----------------------------------------------
//         hls.destroy();

//         if (hlsRef.current === hls) {
//           hlsRef.current = null;
//         }
//       });

//       const debugTimer = window.setInterval(() => {
//         const v = videoRef.current;
//         if (!v) return;

//         const bufferEnd =
//           v.buffered.length > 0 ? v.buffered.end(v.buffered.length - 1) : 0;

//         console.log("LIVE DEBUG:", {
//           currentTime: v.currentTime.toFixed(1),

//           bufferAhead: Math.max(0, bufferEnd - v.currentTime).toFixed(1),

//           readyState: v.readyState,
//           paused: v.paused,
//           networkState: v.networkState,

//           level: hls.currentLevel,
//           nextLevel: hls.nextLevel,

//           bandwidthMbps: hls.bandwidthEstimate
//             ? (hls.bandwidthEstimate / 1_000_000).toFixed(2)
//             : null,
//         });
//       }, 2000);

//       // =====================================================
//       // CLEANUP
//       // =====================================================
//       return () => {
//         window.clearInterval(debugTimer);

//         hls.destroy();

//         if (hlsRef.current === hls) {
//           hlsRef.current = null;
//         }
//       };
//     }

//     // =====================================================
//     // SAFARI / iOS NATIVE HLS
//     // =====================================================
//     if (video.canPlayType("application/vnd.apple.mpegurl")) {
//       video.src = src;
//       video.load();

//       video.play().catch(() => {});
//     }

//     return () => {
//       video.pause();
//     };
//   }, [src]);

//   // =========================================================
//   // VIDEO EVENTS
//   // =========================================================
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

//       if (isLiveStream && video.seekable.length > 0) {
//         try {
//           const liveEdge = video.seekable.end(video.seekable.length - 1);

//           const behindLive = liveEdge - video.currentTime;

//           // Live edge-ээс 5 секундээс бага хоцорч байвал REAL-TIME гэж үзнэ
//           setAtLiveEdge(behindLive <= 5);
//         } catch {
//           // ignore
//         }
//       }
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

//         setBuffered(Math.min(100, Math.max(0, (end / video.duration) * 100)));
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

//   // =========================================================
//   // FULLSCREEN
//   // =========================================================
//   useEffect(() => {
//     const onFullscreenChange = () => {
//       setFullscreen(document.fullscreenElement === containerRef.current);
//     };

//     document.addEventListener("fullscreenchange", onFullscreenChange);

//     return () => {
//       document.removeEventListener("fullscreenchange", onFullscreenChange);
//     };
//   }, []);

//   // =========================================================
//   // AUTO HIDE CONTROLS
//   // =========================================================
//   useEffect(() => {
//     resetHideTimer();

//     return () => {
//       if (hideTimerRef.current) {
//         clearTimeout(hideTimerRef.current);
//       }
//     };
//   }, [playing, showSettings, resetHideTimer]);

//   // =========================================================
//   // PLAY / PAUSE
//   // =========================================================
//   const togglePlay = () => {
//     const video = videoRef.current;

//     if (!video) return;

//     if (video.paused) {
//       video.play().catch(() => {});
//     } else {
//       video.pause();
//     }
//   };

//   // =========================================================
//   // SEEK
//   // =========================================================
//   const seek = (value: number) => {
//     const video = videoRef.current;

//     if (!video) return;

//     video.currentTime = value;
//     setCurrentTime(value);
//   };

//   const seekBack15 = () => {
//     const video = videoRef.current;

//     if (!video) return;

//     try {
//       if (isLiveStream && video.seekable.length > 0) {
//         const start = video.seekable.start(0);

//         video.currentTime = Math.max(start, video.currentTime - 15);
//       } else {
//         video.currentTime = Math.max(0, video.currentTime - 15);
//       }

//       video.play().catch(() => {});
//       resetHideTimer();
//     } catch {
//       // seek range хараахан бэлэн биш бол ignore
//     }
//   };

//   const goToLive = () => {
//     const video = videoRef.current;

//     if (!video || !isLiveStream) return;

//     try {
//       if (video.seekable.length > 0) {
//         const liveEdge = video.seekable.end(video.seekable.length - 1);

//         // Яг хамгийн захад биш, багахан safety margin-тай очно
//         video.currentTime = Math.max(video.seekable.start(0), liveEdge - 1);

//         video.play().catch(() => {});
//         resetHideTimer();
//       }
//     } catch {
//       // seekable хараахан бэлэн биш бол ignore
//     }
//   };

//   // =========================================================
//   // MUTE
//   // =========================================================
//   const toggleMute = () => {
//     const video = videoRef.current;

//     if (!video) return;

//     video.muted = !video.muted;

//     if (!video.muted && video.volume === 0) {
//       video.volume = 0.7;
//     }
//   };

//   // =========================================================
//   // VOLUME
//   // =========================================================
//   const changeVolume = (value: number) => {
//     const video = videoRef.current;

//     if (!video) return;

//     video.volume = value;
//     video.muted = value === 0;
//   };

//   // =========================================================
//   // QUALITY
//   // =========================================================
//   const changeQuality = (levelIndex: number) => {
//     const hls = hlsRef.current;

//     if (!hls) return;

//     if (levelIndex === -1) {
//       // AUTO:
//       // одоо тоглож байгаа segment-ийг таслахгүй.
//       // Дараагийн segment-үүдээс ABR сонгоно.
//       hls.nextLevel = -1;
//       hls.loadLevel = -1;

//       setSelectedLevel(-1);
//     } else {
//       // MANUAL
//       hls.currentLevel = levelIndex;
//       hls.nextLevel = levelIndex;

//       setSelectedLevel(levelIndex);
//     }

//     setShowSettings(false);
//   };

//   // =========================================================
//   // FULLSCREEN TOGGLE
//   // =========================================================
//   const toggleFullscreen = async () => {
//     const container = containerRef.current;
//     const video = videoRef.current;

//     if (!container || !video) return;

//     try {
//       // iPhone / iOS Safari native video fullscreen
//       const iosVideo = video as HTMLVideoElement & {
//         webkitEnterFullscreen?: () => void;
//         webkitExitFullscreen?: () => void;
//         webkitDisplayingFullscreen?: boolean;
//       };

//       if (
//         typeof iosVideo.webkitEnterFullscreen === "function" &&
//         !document.fullscreenEnabled
//       ) {
//         if (iosVideo.webkitDisplayingFullscreen) {
//           iosVideo.webkitExitFullscreen?.();
//         } else {
//           iosVideo.webkitEnterFullscreen();
//         }

//         return;
//       }

//       // Android Chrome / Desktop
//       if (!document.fullscreenElement) {
//         if (container.requestFullscreen) {
//           await container.requestFullscreen();
//         }
//       } else {
//         await document.exitFullscreen();
//       }
//     } catch (error) {
//       console.error("Fullscreen error:", error);
//     }
//   };

//   const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

//   const activeQuality =
//     levels.find((level) => level.index === activeLevel)?.label || "";

//   const selectedQuality =
//     selectedLevel === -1
//       ? activeQuality
//         ? `Auto (${activeQuality})`
//         : "Auto"
//       : levels.find((level) => level.index === selectedLevel)?.label || "Auto";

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
//           ${showControls ? "opacity-100" : "opacity-0"}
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
//         {!isLiveStream && (
//           <div className="relative mb-3 h-4 w-full">
//             {/* buffered */}
//             <div
//               className="
//               absolute left-0 top-1/2
//               h-1
//               -translate-y-1/2
//               rounded-full
//               bg-white/30
//             "
//               style={{
//                 width: `${buffered}%`,
//               }}
//             />

//             {/* played */}
//             <div
//               className="
//               absolute left-0 top-1/2
//               h-1
//               -translate-y-1/2
//               rounded-full
//               bg-white
//               pointer-events-none
//             "
//               style={{
//                 width: `${progressPercent}%`,
//               }}
//             />

//             <input
//               type="range"
//               min={0}
//               max={duration || 0}
//               step={0.1}
//               value={Math.min(currentTime, duration || 0)}
//               onChange={(e) => seek(Number(e.target.value))}
//               className="
//               absolute inset-0
//               h-full w-full
//               cursor-pointer
//               opacity-0
//             "
//             />

//             <div
//               className="
//               pointer-events-none
//               absolute top-1/2
//               h-3 w-3
//               -translate-x-1/2 -translate-y-1/2
//               rounded-full
//               bg-white
//               shadow
//             "
//               style={{
//                 left: `${progressPercent}%`,
//               }}
//             />
//           </div>
//         )}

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

//           {/* 15 sec back */}
//           <button
//             type="button"
//             onClick={seekBack15}
//             className="
//     flex items-center gap-1
//     rounded-lg px-1.5 py-1
//     text-xs font-bold
//     transition
//     hover:bg-white/10
//   "
//             title="15 секунд ухрах"
//           >
//             <RotateCcw size={21} />
//             <span className="text-[10px]">15</span>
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
//               onChange={(e) => changeVolume(Number(e.target.value))}
//               className="
//                 hidden w-20 cursor-pointer
//                 sm:block
//               "
//             />
//           </div>

//           {/* Time */}
//           {/* Time / LIVE */}
//           <div className="text-xs font-medium sm:text-sm">
//             {isLiveStream ? (
//               <button
//                 type="button"
//                 onClick={goToLive}
//                 className="
//         flex items-center gap-1.5
//         rounded-md px-1.5 py-1
//         font-bold
//         transition
//         hover:bg-white/10
//       "
//                 title="Шууд дамжуулалт руу очих"
//               >
//                 {atLiveEdge && (
//                   <span className="h-2 w-2 rounded-full bg-red-500" />
//                 )}
//                 LIVE
//               </button>
//             ) : (
//               <>
//                 {formatTime(currentTime)}
//                 <span className="text-white/50">
//                   {" / "}
//                   {formatTime(duration)}
//                 </span>
//               </>
//             )}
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

//                 <span className="hidden sm:inline">{selectedQuality}</span>
//               </button>

//               {showSettings && (
//                 <div
//                   className="
//   absolute bottom-10 right-0
//   w-[130px]
//   max-h-[190px]
//   overflow-y-auto
//   overscroll-contain
//   rounded-xl
//   border border-white/10
//   bg-black/95
//   py-1
//   shadow-2xl
//   backdrop-blur-xl

//   sm:bottom-11
//   sm:w-auto
//   sm:min-w-[140px]
//   sm:max-h-[280px]
// "
//                 >
//                   {/* AUTO */}
//                   <button
//                     type="button"
//                     onClick={() => changeQuality(-1)}
//                     className={`
//                       flex w-full items-center
//                       justify-between
//            px-3 py-2
// text-left text-xs
// sm:px-4 sm:py-2.5 sm:text-sm
//                       hover:bg-white/10
//                       ${
//                         selectedLevel === -1
//                           ? "font-bold text-white"
//                           : "text-white/70"
//                       }
//                     `}
//                   >
//                     <span>
//                       Auto{activeQuality ? ` (${activeQuality})` : ""}
//                     </span>
//                     {selectedLevel === -1 && <span>✓</span>}
//                   </button>

//                   {/* MANUAL LEVELS */}
//                   {levels.map((level) => (
//                     <button
//                       key={level.index}
//                       type="button"
//                       onClick={() => changeQuality(level.index)}
//                       className={`
//       flex w-full items-center
//       justify-between
//       px-3 py-2
//       text-left text-xs
//       sm:px-4 sm:py-2.5 sm:text-sm
//       hover:bg-white/10
//       ${
//         selectedLevel === level.index ? "font-bold text-white" : "text-white/70"
//       }
//     `}
//                     >
//                       {level.label}

//                       {selectedLevel === level.index && <span>✓</span>}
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
//             {fullscreen ? <Minimize size={21} /> : <Maximize size={21} />}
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
  RotateCcw,
  RotateCw,
  Settings,
  Volume1,
  Volume2,
  VolumeX,
  PictureInPicture2,
  Check,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type QualityLevel = {
  index: number;
  label: string;
  height: number;
};

type Props = {
  src: string;
  title?: string;
  isLive?: boolean;
  viewerOverlay?: ReactNode;
};

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";

  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  return `${minutes}:${String(secs).padStart(2, "0")}`;
}

const controlButton = `
  flex h-8 w-8 shrink-0 items-center justify-center
  rounded-md text-white transition-all duration-200
  hover:bg-white/10 active:scale-90
  sm:h-10 sm:w-10
`;

export default function HlsPlayer({
  src,
  title,
  isLive,
  viewerOverlay,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [levels, setLevels] = useState<QualityLevel[]>([]);
  const [selectedLevel, setSelectedLevel] = useState(-1);
  const [activeLevel, setActiveLevel] = useState(-1);

  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [buffered, setBuffered] = useState(0);

  const [seekStart, setSeekStart] = useState(0);
  const [seekEnd, setSeekEnd] = useState(0);
  const [atLiveEdge, setAtLiveEdge] = useState(true);

  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);

  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [pipSupported, setPipSupported] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const isLiveStream =
    isLive ??
    (
      src.includes("live.volleylive.mn") ||
      src.includes("/abr/") ||
      src.includes("/multi/")
    );

  const isCloudflareStream =
    /cloudflarestream\.com|videodelivery\.net/i.test(src);

  // =====================================================
  // AUTO HIDE CONTROLS
  // =====================================================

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
    resetHideTimer();

    return () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
    };
  }, [resetHideTimer]);

  // =====================================================
  // HLS / MP4 INITIALIZATION
  // =====================================================

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !src) return;

    setLevels([]);
    setSelectedLevel(-1);
    setActiveLevel(-1);
    setLoading(true);
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setBuffered(0);
    setSeekStart(0);
    setSeekEnd(0);
    setAtLiveEdge(true);
    setShowSettings(false);
    setErrorMessage("");

    if (startupTimerRef.current) {
      clearTimeout(startupTimerRef.current);
      startupTimerRef.current = null;
    }

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    video.pause();
    video.removeAttribute("src");
    video.load();

    let disposed = false;
    let instance: Hls | null = null;
    let recoveryAttempts = 0;

    const startPlayback = () => {
      if (disposed) return;

      video.play().catch(() => {
        if (!disposed) setLoading(false);
      });
    };

    const cleanSrc = src.split("?")[0].toLowerCase();
    const isMp4 = cleanSrc.endsWith(".mp4");

    // MP4
    if (isMp4) {
      video.src = src;
      video.load();
      startPlayback();
    }

    // HLS.JS
    else if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        startLevel: -1,

        maxBufferLength: isLiveStream ? 90 : 30,
        maxMaxBufferLength: isLiveStream ? 180 : 60,
        backBufferLength: isLiveStream ? 120 : 30,

        ...(isLiveStream
          ? {
              ...(isCloudflareStream
                ? {
                    liveSyncDurationCount: 3,
                    liveMaxLatencyDurationCount: 9,
                  }
                : {
                    liveSyncDuration: 30,
                    liveMaxLatencyDuration: 90,
                  }),

              maxBufferHole: 1,
              nudgeOffset: 0.1,
              nudgeMaxRetry: 10,

              abrEwmaDefaultEstimate: 1_500_000,
              abrBandWidthFactor: 0.65,
              abrBandWidthUpFactor: 0.55,
            }
          : {}),
      });

      instance = hls;
      hlsRef.current = hls;

      // MANIFEST READY
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (disposed) return;

        const uniqueLevels = new Map<number, QualityLevel>();

        hls.levels.forEach((level, index) => {
          const height = level.height || 0;

          if (!height || uniqueLevels.has(height)) return;

          uniqueLevels.set(height, {
            index,
            height,
            label: `${height}p`,
          });
        });

        setLevels(
          Array.from(uniqueLevels.values()).sort(
            (a, b) => b.height - a.height
          )
        );

        // Өөрийн VPS дээр хуучин startup логик хэвээр.
        // Cloudflare дээр Auto quality шууд ажиллана.
        if (isLiveStream && !isCloudflareStream) {
          const lowestLevel = hls.levels.reduce(
            (lowestIndex, level, index, allLevels) => {
              if (lowestIndex === -1) return index;

              const currentHeight =
                level.height || Number.MAX_SAFE_INTEGER;

              const lowestHeight =
                allLevels[lowestIndex]?.height ||
                Number.MAX_SAFE_INTEGER;

              return currentHeight < lowestHeight
                ? index
                : lowestIndex;
            },
            -1
          );

          if (lowestLevel !== -1) {
            hls.currentLevel = lowestLevel;
            hls.nextLevel = lowestLevel;

            setActiveLevel(lowestLevel);

            startupTimerRef.current = setTimeout(() => {
              if (disposed || hlsRef.current !== hls) return;

              hls.nextLevel = -1;
              hls.loadLevel = -1;

              setSelectedLevel(-1);
              startupTimerRef.current = null;
            }, 8000);
          }
        }

        setSelectedLevel(-1);
        startPlayback();
      });

      // QUALITY SWITCH
      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        if (!disposed) {
          setActiveLevel(data.level);
        }
      });

      hls.on(Hls.Events.FRAG_BUFFERED, () => {
        recoveryAttempts = 0;
      });

      // ERROR RECOVERY
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (disposed) return;

        if (!data.fatal) return;

        console.error("HLS ERROR:", data.details);

        recoveryAttempts += 1;

        if (recoveryAttempts <= 3) {
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            hls.startLoad();
            return;
          }

          if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hls.recoverMediaError();
            return;
          }
        }

        setLoading(false);
        setErrorMessage("Видео ачаалахад алдаа гарлаа.");

        hls.destroy();

        if (hlsRef.current === hls) {
          hlsRef.current = null;
        }
      });

      hls.loadSource(src);
      hls.attachMedia(video);
    }

    // SAFARI / NATIVE HLS
    else if (
      video.canPlayType("application/vnd.apple.mpegurl")
    ) {
      video.src = src;
      video.load();
      startPlayback();
    } else {
      setLoading(false);
      setErrorMessage("Энэ төхөөрөмж видеог дэмжихгүй байна.");
    }

    return () => {
      disposed = true;

      if (startupTimerRef.current) {
        clearTimeout(startupTimerRef.current);
        startupTimerRef.current = null;
      }

      if (instance && hlsRef.current === instance) {
        instance.destroy();
        hlsRef.current = null;
      }

      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [src, isLiveStream, isCloudflareStream]);

  // =====================================================
  // VIDEO EVENTS
  // =====================================================

  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    const safariVideo = video as HTMLVideoElement & {
      webkitSupportsPresentationMode?: (mode: string) => boolean;
    };

    setPipSupported(
      Boolean(
        (
          document.pictureInPictureEnabled &&
          typeof video.requestPictureInPicture === "function"
        ) ||
        safariVideo.webkitSupportsPresentationMode?.(
          "picture-in-picture"
        )
      )
    );

    const updateSeekRange = () => {
      if (!isLiveStream || !video.seekable.length) return;

      try {
        const start = video.seekable.start(0);
        const end = video.seekable.end(
          video.seekable.length - 1
        );

        setSeekStart(start);
        setSeekEnd(end);

        const target =
          hlsRef.current?.liveSyncPosition ?? end - 3;

        setAtLiveEdge(video.currentTime >= target - 5);
      } catch {
        // Range хараахан бэлэн биш.
      }
    };

    const onPlay = () => {
      setPlaying(true);
    };

    const onPause = () => {
      setPlaying(false);
      setShowControls(true);
    };

    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      updateSeekRange();
    };

    const onDurationChange = () => {
      if (Number.isFinite(video.duration)) {
        setDuration(video.duration);
      }

      updateSeekRange();
    };

    const onLoadedMetadata = () => {
      onDurationChange();
      setLoading(false);
    };

    const onWaiting = () => {
      setLoading(true);
    };

    const onPlaying = () => {
      setPlaying(true);
      setLoading(false);
      setErrorMessage("");
    };

    const onCanPlay = () => {
      setLoading(false);
    };

    const onProgress = () => {
      updateSeekRange();

      if (
        !video.buffered.length ||
        !Number.isFinite(video.duration) ||
        video.duration <= 0
      ) return;

      try {
        const end = video.buffered.end(
          video.buffered.length - 1
        );

        setBuffered(
          Math.min(100, Math.max(0, end / video.duration * 100))
        );
      } catch {
        // Buffer not ready
      }
    };

    const onVolumeChange = () => {
      setVolume(video.volume);
      setMuted(video.muted);
    };

    const onEnded = () => {
      setPlaying(false);
      setLoading(false);
      setShowControls(true);
    };

    const onError = () => {
      if (hlsRef.current) return;

      setLoading(false);
      setErrorMessage("Видео тоглуулах боломжгүй байна.");
    };

    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("durationchange", onDurationChange);
    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("canplay", onCanPlay);
    video.addEventListener("progress", onProgress);
    video.addEventListener("volumechange", onVolumeChange);
    video.addEventListener("ended", onEnded);
    video.addEventListener("error", onError);

    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("durationchange", onDurationChange);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("canplay", onCanPlay);
      video.removeEventListener("progress", onProgress);
      video.removeEventListener("volumechange", onVolumeChange);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("error", onError);
    };
  }, [isLiveStream]);

  // =====================================================
  // FULLSCREEN
  // =====================================================

  useEffect(() => {
    const onFullscreenChange = () => {
      setFullscreen(
        document.fullscreenElement === containerRef.current
      );
    };

    document.addEventListener(
      "fullscreenchange",
      onFullscreenChange
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        onFullscreenChange
      );
    };
  }, []);

  const toggleFullscreen = async () => {
    const container = containerRef.current;
    const video = videoRef.current;

    if (!container || !video) return;

    try {
      const iosVideo = video as HTMLVideoElement & {
        webkitEnterFullscreen?: () => void;
        webkitExitFullscreen?: () => void;
        webkitDisplayingFullscreen?: boolean;
      };

      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }

      if (
        document.fullscreenEnabled &&
        container.requestFullscreen
      ) {
        await container.requestFullscreen();
        return;
      }

      if (iosVideo.webkitDisplayingFullscreen) {
        iosVideo.webkitExitFullscreen?.();
      } else {
        iosVideo.webkitEnterFullscreen?.();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  // =====================================================
  // PICTURE IN PICTURE
  // =====================================================

  const togglePiP = async () => {
    const video = videoRef.current;

    if (!video) return;

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (
        document.pictureInPictureEnabled &&
        video.requestPictureInPicture
      ) {
        await video.requestPictureInPicture();
      } else {
        const safariVideo = video as HTMLVideoElement & {
          webkitSetPresentationMode?: (mode: string) => void;
          webkitPresentationMode?: string;
        };

        safariVideo.webkitSetPresentationMode?.(
          safariVideo.webkitPresentationMode === "picture-in-picture"
            ? "inline"
            : "picture-in-picture"
        );
      }
    } catch (error) {
      console.error("PiP error:", error);
    }
  };

  // =====================================================
  // PLAY / PAUSE
  // =====================================================

  const togglePlay = () => {
    const video = videoRef.current;

    if (!video) return;

    if (video.paused) {
      video.play().catch(() => {
        setLoading(false);
      });
    } else {
      video.pause();
    }

    resetHideTimer();
  };

  // =====================================================
  // SEEK
  // =====================================================

  const seek = (value: number) => {
    const video = videoRef.current;

    if (!video || !Number.isFinite(value)) return;

    try {
      if (isLiveStream) {
        if (!video.seekable.length) return;

        const start = video.seekable.start(0);
        const end = video.seekable.end(
          video.seekable.length - 1
        );

        value = Math.max(start, Math.min(end - 0.1, value));
      } else {
        if (!Number.isFinite(video.duration)) return;

        value = Math.max(
          0,
          Math.min(video.duration, value)
        );
      }

      video.currentTime = value;
      setCurrentTime(value);
      resetHideTimer();
    } catch {
      // Seek unavailable
    }
  };

  const skipTime = (seconds: number) => {
    const video = videoRef.current;

    if (!video) return;

    seek(video.currentTime + seconds);
  };

  const goToLive = () => {
    const video = videoRef.current;

    if (
      !video ||
      !isLiveStream ||
      !video.seekable.length
    ) return;

    try {
      const end = video.seekable.end(
        video.seekable.length - 1
      );

      const target =
        hlsRef.current?.liveSyncPosition ?? end - 3;

      seek(target);

      video.play().catch(() => {});
      resetHideTimer();
    } catch {
      // Live range not ready
    }
  };

  // =====================================================
  // VOLUME
  // =====================================================

  const toggleMute = () => {
    const video = videoRef.current;

    if (!video) return;

    video.muted = !video.muted;

    if (!video.muted && video.volume === 0) {
      video.volume = 0.7;
    }
  };

  const changeVolume = (value: number) => {
    const video = videoRef.current;

    if (!video) return;

    video.volume = value;
    video.muted = value === 0;
  };

  // =====================================================
  // QUALITY
  // =====================================================

  const changeQuality = (levelIndex: number) => {
    const hls = hlsRef.current;

    if (!hls) return;

    // Хэрэглэгч quality сонгосон бол startup timer цуцална.
    if (startupTimerRef.current) {
      clearTimeout(startupTimerRef.current);
      startupTimerRef.current = null;
    }

    if (levelIndex === -1) {
      hls.nextLevel = -1;
      hls.loadLevel = -1;
    } else {
      hls.nextLevel = levelIndex;
      hls.loadLevel = levelIndex;
    }

    setSelectedLevel(levelIndex);
    setShowSettings(false);
  };

  // =====================================================
  // PROGRESS
  // =====================================================

  const rangeStart = isLiveStream ? seekStart : 0;
  const rangeEnd = isLiveStream ? seekEnd : duration;
  const rangeLength = Math.max(0, rangeEnd - rangeStart);

  const actualProgress =
    rangeLength > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (currentTime - rangeStart) / rangeLength * 100
          )
        )
      : 0;

  const progressPercent =
    isLiveStream && atLiveEdge
      ? 100
      : actualProgress;

  const activeQuality =
    levels.find((level) => level.index === activeLevel)
      ?.label || "";

  const controlsVisible =
    showControls || !playing || showSettings;

  // =====================================================
  // PLAYER UI
  // =====================================================

  return (
    <div
      ref={containerRef}
      className="
        group relative h-full w-full
        overflow-hidden bg-black select-none
      "
      onMouseMove={resetHideTimer}
      onMouseLeave={() => {
        if (playing && !showSettings) {
          setShowControls(false);
        }
      }}
      onTouchStart={resetHideTimer}
      onFocusCapture={resetHideTimer}
    >
      {/* VIDEO */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        preload="auto"
        title={title}
        className="
          absolute inset-0 h-full w-full
          bg-black object-contain
        "
        onClick={() => {
          if (showSettings) {
            setShowSettings(false);
          } else if (!controlsVisible) {
            resetHideTimer();
          } else {
            togglePlay();
          }
        }}
      />

      {/* LOADING */}
      {loading && !errorMessage && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-white/20 border-t-white sm:h-11 sm:w-11" />
        </div>
      )}

      {/* ERROR */}
      {errorMessage && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 px-5 text-center">
          <p className="text-xs font-medium text-white/80 sm:text-sm">
            {errorMessage}
          </p>
        </div>
      )}

      {/* CENTER PLAY */}
      {!playing && !loading && !errorMessage && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Тоглуулах"
          className="
            absolute left-1/2 top-1/2 z-20
            flex h-12 w-12 -translate-x-1/2
            -translate-y-1/2 items-center justify-center
            rounded-full bg-black/60 text-white
            backdrop-blur-sm transition
            hover:scale-110 sm:h-16 sm:w-16
          "
        >
          <Play
            size={25}
            fill="currentColor"
            className="ml-0.5"
          />
        </button>
      )}

      {/* TOP GRADIENT */}
      <div
        className={`
          pointer-events-none absolute inset-x-0 top-0
          z-20 h-20 bg-gradient-to-b
          from-black/65 to-transparent
          transition-opacity duration-300
          ${controlsVisible ? "opacity-100" : "opacity-0"}
        `}
      />

      {/* TOP BAR */}
      <div
        className={`
          absolute inset-x-0 top-0 z-30
          flex items-center justify-between
          px-2.5 py-2.5 sm:px-4 sm:py-4
          transition-opacity duration-300
          ${
            controlsVisible
              ? "opacity-100"
              : "pointer-events-none opacity-0"
          }
        `}
      >
        {/* LIVE BADGE */}
        {isLiveStream ? (
          <div
            className="
              flex items-center gap-1.5
              rounded-full bg-[#ef332b]
              px-2.5 py-1 text-[9px]
              font-extrabold tracking-wide text-white
              sm:px-3 sm:py-1.5 sm:text-xs
            "
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            ШУУД
          </div>
        ) : (
          <div />
        )}

        {/* VIEWERS + PIP */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {isLiveStream && viewerOverlay}

          {pipSupported && (
            <button
              type="button"
              onClick={togglePiP}
              title="Жижиг цонхоор үзэх"
              aria-label="Жижиг цонхоор үзэх"
              className="rounded-md p-1.5 text-white transition hover:bg-white/15"
            >
              <PictureInPicture2 className="h-[17px] w-[17px] sm:h-5 sm:w-5" />
            </button>
          )}
        </div>
      </div>

      {/* BOTTOM GRADIENT */}
      <div
        className={`
          pointer-events-none absolute inset-x-0 bottom-0
          z-20 h-24 bg-gradient-to-t
          from-black/95 via-black/50 to-transparent
          transition-opacity duration-300 sm:h-36
          ${controlsVisible ? "opacity-100" : "opacity-0"}
        `}
      />

      {/* BOTTOM CONTROLS */}
      <div
        className={`
          absolute inset-x-0 bottom-0 z-30
          px-2 pb-1.5 sm:px-4 sm:pb-3
          transition-all duration-300
          ${
            controlsVisible
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          }
        `}
      >
        {/* PROGRESS BAR */}
        <div className="group/progress relative mb-1.5 flex h-4 w-full items-center sm:mb-2">
          {/* TRACK */}
          <div className="absolute inset-x-0 h-[3px] rounded-full bg-white/25 sm:h-1" />

          {/* BUFFER */}
          {!isLiveStream && (
            <div
              className="pointer-events-none absolute left-0 h-[3px] rounded-full bg-white/35 sm:h-1"
              style={{ width: `${buffered}%` }}
            />
          )}

          {/* PLAYED */}
          <div
            className="pointer-events-none absolute left-0 h-[3px] rounded-full bg-[#ff3535] sm:h-1"
            style={{ width: `${progressPercent}%` }}
          />

          {/* SEEK INPUT */}
          <input
            type="range"
            aria-label="Бичлэгийн байрлал"
            min={rangeStart}
            max={rangeEnd}
            step={0.1}
            disabled={rangeLength <= 0}
            value={Math.max(
              rangeStart,
              Math.min(currentTime, rangeEnd)
            )}
            onChange={(e) => seek(Number(e.target.value))}
            className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
          />

          {/* SEEK DOT */}
          <div
            className="
              pointer-events-none absolute
              h-2.5 w-2.5 -translate-x-1/2
              rounded-full bg-[#ff3535]
              opacity-0 transition-opacity
              group-hover/progress:opacity-100
              group-focus-within/progress:opacity-100
            "
            style={{ left: `${actualProgress}%` }}
          />
        </div>

        {/* CONTROL ROW */}
        <div className="flex h-9 items-center gap-0.5 text-white sm:h-11 sm:gap-2">

          {/* PLAY / PAUSE */}
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Түр зогсоох" : "Тоглуулах"}
            className={controlButton}
          >
            {playing ? (
              <Pause
                fill="currentColor"
                className="h-[17px] w-[17px] sm:h-[22px] sm:w-[22px]"
              />
            ) : (
              <Play
                fill="currentColor"
                className="h-[17px] w-[17px] sm:h-[22px] sm:w-[22px]"
              />
            )}
          </button>

          {/* BACK 10 */}
          <button
            type="button"
            onClick={() => skipTime(-10)}
            disabled={rangeLength <= 0}
            title="10 секунд ухрах"
            aria-label="10 секунд ухрах"
            className={`${controlButton} relative disabled:opacity-35`}
          >
            <RotateCcw className="h-5 w-5 sm:h-6 sm:w-6" />

            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[30%] text-[7px] font-bold sm:text-[9px]">
              10
            </span>
          </button>

          {/* FORWARD 10 */}
          <button
            type="button"
            onClick={() => skipTime(10)}
            disabled={rangeLength <= 0}
            title="10 секунд урагшлах"
            aria-label="10 секунд урагшлах"
            className={`${controlButton} relative disabled:opacity-35`}
          >
            <RotateCw className="h-5 w-5 sm:h-6 sm:w-6" />

            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[30%] text-[7px] font-bold sm:text-[9px]">
              10
            </span>
          </button>

          {/* VOLUME */}
          <div className="group/volume flex shrink-0 items-center">
            <button
              type="button"
              onClick={toggleMute}
              aria-label="Дуу"
              className={controlButton}
            >
              {muted || volume === 0 ? (
                <VolumeX className="h-[18px] w-[18px] sm:h-6 sm:w-6" />
              ) : volume < 0.5 ? (
                <Volume1 className="h-[18px] w-[18px] sm:h-6 sm:w-6" />
              ) : (
                <Volume2 className="h-[18px] w-[18px] sm:h-6 sm:w-6" />
              )}
            </button>

            <input
              type="range"
              aria-label="Дууны хэмжээ"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : volume}
              onChange={(e) =>
                changeVolume(Number(e.target.value))
              }
              className="
                hidden w-0 cursor-pointer accent-white
                opacity-0 transition-all duration-200
                sm:block
                sm:group-hover/volume:w-16
                sm:group-hover/volume:opacity-100
                sm:group-focus-within/volume:w-16
                sm:group-focus-within/volume:opacity-100
              "
            />
          </div>

          {/* LIVE / REPLAY TIME */}
          {isLiveStream ? (
            <button
              type="button"
              onClick={goToLive}
              title="Шууд дамжуулалт руу очих"
              className="
                flex shrink-0 items-center gap-1.5
                whitespace-nowrap rounded-md
                px-1 py-2 text-[10px] font-bold
                transition hover:bg-white/10
                sm:px-2 sm:text-sm
              "
            >
              <span
                className={`
                  h-1.5 w-1.5 rounded-full
                  sm:h-2 sm:w-2
                  ${
                    atLiveEdge
                      ? "bg-[#ff3535]"
                      : "bg-white/40"
                  }
                `}
              />
              ШУУД
            </button>
          ) : (
            <div className="whitespace-nowrap text-[9px] font-medium tabular-nums sm:text-xs">
              {formatTime(currentTime)}

              <span className="text-white/45">
                {" / "}
                {formatTime(duration)}
              </span>
            </div>
          )}

          <div className="min-w-0 flex-1" />

          {/* SETTINGS */}
          {levels.length > 0 && (
            <div className="relative shrink-0">
              <button
                type="button"
                aria-label="Дүрсний чанар"
                aria-expanded={showSettings}
                onClick={() => {
                  setShowSettings((prev) => !prev);
                  setShowControls(true);
                }}
                className={controlButton}
              >
                <Settings
                  className={`
                    h-[18px] w-[18px]
                    transition-transform duration-300
                    sm:h-[22px] sm:w-[22px]
                    ${showSettings ? "rotate-90" : "rotate-0"}
                  `}
                />
              </button>

              {showSettings && (
                <div
                  className="
                    absolute bottom-10 right-0
                    w-[135px] overflow-hidden
                    rounded-xl border border-white/10
                    bg-[#151515]/95 shadow-2xl
                    backdrop-blur-xl sm:w-[180px]
                  "
                >
                  <div className="border-b border-white/10 px-3 py-2 text-[11px] font-bold text-white/80 sm:text-xs">
                    Дүрсний чанар
                  </div>

                  <div className="max-h-[110px] overflow-y-auto overscroll-contain py-1 sm:max-h-[260px]">

                    {/* AUTO */}
                    <button
                      type="button"
                      onClick={() => changeQuality(-1)}
                      className={`
                        flex w-full items-center
                        justify-between gap-2
                        px-3 py-2 text-left text-[11px]
                        transition hover:bg-white/10
                        sm:text-sm
                        ${
                          selectedLevel === -1
                            ? "font-bold text-white"
                            : "text-white/60"
                        }
                      `}
                    >
                      <span>
                        Auto
                        {activeQuality
                          ? ` (${activeQuality})`
                          : ""}
                      </span>

                      {selectedLevel === -1 && (
                        <Check
                          size={14}
                          className="text-red-500"
                        />
                      )}
                    </button>

                    {/* MANUAL QUALITY */}
                    {levels.map((level) => (
                      <button
                        key={level.index}
                        type="button"
                        onClick={() =>
                          changeQuality(level.index)
                        }
                        className={`
                          flex w-full items-center
                          justify-between gap-2
                          px-3 py-2 text-left text-[11px]
                          transition hover:bg-white/10
                          sm:text-sm
                          ${
                            selectedLevel === level.index
                              ? "font-bold text-white"
                              : "text-white/60"
                          }
                        `}
                      >
                        <span>{level.label}</span>

                        {selectedLevel === level.index && (
                          <Check
                            size={14}
                            className="text-red-500"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* FULLSCREEN */}
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Дэлгэц дүүргэх"
            className={controlButton}
          >
            {fullscreen ? (
              <Minimize className="h-[18px] w-[18px] sm:h-[22px] sm:w-[22px]" />
            ) : (
              <Maximize className="h-[18px] w-[18px] sm:h-[22px] sm:w-[22px]" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
