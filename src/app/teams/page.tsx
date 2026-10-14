// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import Image from "next/image";

// interface Team {
//   _id: string;
//   name: string;
//   code: string;
//   gender: "men" | "women";
//   flagUrl: string;
// }

// export default function TeamsPage() {
//   const [teams, setTeams] = useState<Team[]>([]);
//   const [gender, setGender] = useState<"men" | "women">("men");
//   const router = useRouter();

//   useEffect(() => {
//     fetch("/api/teams")
//       .then((r) => r.json())
//       .then(setTeams);
//   }, []);

//   const filtered = teams.filter((t) => t.gender === gender);

//   return (
//     <div className="p-4 max-w-6xl mx-auto mb-15">
//       {/* GENDER TOGGLE */}
//       <div className="flex justify-center gap-3 mb-6">
//         <button
//           onClick={() => setGender("men")}
//           className={`
//     px-6 py-2 rounded-full text-sm font-semibold transition-all duration-300
    
//     ${
//       gender === "men"
//         ? `
//           text-white
//           bg-gradient-to-r from-[#173B7A] via-[#3346A3] to-[#7C3AED]
          
//           shadow-[0_0_18px_rgba(80,120,255,0.35)]
//         `
//         : `
//           bg-[#0B0F16]
//           text-gray-300
//           border-white/10
//           hover:text-white
//           hover:bg-white/5
//         `
//     }
//   `}
//         >
//           Эрэгтэй
//         </button>

//         <button
//           onClick={() => setGender("women")}
//           className={`
//     px-6 py-2 rounded-full text-sm font-semibold transition-all duration-300
   
//     ${
//       gender === "women"
//         ? `
//           text-white
//           bg-gradient-to-r from-[#173B7A] via-[#3346A3] to-[#7C3AED]
         
//           shadow-[0_0_18px_rgba(80,120,255,0.35)]
//         `
//         : `
//           bg-[#0B0F16]
//           text-gray-300
//           border-white/10
//           hover:text-white
//           hover:bg-white/5
//         `
//     }
//   `}
//         >
//           Эмэгтэй
//         </button>
//       </div>

//       {/* TEAMS GRID */}
//       <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
//         {filtered.map((t) => (
//           <div
//             key={t._id}
//             onClick={() =>
//               router.push(`/teams/${t._id}?name=${encodeURIComponent(t.name)}`)
//             }
//             className="
//               group
//               cursor-pointer
//               bg-linear-to-b from-gray-900 to-black
//               rounded-2xl
//               overflow-hidden
//               shadow-lg
//               hover:shadow-red-500/30
//               hover:-translate-y-1
//               transition
//             "
//           >
//             {/* FLAG / LOGO AREA */}
//             <div className="h-16 sm:h-20 md:h-24 w-full flex items-center justify-center bg-black relative overflow-hidden">
//               {/* bigger logo box */}
//               <div className="relative w-16 h-16 sm:w-18 sm:h-18 md:w-20 md:h-20">
//                 <Image
//                   src={t.flagUrl}
//                   alt={t.name}
//                   width={100}
//                   height={100}
//                   sizes="80px"
//                   className="object-contain w-full h-full transition group-hover:scale-110"
//                 />
//               </div>
//             </div>

//             {/* TEAM NAME */}
//             <div className=" text-center bg-black/80">
//               <div className="text-[12px] font-bold tracking-wide text-white">
//                 {t.code}
//               </div>
//               {/* <div className="text-[11px] text-gray-400 truncate px-2">
//                 {t.name}
//               </div> */}
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }





"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

type Competition = "vnl" | "top_league";

interface Team {
  _id: string;
  name: string;
  code: string;
  gender: "men" | "women";
  competition?: Competition;
  flagUrl: string;
}

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([]);


const [competition, setCompetition] =
  useState<Competition>("vnl");

  const [gender, setGender] =
    useState<"men" | "women">("men");

  const router = useRouter();

  useEffect(() => {
    fetch("/api/teams")
      .then((r) => r.json())
      .then((data) => {
        setTeams(Array.isArray(data) ? data : []);
      });
  }, []);

  const filtered = teams.filter((t) => {
    // Хуучин competition-гүй багуудыг VNL гэж үзнэ
    const teamCompetition = t.competition || "vnl";

    return (
      t.gender === gender &&
      teamCompetition === competition
    );
  });

const competitions: {
  key: Competition;
  label: string;
}[] = [
  {
    key: "vnl",
    label: "Дэлхийн Волейбол",
  },
  {
    key: "top_league",
    label: "Үндэсний дээд лиг",
  },
];

  return (
    <div className="p-4 max-w-6xl mx-auto mb-15">

      {/* ================= COMPETITION TOGGLE ================= */}

      <div className="flex justify-center gap-2 mb-4">
        {competitions.map((c) => (
          <button
            key={c.key}
            onClick={() => setCompetition(c.key)}
            className={`
              px-4 py-2
              rounded-full
              text-[12px]
              font-semibold
              whitespace-nowrap
              transition-all
              duration-300

              ${
                competition === c.key
                  ? `
                    text-white
                    bg-gradient-to-r
                    from-[#173B7A]
                    via-[#3346A3]
                    to-[#7C3AED]

                    shadow-[0_0_18px_rgba(80,120,255,0.35)]
                  `
                  : `
                    bg-[#0B0F16]
                    text-gray-400
                    border border-white/10
                    hover:text-white
                    hover:bg-white/5
                  `
              }
            `}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* ================= GENDER TOGGLE ================= */}

      <div className="flex justify-center gap-3 mb-6">
        <button
          onClick={() => setGender("men")}
          className={`
            px-6 py-2 rounded-full text-sm font-semibold
            transition-all duration-300

            ${
              gender === "men"
                ? `
                  text-white
                  bg-gradient-to-r
                  from-[#173B7A]
                  via-[#3346A3]
                  to-[#7C3AED]

                  shadow-[0_0_18px_rgba(80,120,255,0.35)]
                `
                : `
                  bg-[#0B0F16]
                  text-gray-300
                  border-white/10
                  hover:text-white
                  hover:bg-white/5
                `
            }
          `}
        >
          Эрэгтэй
        </button>

        <button
          onClick={() => setGender("women")}
          className={`
            px-6 py-2 rounded-full text-sm font-semibold
            transition-all duration-300

            ${
              gender === "women"
                ? `
                  text-white
                  bg-gradient-to-r
                  from-[#173B7A]
                  via-[#3346A3]
                  to-[#7C3AED]

                  shadow-[0_0_18px_rgba(80,120,255,0.35)]
                `
                : `
                  bg-[#0B0F16]
                  text-gray-300
                  border-white/10
                  hover:text-white
                  hover:bg-white/5
                `
            }
          `}
        >
          Эмэгтэй
        </button>
      </div>

      {/* ================= TEAMS GRID ================= */}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
        {filtered.map((t) => (
          <div
            key={t._id}
onClick={() =>
  router.push(
    `/teams/${t._id}?name=${encodeURIComponent(
      t.name
    )}&competition=${t.competition || "vnl"}`
  )
}
            className="
              group
              cursor-pointer
              bg-linear-to-b from-gray-900 to-black
              rounded-2xl
              overflow-hidden
              shadow-lg
              hover:shadow-red-500/30
              hover:-translate-y-1
              transition
            "
          >
            {/* FLAG / LOGO AREA */}

            <div className="h-16 sm:h-20 md:h-24 w-full flex items-center justify-center bg-black relative overflow-hidden">
              <div className="relative w-16 h-16 sm:w-18 sm:h-18 md:w-20 md:h-20">
                <Image
                  src={t.flagUrl}
                  alt={t.name}
                  width={100}
                  height={100}
                  sizes="80px"
                  className="object-contain w-full h-full transition group-hover:scale-110"
                />
              </div>
            </div>

            {/* TEAM NAME */}

            <div className="text-center bg-black/80">
              <div className="text-[12px] font-bold tracking-wide text-white">
                {t.code}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}