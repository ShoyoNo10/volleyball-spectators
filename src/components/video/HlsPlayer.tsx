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

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    setLevels([]);
    setSelectedLevel(-1);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (src.endsWith(".mp4")) {
      video.src = src;
      return;
    }

    if (Hls.isSupported()) {
      // const hls = new Hls({
      //   enableWorker: true,
      //   liveDurationInfinity: true,
      //   liveSyncDurationCount: 1,
      //   liveMaxLatencyDurationCount: 999,
      // });

      // const hls = new Hls({
      //   enableWorker: true,

      //   lowLatencyMode: true,

      //   liveDurationInfinity: false,

      //   liveSyncDurationCount: 4,
      //   liveMaxLatencyDurationCount: 8,

      //   maxBufferLength: 8,
      //   maxMaxBufferLength: 12,
      //   backBufferLength: 10,

      //   manifestLoadingTimeOut: 10000,
      //   fragLoadingTimeOut: 15000,

      //   startLevel: 1,
      // });

      // const hls = new Hls({
      //   enableWorker: true,

      //   lowLatencyMode: false,

      //   liveDurationInfinity: true,

      //   liveSyncDurationCount: 2,

      //   liveMaxLatencyDurationCount: 4,

      //   maxBufferLength: 12,

      //   maxMaxBufferLength: 20,

      //   backBufferLength: 0,

      //   startLevel: -1,
      // });

const hls = new Hls({
  enableWorker: true,

  lowLatencyMode: false,

  liveDurationInfinity: true,

  liveSyncDurationCount: 4,

  liveMaxLatencyDurationCount: 10,

  maxBufferLength: 30,

  maxMaxBufferLength: 60,

  backBufferLength: 0,

  startLevel: -1,
});


      hlsRef.current = hls;
      hls.loadSource(src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        const nextLevels: QualityLevel[] = hls.levels.map((level, index) => ({
          index,
         label:
level.height === 1080
? "1080p"
: level.height === 480
? "480p"
: `${level.height}p`,
        }));

        setLevels(nextLevels);
        setSelectedLevel(hls.currentLevel);
        video.play().catch(() => undefined);
        video.muted = true;
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data: { level: number }) => {
        setSelectedLevel(data.level);
      });

      return () => {
        hls.destroy();
        hlsRef.current = null;
      };
    }

    video.src = src;
  }, [src]);

  const changeQuality = (levelIndex: number) => {
    const hls = hlsRef.current;
    if (!hls) return;

    hls.currentLevel = levelIndex;
    setSelectedLevel(levelIndex);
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
          className="
            absolute right-16 top-3 z-20
            rounded-lg bg-black/70 px-2 py-1
            text-xs font-bold text-white
            border border-white/20
            outline-none
          "
        >
          <option value={-1}>Auto</option>
          {levels.map((level) => (
            <option key={level.index} value={level.index}>
              {level.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
