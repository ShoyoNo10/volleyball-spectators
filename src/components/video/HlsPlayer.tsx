// "use client";

// import Hls from "hls.js";
// import { useEffect, useRef, useState } from "react";

// type QualityLevel = {
//   index: number;
//   label: string;
// };

// type Props = {
//   src: string;
//   title?: string;
// };

// export default function HlsPlayer({ src, title }: Props) {
//   const videoRef = useRef<HTMLVideoElement | null>(null);
//   const hlsRef = useRef<Hls | null>(null);

//   const [levels, setLevels] = useState<QualityLevel[]>([]);
//   const [selectedLevel, setSelectedLevel] = useState<number>(-1);

//   useEffect(() => {
//     const video = videoRef.current;
//     if (!video || !src) return;

//     setLevels([]);
//     setSelectedLevel(-1);

//     if (hlsRef.current) {
//       hlsRef.current.destroy();
//       hlsRef.current = null;
//     }

//     if (src.endsWith(".mp4")) {
//       video.src = src;
//       return;
//     }

//     if (Hls.isSupported()) {
//       const hls = new Hls({
//         enableWorker: true,
//         liveDurationInfinity: true,
//         liveSyncDurationCount: 1,
//         liveMaxLatencyDurationCount: 999,
//       });

//       hlsRef.current = hls;
//       hls.loadSource(src);
//       hls.attachMedia(video);

//       hls.on(Hls.Events.MANIFEST_PARSED, () => {
//         const nextLevels: QualityLevel[] = hls.levels.map((level, index) => ({
//           index,
//           label: level.height ? `${level.height}p` : `Quality ${index + 1}`,
//         }));

//         setLevels(nextLevels);
//         setSelectedLevel(hls.currentLevel);
//         video.play().catch(() => undefined);
//       });

//       hls.on(Hls.Events.LEVEL_SWITCHED, (_, data: { level: number }) => {
//         setSelectedLevel(data.level);
//       });

//       return () => {
//         hls.destroy();
//         hlsRef.current = null;
//       };
//     }

//     video.src = src;
//   }, [src]);

//   const changeQuality = (levelIndex: number) => {
//     const hls = hlsRef.current;
//     if (!hls) return;

//     hls.currentLevel = levelIndex;
//     setSelectedLevel(levelIndex);
//   };

//   return (
//     <div className="relative w-full h-full bg-black">
//       <video
//         ref={videoRef}
//         controls
//         autoPlay
//         playsInline
//         preload="auto"
//         title={title}
//         className="absolute inset-0 w-full h-full bg-black"
//       />

//       {levels.length > 0 && (
//         <select
//           value={selectedLevel}
//           onChange={(e) => changeQuality(Number(e.target.value))}
//           className="
//             absolute right-3 top-3 z-20
//             rounded-lg bg-black/70 px-2 py-1
//             text-xs font-bold text-white
//             border border-white/20
//             outline-none
//           "
//         >
//           <option value={-1}>Auto</option>
//           {levels.map((level) => (
//             <option key={level.index} value={level.index}>
//               {level.label}
//             </option>
//           ))}
//         </select>
//       )}
//     </div>
//   );
// }







"use client";

import Hls from "hls.js";
import { useEffect, useRef, useState } from "react";

type QualityLevel = {
  index: number;
  label: string;
};

type Props = {
  src: string;
  title?: string;
};

export default function HlsPlayer({ src, title }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [levels, setLevels] = useState<QualityLevel[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<number>(-1);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    const updateProgress = () => {
      const ranges = video.seekable;
      if (ranges.length === 0) return;

      const start = ranges.start(0);
      const end = ranges.end(ranges.length - 1);
      if (end <= start) return;

      const percent = ((video.currentTime - start) / (end - start)) * 100;
      setProgress(Math.max(0, Math.min(100, percent)));
    };

    const timer = window.setInterval(updateProgress, 1000);

    setLevels([]);
    setSelectedLevel(-1);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (src.endsWith(".mp4")) {
      video.src = src;
      return () => window.clearInterval(timer);
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        liveDurationInfinity: true,
        liveSyncDurationCount: 1,
        liveMaxLatencyDurationCount: 999,
      });

      hlsRef.current = hls;
      hls.loadSource(src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        const nextLevels: QualityLevel[] = hls.levels.map((level, index) => ({
          index,
          label: level.height ? `${level.height}p` : `Quality ${index + 1}`,
        }));

        setLevels(nextLevels);
        setSelectedLevel(hls.currentLevel);
        video.play().catch(() => undefined);
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data: { level: number }) => {
        setSelectedLevel(data.level);
      });

      return () => {
        window.clearInterval(timer);
        hls.destroy();
        hlsRef.current = null;
      };
    }

    video.src = src;

    return () => window.clearInterval(timer);
  }, [src]);

  const changeQuality = (levelIndex: number) => {
    const hls = hlsRef.current;
    if (!hls) return;

    hls.currentLevel = levelIndex;
    setSelectedLevel(levelIndex);
  };

  const seekToPercent = (percent: number) => {
    const video = videoRef.current;
    if (!video) return;

    const ranges = video.seekable;
    if (ranges.length === 0) return;

    const start = ranges.start(0);
    const end = ranges.end(ranges.length - 1);

    video.currentTime = start + (end - start) * (percent / 100);
    setProgress(percent);
  };

  const goLive = () => {
    const video = videoRef.current;
    if (!video) return;

    const ranges = video.seekable;
    if (ranges.length === 0) return;

    video.currentTime = ranges.end(ranges.length - 1);
    setProgress(100);
  };

  return (
    <div className="relative w-full h-full bg-black">
      <video
        ref={videoRef}
        controls
        autoPlay
        playsInline
        preload="auto"
        title={title}
        className="absolute inset-0 w-full h-full bg-black"
      />

      {levels.length > 0 && (
        <select
          value={selectedLevel}
          onChange={(e) => changeQuality(Number(e.target.value))}
          className="absolute right-3 top-3 z-20 rounded-lg bg-black/70 px-2 py-1 text-xs font-bold text-white border border-white/20 outline-none"
        >
          <option value={-1}>Auto</option>
          {levels.map((level) => (
            <option key={level.index} value={level.index}>
              {level.label}
            </option>
          ))}
        </select>
      )}

      {!src.endsWith(".mp4") && (
        <div className="absolute left-3 right-3 bottom-14 z-20 rounded-xl bg-black/70 p-2">
          <input
            type="range"
            min={0}
            max={100}
            value={progress}
            onInput={(e) => seekToPercent(Number(e.currentTarget.value))}
            onChange={(e) => seekToPercent(Number(e.currentTarget.value))}
            className="w-full accent-red-600"
          />

          <div className="mt-1 flex items-center justify-between text-[10px] text-white">
            <span>Эхлэл</span>
            <button
              type="button"
              onClick={goLive}
              className="rounded-md bg-red-600 px-2 py-1 font-bold"
            >
              LIVE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}