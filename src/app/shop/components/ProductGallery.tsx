
"use client";

import { useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";

type GalleryImage = {
  url: string;
  real: boolean;
};

export default function ProductGallery({
  images = [],
  realImages = [],
  name,
}: {
  images: string[];
  realImages: string[];
  name: string;
}) {
  const all: GalleryImage[] = [
    ...images.map((url) => ({ url, real: false })),
    ...realImages.map((url) => ({ url, real: true })),
  ];

  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);

  const current = all[active];

  const move = (direction: number) => {
    setActive((prev) => (prev + direction + all.length) % all.length);
  };

  if (!all.length) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-2xl bg-[#252433] text-white/20">
        <ImageIcon size={60} />
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#252433]">
        <button
          type="button"
          onClick={() => setZoom(true)}
          className="relative h-full w-full"
        >
          <Image
            src={current.url}
            alt={name}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 600px"
            className="object-contain p-4"
          />
        </button>

        {current.real && (
          <span className="absolute left-3 top-3 rounded-lg bg-emerald-600 px-3 py-1.5 text-[10px] font-bold">
            БОДИТ ЗУРАГ
          </span>
        )}

        <span className="absolute bottom-3 right-3 rounded-lg bg-black/65 px-3 py-1.5 text-[11px] font-bold">
          {active + 1} / {all.length}
        </span>

        {all.length > 1 && (
          <>
            <button
              onClick={() => move(-1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2"
              aria-label="Өмнөх зураг"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              onClick={() => move(1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2"
              aria-label="Дараагийн зураг"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
        {all.map((item, index) => (
          <button
            key={`${item.url}-${index}`}
            onClick={() => setActive(index)}
            className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-[#252433] ${
              active === index ? "border-violet-500" : "border-transparent"
            }`}
          >
            <Image
              src={item.url}
              alt={`${name} ${index + 1}`}
              fill
              unoptimized
              sizes="64px"
              className="object-contain p-1"
            />
            {item.real && (
              <span className="absolute bottom-0 left-0 right-0 bg-emerald-600/90 py-0.5 text-[7px] font-bold">
                БОДИТ
              </span>
            )}
          </button>
        ))}
      </div>

      {zoom && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Барааны зураг"
        >
          <button
            onClick={() => setZoom(false)}
            className="absolute right-5 top-5 z-10 rounded-full bg-white/10 p-3"
            aria-label="Хаах"
          >
            <X size={23} />
          </button>

          <div className="relative h-[75vh] w-full max-w-3xl">
            <Image
              src={current.url}
              alt={name}
              fill
              unoptimized
              sizes="100vw"
              className="object-contain"
            />
          </div>

          {all.length > 1 && (
            <div className="absolute bottom-8 flex items-center gap-8">
              <button onClick={() => move(-1)} aria-label="Өмнөх">
                <ChevronLeft size={30} />
              </button>
              <span className="text-sm font-bold">
                {active + 1} / {all.length}
              </span>
              <button onClick={() => move(1)} aria-label="Дараах">
                <ChevronRight size={30} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
