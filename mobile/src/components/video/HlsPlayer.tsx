import { useEffect, useRef } from "react";
import Hls from "hls.js";

type Props = {
  src: string;
  title?: string;
};

export default function HlsPlayer({ src, title }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current; 

    if (!video || !src) return;

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      return;
    }

    if (Hls.isSupported()) {
      const hls = new Hls();

      hls.loadSource(src);
      hls.attachMedia(video);

      return () => {
        hls.destroy();
      };
    }
  }, [src]);

  return (
    <video
      ref={videoRef}
      controls
      autoPlay
      playsInline
      title={title}
      className="absolute inset-0 h-full w-full bg-black"
    />
  );
}