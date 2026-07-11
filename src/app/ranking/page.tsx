
"use client";

import VolleyballLoader from "@/src/components/PremiumVolleyballLoader";
import { useEffect, useState } from "react";

type Gender = "men" | "women";

interface Team {
  _id: string;
  gender: Gender;
  teamName: string;
  teamCode: string;
  logo: string;
  score: number;
}

export default function RankingPage() {
  const [data, setData] = useState<Team[]>([]);
  const [tab, setTab] = useState<Gender>("men");
  const [loading, setLoading] = useState(true);

  // useEffect(() => {
  //   fetch("/api/ranking")
  //     .then((r) => r.json())
  //     .then((d) => setData(d));
  // }, []);


  useEffect(() => {
  fetch("/api/ranking")
    .then((r) => r.json())
    .then((d) => setData(d))
    .catch((err) => {
      console.error("Ranking fetch error:", err);
      setData([]);
    })
    .finally(() => {
      setLoading(false);
    });
}, []);

  const filtered = data
    .filter((t) => t.gender === tab)
    .sort((a, b) => b.score - a.score);

  return (
    <div className="min-h-screen bg-[#050505] text-white px-4 pb-24">
      <div className="max-w-sm mx-auto">
        {/* TABS */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {(["men", "women"] as const).map((g) => {
            const active = tab === g;

            return (
              <button
                key={g}
                onClick={() => setTab(g)}
                className={`
                  rounded-xl py-2.5 font-black text-xs border transition-all duration-200
                  ${
                    active
                      ? "bg-white text-black border-white shadow-[0_0_18px_rgba(163,230,53,0.3)]"
                      : "bg-[#111] text-gray-400 border-white/10 hover:border-white/30 hover:text-white"
                  }
                `}
              >
                {g === "men" ? "ЭРЭГТЭЙ" : "ЭМЭГТЭЙ"}
              </button>
            );
          })}
        </div>

        {/* LIST */}
  <div className="space-y-2">

  {loading && (
    <div className="py-20">
      <VolleyballLoader />
    </div>
  )}

  {!loading && filtered.map((t, i) => (
            <div
              key={t._id}
              className="relative overflow-hidden rounded-xl bg-[#101010] border border-white/10 p-2.5 hover:bg-[#151515] transition-all duration-200"
            >
              <div
                className={`
                  absolute left-0 top-0 h-full w-[3px]
                  ${
                    i === 0
                      ? "bg-yellow-400"
                      : i === 1
                      ? "bg-gray-300"
                      : i === 2
                      ? "bg-orange-500"
                      : "bg-lime-400"
                  }
                `}
              />

              <div className="flex items-center gap-2.5">
                {/* RANK */}
                <div className="w-8 text-center shrink-0">
                  <p
                    className={`
                      text-base font-black
                      ${
                        i === 0
                          ? "text-yellow-400"
                          : i === 1
                          ? "text-gray-300"
                          : i === 2
                          ? "text-orange-500"
                          : "text-lime-400"
                      }
                    `}
                  >
                    #{i + 1}
                  </p>
                </div>

                {/* LOGO */}
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                  {t.logo ? (
                    <img
                      src={t.logo}
                      alt={t.teamName}
                      className="w-8 h-8 object-contain"
                    />
                  ) : (
                    <span className="text-[10px] font-black text-gray-500">
                      {t.teamCode?.slice(0, 2)}
                    </span>
                  )}
                </div>

                {/* TEAM */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black">{t.teamCode}</p>
                  {/* <p className="truncate text-[10px] text-gray-500">
                    {t.teamName}
                  </p> */}
                </div>

                {/* SCORE */}
                <div className="text-right shrink-0">
                  <p className="text-[9px] text-gray-500 font-bold">ОНОО</p>
                  <p className="text-base font-black">{t.score}</p>
                </div>
              </div>
            </div>
          ))}

 {!loading && filtered.length === 0 && (
  <div className="text-center py-10 text-gray-500 text-xs">
    Одоогоор мэдээлэл алга
  </div>
)}
        </div>
      </div>
    </div>
  );
}