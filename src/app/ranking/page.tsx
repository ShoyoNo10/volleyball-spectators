// "use client";

// import { useEffect, useState } from "react";

// type Gender = "men" | "women";

// interface Team {
//   _id: string;
//   gender: Gender;
//   teamName: string;
//   teamCode: string;
//   logo: string;
//   score: number;
// }

// export default function RankingPage() {
//   const [data, setData] = useState<Team[]>([]);
//   const [tab, setTab] = useState<Gender>("men");

//   useEffect(() => {
//     fetch("/api/ranking")
//       .then((r) => r.json())
//       .then((d) => setData(d));
//   }, []);

//   const filtered = data
//     .filter((t) => t.gender === tab)
//     .sort((a, b) => b.score - a.score); // 🔥 Rank by SCORE

//   return (
//     <div className="min-h-screen bg-black text-white p-4 mb-15">
//       {/* TABS */}
//       {/* TABS */}
//       <div className="flex gap-2 mb-4 max-w-md mx-auto">
//         {(["men", "women"] as const).map((g) => {
//           const active = tab === g;

//           return (
//             <button
//               key={g}
//               onClick={() => setTab(g)}
//               className={`
//           flex-1 py-2 rounded-xl font-extrabold text-sm transition
//           ${
//             active
//               ? "bg-white text-black"
//               : "bg-gray-800 text-gray-400 hover:text-white"
//           }
//         `}
//             >
//               {g === "men" ? "ЭРЭГТЭЙ" : "ЭМЭГТЭЙ"}
//             </button>
//           );
//         })}
//       </div>

//       {/* TABLE */}
//       <div className="max-w-md mx-auto bg-[#020617] rounded-2xl overflow-hidden border border-white/10">
//         {/* HEADER */}
//         <div className="grid grid-cols-[0.5fr_2fr_1fr] px-3 py-2 text-xs font-bold text-gray-400 border-b border-white/10">
//           <span>#</span>
//           <span>Баг</span>
//           <span className="text-center">Оноо</span>
//         </div>

//         {filtered.map((t, i) => (
//           <div
//             key={t._id}
//             className="grid grid-cols-[0.5fr_2fr_1fr] px-3 py-2 text-sm border-b border-white/5 hover:bg-white/5 transition"
//           >
//             <span className="font-bold text-yellow-400">{i + 1}</span>

//             <div className="flex items-center gap-2 min-w-0">
//               {t.logo && (
//                 <img
//                   src={t.logo}
//                   alt={t.teamName}
//                   className="w-6 h-6 object-contain"
//                 />
//               )}
//               <span className="truncate font-semibold">{t.teamCode}</span>
//             </div>

//             <span className="text-center font-bold">{t.score}</span>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }




// "use client";

// import { useEffect, useState } from "react";

// type Gender = "men" | "women";

// interface Team {
//   _id: string;
//   gender: Gender;
//   teamName: string;
//   teamCode: string;
//   logo: string;
//   score: number;
// }

// export default function RankingPage() {
//   const [data, setData] = useState<Team[]>([]);
//   const [tab, setTab] = useState<Gender>("men");

//   useEffect(() => {
//     fetch("/api/ranking")
//       .then((r) => r.json())
//       .then((d) => setData(d));
//   }, []);

//   const filtered = data
//     .filter((t) => t.gender === tab)
//     .sort((a, b) => b.score - a.score);

//   return (
//     <div className="min-h-screen  text-white px-4 pt-6 pb-24">
//       <div className="max-w-md mx-auto">
//         {/* TITLE */}
//         {/* TABS */}
//         <div className="relative flex gap-2 mb-5 rounded-2xl bg-white/5 border border-white/10 p-1 shadow-lg shadow-black/30">
//           {(["men", "women"] as const).map((g) => {
//             const active = tab === g;

//             return (
//               <button
//                 key={g}
//                 onClick={() => setTab(g)}
//                 className={`
//                   flex-1 py-2.5 rounded-xl font-black text-sm transition-all duration-200
//                   ${
//                     active
//                       ? "bg-white text-black shadow-md scale-[1.02]"
//                       : "text-gray-400 hover:text-white hover:bg-white/5"
//                   }
//                 `}
//               >
//                 {g === "men" ? "ЭРЭГТЭЙ" : "ЭМЭГТЭЙ"}
//               </button>
//             );
//           })}
//         </div>

//         {/* TABLE */}
//         <div className="bg-[#020617]/95 rounded-3xl overflow-hidden border border-white/10 shadow-2xl shadow-black/40">
//           {/* HEADER */}
//           <div className="grid grid-cols-[52px_1fr_80px] px-4 py-3 text-[11px] font-black uppercase tracking-wider text-gray-400 bg-white/[0.03] border-b border-white/10">
//             <span>#</span>
//             <span>Баг</span>
//             <span className="text-center">Оноо</span>
//           </div>

//           {filtered.map((t, i) => {
//             const top = i < 3;

//             return (
//               <div
//                 key={t._id}
//                 className={`
//                   grid grid-cols-[52px_1fr_80px] items-center px-4 py-3 text-sm
//                   border-b border-white/5 transition-all duration-200
//                   hover:bg-white/[0.06]
//                   ${top ? "bg-white/[0.025]" : ""}
//                 `}
//               >
//                 <span
//                   className={`
//                     w-8 h-8 rounded-full flex items-center justify-center font-black
//                     ${
//                       i === 0
//                         ? "bg-yellow-400 text-black"
//                         : i === 1
//                         ? "bg-gray-300 text-black"
//                         : i === 2
//                         ? "bg-orange-500 text-black"
//                         : "bg-white/10 text-gray-300"
//                     }
//                   `}
//                 >
//                   {i + 1}
//                 </span>

//                 <div className="flex items-center gap-3 min-w-0">
//                   <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
//                     {t.logo ? (
//                       <img
//                         src={t.logo}
//                         alt={t.teamName}
//                         className="w-7 h-7 object-contain"
//                       />
//                     ) : (
//                       <span className="text-xs font-black text-gray-500">
//                         {t.teamCode?.slice(0, 2)}
//                       </span>
//                     )}
//                   </div>

//                   <div className="min-w-0">
//                     <p className="truncate font-black leading-tight">
//                       {t.teamCode}
//                     </p>
//                     <p className="truncate text-[11px] text-gray-500">
//                       {t.teamName}
//                     </p>
//                   </div>
//                 </div>

//                 <span className="text-center">
//                   <span className="inline-flex min-w-12 justify-center rounded-full bg-white/10 px-3 py-1 font-black">
//                     {t.score}
//                   </span>
//                 </span>
//               </div>
//             );
//           })}

//           {filtered.length === 0 && (
//             <div className="py-10 text-center text-sm text-gray-500">
//               Одоогоор баг алга байна
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }





"use client";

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

  useEffect(() => {
    fetch("/api/ranking")
      .then((r) => r.json())
      .then((d) => setData(d));
  }, []);

  const filtered = data
    .filter((t) => t.gender === tab)
    .sort((a, b) => b.score - a.score);

  return (
    <div className="min-h-screen bg-[#050505] text-white px-4 pt-6 pb-24">
      <div className="max-w-md mx-auto">  

        {/* TABS */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {(["men", "women"] as const).map((g) => {
            const active = tab === g;

            return (
              <button
                key={g}
                onClick={() => setTab(g)}
                className={`
                  rounded-2xl py-3 font-black text-sm border transition-all duration-200
                  ${
                    active
                      ? "bg-lime-400 text-black border-lime-300 shadow-[0_0_25px_rgba(163,230,53,0.35)]"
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
        <div className="space-y-3">
          {filtered.map((t, i) => (
            <div
              key={t._id}
              className="relative overflow-hidden rounded-2xl bg-[#101010] border border-white/10 p-3 hover:bg-[#151515] transition-all duration-200"
            >
              {/* LEFT GLOW LINE */}
              <div
                className={`
                  absolute left-0 top-0 h-full w-1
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

              <div className="flex items-center gap-3">
                {/* RANK */}
                <div className="w-10 text-center shrink-0">
                  <p
                    className={`
                      text-lg font-black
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
                <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                  {t.logo ? (
                    <img
                      src={t.logo}
                      alt={t.teamName}
                      className="w-9 h-9 object-contain"
                    />
                  ) : (
                    <span className="text-xs font-black text-gray-500">
                      {t.teamCode?.slice(0, 2)}
                    </span>
                  )}
                </div>

                {/* TEAM */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-black">
                    {t.teamCode}
                  </p>

                  <p className="truncate text-xs text-gray-500">
                    {t.teamName}
                  </p>
                </div>

                {/* SCORE */}
                <div className="text-right shrink-0">
                  <p className="text-[10px] text-gray-500 font-bold">
                    ОНОО
                  </p>

                  <p className="text-xl font-black">{t.score}</p>
                </div>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-500 text-sm">
              Одоогоор мэдээлэл алга
            </div>
          )}
        </div>
      </div>
    </div>
  );
}