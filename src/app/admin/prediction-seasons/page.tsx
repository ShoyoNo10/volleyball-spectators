
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Trophy,
  Plus,
  Play,
  Lock,
  RefreshCw,
} from "lucide-react";

interface Winner {
  rank: number;
  username: string;
  points: number;
}

interface Season {
  _id: string;
  name: string;
  slug: string;
  active: boolean;
  finished: boolean;
  winners: Winner[];
}

export default function PredictionSeasonsAdmin() {

  const [seasons, setSeasons] = useState<Season[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [legacyMatches, setLegacyMatches] = useState(0);
  const [legacyPredictions, setLegacyPredictions] = useState(0);

const load = useCallback(async () => {
  setLoading(true);

  try {
    const res = await fetch(
      "/api/admin/prediction-seasons",
      {
        cache: "no-store",
      },
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(
        data.message || data.error || "Алдаа гарлаа",
      );
    }

    setSeasons(data.seasons || []);
    setLegacyMatches(data.unassignedMatches || 0);
    setLegacyPredictions(data.unassignedPredictions || 0);
  } catch (error) {
    setMessage(
      error instanceof Error
        ? error.message
        : "Алдаа гарлаа",
    );
  } finally {
    setLoading(false);
  }
}, []);

useEffect(() => {
  load();
}, [load]);

  const request = async (
    method: "POST" | "PATCH",
    body: Record<string, unknown>,
  ) => {
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(
        "/api/admin/prediction-seasons",
        {
          method,
 headers: {
  "Content-Type": "application/json",
},
          body: JSON.stringify(body),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error);
      }

      setMessage("Амжилттай хадгалагдлаа.");

      if (method === "POST") {
        setName("");
        setSlug("");
      }

      await load();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Алдаа гарлаа",
      );
    } finally {
      setLoading(false);
    }
  };

  const action = (
    season: Season,
    type: "archive-legacy" | "activate" | "finish",
  ) => {
    const labels = {
      "archive-legacy":
        "Хуучин бүх өгөгдөл 2026 оны 9-р сарынх гэдгийг баталж байна уу? TOP 3 хадгалагдана.",
      activate:
        `"${season.name}" улирлыг идэвхжүүлэх үү?`,
      finish:
        `"${season.name}" улирлыг дуусгаж TOP 3 хадгалах уу?`,
    };

    if (!window.confirm(labels[type])) return;

    request("PATCH", {
      seasonId: season._id,
      action: type,
    });
  };

  return (
    <div className="min-h-screen bg-[#12111d] px-4 py-8 text-white">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <div className="flex items-center gap-3">
            <Trophy className="text-yellow-400" size={28} />
            <h1 className="text-2xl font-black">
              Prediction Seasons
            </h1>
          </div>
          <p className="mt-2 text-sm text-white/45">
            Улирал үүсгэх, архивлах, шинэ чансаа эхлүүлэх
          </p>
        </div>

        {message && (
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
            {message}
          </div>
        )}

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <h2 className="mb-4 text-lg font-black">
            <Plus className="mr-2 inline" size={18} />
            Шинэ улирал үүсгэх
          </h2>

          <div className="space-y-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Жишээ: 11-р сарын улирал"
              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none"
            />

            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="Жишээ: 2026-11"
              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 outline-none"
            />

            <button
              disabled={loading || !name || !slug}
              onClick={() => request("POST", { name, slug })}
              className="w-full rounded-xl bg-blue-600 py-3 font-bold disabled:opacity-40"
            >
              Улирал үүсгэх
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm">
          <div className="font-bold">Улиралгүй хуучин өгөгдөл</div>
          <p className="mt-2 text-white/50">
            Тоглолт: {legacyMatches} · Таамаг: {legacyPredictions}
          </p>
        </div>

        <div className="space-y-4">
          {seasons.map((season) => (
            <div
              key={season._id}
              className="rounded-2xl border border-white/10 bg-[#1c1b29] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black">
                    {season.name}
                  </h3>
                  <p className="text-xs text-white/40">
                    {season.slug}
                  </p>
                </div>

                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">
                  {season.finished
                    ? "Дууссан"
                    : season.active
                      ? "Идэвхтэй"
                      : "Хүлээгдэж буй"}
                </span>
              </div>

              {season.finished && (
                <div className="mt-5 space-y-2">
                  <div className="text-sm font-black text-yellow-400">
                    TOP 3 ЯЛАГЧ
                  </div>

                  {season.winners.map((winner) => (
                    <div
                      key={winner.rank}
                      className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-sm"
                    >
                      <span>
                        {winner.rank}. {winner.username}
                      </span>
                      <span className="font-black text-yellow-400">
                        {winner.points} оноо
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-5 flex flex-wrap gap-2">
                {!season.active && !season.finished && (
                  <>
                    {season.slug === "2026-09" && (
                      <button
                        disabled={loading}
                        onClick={() =>
                          action(season, "archive-legacy")
                        }
                        className="rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold disabled:opacity-40"
                      >
                        <Lock size={14} className="mr-1 inline" />
                        9-р сар архивлах
                      </button>
                    )}

                    <button
                      disabled={loading}
                      onClick={() =>
                        action(season, "activate")
                      }
                      className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold disabled:opacity-40"
                    >
                      <Play size={14} className="mr-1 inline" />
                      Идэвхжүүлэх
                    </button>
                  </>
                )}

                {season.active && (
                  <button
                    disabled={loading}
                    onClick={() =>
                      action(season, "finish")
                    }
                    className="rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold disabled:opacity-40"
                  >
                    Улирал дуусгах
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
