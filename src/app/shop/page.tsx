
"use client";

import Link from "next/link";
import {
  ShoppingBag,
  ArrowLeft,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

export default function ShopPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] px-5 pb-28 text-white">

      {/* BACKGROUND GLOW */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 top-1/4 h-80 w-80 rounded-full bg-[#ff3b85]/10 blur-[110px]" />
        <div className="absolute -right-32 bottom-1/4 h-80 w-80 rounded-full bg-purple-600/10 blur-[110px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "radial-gradient(white 1px, transparent 1px)",
            backgroundSize: "25px 25px",
          }}
        />
      </div>

      {/* MAIN CONTENT */}
      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center text-center">

        {/* TOP LABEL */}
        <div className="mb-8 flex items-center gap-2 rounded-full border border-[#ff3b85]/25 bg-[#ff3b85]/10 px-4 py-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff3b85] opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ff3b85]" />
          </span>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#ff78a9]">
            Something exciting is coming
          </span>
        </div>

        {/* SHOP ICON */}
        <div className="relative mb-9">
          <div className="absolute -inset-8 rounded-full bg-[#ff3b85]/15 blur-3xl" />

          <div className="relative flex h-32 w-32 items-center justify-center rounded-[35px] border border-white/10 bg-gradient-to-br from-[#24202a] via-[#141017] to-[#080808] shadow-[0_20px_70px_rgba(255,59,133,0.15)] sm:h-40 sm:w-40">
            <ShoppingBag
              size={65}
              strokeWidth={1.3}
              className="text-white sm:h-20 sm:w-20"
            />

            <div className="absolute -right-3 -top-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#ff3b85]/30 bg-[#24101b] shadow-lg">
              <Sparkles size={21} className="text-[#ff3b85]" />
            </div>
          </div>
        </div>

        {/* TITLE */}
        <div className="mb-4">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.35em] text-[#ff3b85]">
            VOLLEYLIVE SHOP
          </p>

          <h1 className="text-5xl font-black leading-none tracking-[-0.06em] sm:text-7xl">
            COMING
            <span className="block bg-gradient-to-r from-[#ff3b85] via-[#ff83b2] to-[#b15cff] bg-clip-text text-transparent">
              SOON.
            </span>
          </h1>
        </div>

        {/* DESCRIPTION */}
        <p className="mt-3 max-w-sm text-sm leading-7 text-white/50 sm:text-base">
       Онцгой бүтээгдэхүүнүүд таныг хүлээж байна.
          <br />
          <span className="font-semibold text-white/80">
         
          </span>
        </p>

        {/* DECORATIVE LINE */}
        <div className="my-9 flex w-full max-w-[260px] items-center gap-4">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/20" />
          <Sparkles size={15} className="text-[#ff3b85]" />
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/20" />
        </div>

        {/* BACK BUTTON */}
        <Link
          href="/news"
          className="
            group flex items-center justify-center gap-3
            rounded-2xl
            border border-white/15
            bg-white/[0.07]
            px-7 py-3.5
            text-sm font-bold text-white
            backdrop-blur-xl
            transition-all duration-300
            hover:border-[#ff3b85]/50
            hover:bg-[#ff3b85]/10
          "
        >
          <ArrowLeft
            size={18}
            className="transition-transform group-hover:-translate-x-1"
          />
          Нүүр хуудас руу буцах
          <ArrowUpRight size={15} className="text-white/40" />
        </Link>

        {/* FOOTER TEXT */}
        <div className="mt-12 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-white/25">
          <ShoppingBag size={12} />
          VOLLEYLIVE © 2026
        </div>
      </div>
    </main>
  );
}
