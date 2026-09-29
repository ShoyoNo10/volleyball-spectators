"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type ReplayLink = {
  stream: string;
  filename: string;
  path: string;
  size?: number;
  createdAt: string | null;
  url: string;

  type?: "hls" | "mp4";
  qualities?: string[];
};

type ReplayResponse = {
  success: boolean;
  count: number;
  replays: ReplayLink[];
  error?: string;
};

export default function ReplayLinksPage() {
  const router = useRouter();

  const [replays, setReplays] = useState<ReplayLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const auth = localStorage.getItem("adminAuth");

    if (!auth) {
      router.push("/admin/login");
    }
  }, [router]);

  const loadReplays = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch(
        "https://live.volleylive.mn/api/replay-links",
        {
          method: "GET",
          cache: "no-store",
        }
      );

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data: ReplayResponse = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Replay links авч чадсангүй");
      }

      setReplays(data.replays || []);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Replay links авч чадсангүй"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReplays();
  }, [loadReplays]);

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);

      setCopied(url);

      setTimeout(() => {
        setCopied((current) =>
          current === url ? null : current
        );
      }, 2000);
    } catch {
      alert("Link хуулж чадсангүй");
    }
  };

  // const formatSize = (bytes: number) => {
  //   if (!bytes) return "0 MB";

  //   const mb = bytes / 1024 / 1024;

  //   if (mb >= 1024) {
  //     return `${(mb / 1024).toFixed(2)} GB`;
  //   }

  //   return `${mb.toFixed(1)} MB`;
  // };

  const formatDate = (date: string | null) => {
    if (!date) return "Огноо байхгүй";

    try {
      return new Intl.DateTimeFormat("mn-MN", {
        timeZone: "Asia/Ulaanbaatar",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(new Date(date));
    } catch {
      return date;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Replay Links
            </h1>

            <p className="text-sm text-slate-400 mt-1">
              Live дууссаны дараа R2-д хадгалагдсан replay файлууд
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-sm text-slate-400">
              Нийт{" "}
              <span className="font-bold text-white">
                {replays.length}
              </span>
            </div>

            <button
              onClick={loadReplays}
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-50 text-sm font-bold transition"
            >
              {loading ? "Уншиж байна..." : "↻ Refresh"}
            </button>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
            <div className="text-red-300 text-sm font-bold">
              Replay links авч чадсангүй
            </div>

            <div className="text-red-200/70 text-xs mt-1">
              {error}
            </div>

            <button
              onClick={loadReplays}
              className="mt-3 px-3 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-xs font-bold transition"
            >
              Дахин оролдох
            </button>
          </div>
        )}

        {/* LOADING */}
        {loading && replays.length === 0 && (
          <div className="rounded-3xl border border-white/10 bg-slate-900/40 p-12 text-center">
            <div className="text-slate-400">
              Replay links уншиж байна...
            </div>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && replays.length === 0 && (
          <div className="rounded-3xl border border-white/10 bg-slate-900/40 p-12 text-center">
            <div className="text-lg font-bold">
              Replay байхгүй байна
            </div>

            <div className="text-sm text-slate-400 mt-2">
              Live дуусаж R2 upload хийгдсэний дараа энд гарч ирнэ.
            </div>
          </div>
        )}

        {/* REPLAY LIST */}
        {replays.length > 0 && (
          <div className="space-y-4">
            {replays.map((replay, index) => {
              const isCopied = copied === replay.url;

              return (
                <div
                  key={replay.path}
                  className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/50 hover:border-white/20 transition"
                >
                  {/* newest badge */}
                  {index === 0 && (
                    <div className="absolute top-0 right-0">
                      <div className="bg-emerald-500 text-black text-[10px] font-black px-3 py-1 rounded-bl-xl">
                        NEWEST
                      </div>
                    </div>
                  )}

                  <div className="p-5 sm:p-6">

                    <div className="flex flex-col lg:flex-row lg:items-center gap-5">

                      {/* INFO */}
                      <div className="min-w-0 flex-1">

                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="text-lg font-extrabold">
                            {replay.stream}
                          </div>

{replay.type === "hls" && (
  <div className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-300 border border-violet-500/20">
    HLS • 4 QUALITY
  </div>
)}
                        </div>

  {replay.qualities && replay.qualities.length > 0 && (
  <div className="flex flex-wrap gap-2 mt-3">
    {replay.qualities.map((quality) => (
      <span
        key={quality}
        className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] font-bold text-slate-300"
      >
        {quality}
      </span>
    ))}
  </div>
)}

                        <div className="mt-3 text-xs text-slate-300 break-all font-mono bg-black/20 rounded-xl p-3 border border-white/5">
                          {replay.filename}
                        </div>

                        <div className="mt-2 text-[11px] text-slate-500 break-all">
                          {replay.url}
                        </div>

                      </div>

                      {/* BUTTONS */}
                      <div className="flex flex-col sm:flex-row lg:flex-col gap-2 lg:w-36">

                        <a
                          href={replay.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full text-center px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold transition"
                        >
                          ▶ Үзэх
                        </a>

                        <button
                          onClick={() => copyLink(replay.url)}
                          className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                            isCopied
                              ? "bg-emerald-500 text-black"
                              : "bg-blue-600 hover:bg-blue-500 text-white"
                          }`}
                        >
                          {isCopied ? "✓ Хуулсан" : "Copy Link"}
                        </button>

                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}