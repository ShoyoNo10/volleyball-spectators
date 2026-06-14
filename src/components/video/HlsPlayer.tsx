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

      const hls = new Hls({
        enableWorker: true,

        lowLatencyMode: true,

        liveDurationInfinity: true,

        liveSyncDurationCount: 3,

        liveMaxLatencyDurationCount: 8,

        backBufferLength: 10,

        maxBufferLength: 8,

        maxMaxBufferLength: 12,

        startLevel: 0,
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
        video.muted = true;
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data: { level: number }) => {
        setSelectedLevel(data.level);
      });

      hls.on(Hls.Events.LEVEL_LOADED, (_, data) => {
        if (!data.details.live) return;

        const video = videoRef.current;
        if (!video) return;

        if (video.seekable.length > 0) {
          const liveEdge = video.seekable.end(video.seekable.length - 1);
          const behind = liveEdge - video.currentTime;

          if (behind > 8) {
            video.currentTime = liveEdge - 3;
          }
        }
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (!data.fatal) return;

        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
          hls.startLoad();
        } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
          hls.recoverMediaError();
        }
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

      {false && levels.length > 0 && (
        <select
          value={selectedLevel}
          onChange={(e) => changeQuality(Number(e.target.value))}
          className="
            absolute right-3 top-3 z-20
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
