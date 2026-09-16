// "use client";

// import Link from "next/link";
// import { usePathname } from "next/navigation";

// type Item = {
//   href: string;
//   label: string;
// };

// const items: Item[] = [
//   { href: "/news", label: "Мэдээ" },
//   { href: "/teams", label: "Багууд" },
//   { href: "/schedule", label: "Хуваарь" },
//   { href: "/statistics", label: "Статистик" },
//   { href: "/standings", label: "Хүснэгт" },
// ];

// export default function Navbar2() {
//   const pathname = usePathname();

//   return (
//     <div className="w-full flex justify-center py-3">
//       <nav
//         className="
//           bg-black
//           border border-gray-700
//           rounded-full
//           shadow-lg
//           px-2
//           py-2
//           w-full
//           max-w-3xl
//         "
//       >
//         {/* MOBILE GRID 5 COLUMNS, DESKTOP FLEX */}
//         <div
//           className="
//             grid
//             grid-cols-5
//             gap-1
//     md:grid
//     md:grid-cols-5
//     md:gap-0
//     md:justify-between
//           "
//         >
//           {items.map((item) => {
//             const active = pathname === item.href;

//             return (
//               <Link
//                 key={item.href}
//                 href={item.href}
//                 className={`
//     text-center
//     px-1.5
//     py-1.5
//     rounded-full
//     text-[11px]
//     md:text-base
//     font-medium
//     transition
//     truncate
//     ${
//       active
//         ? `
//       text-white
//       bg-gradient-to-r from-[#173B7A] via-[#3346A3] to-[#7C3AED]
      
//       shadow-[0_0_18px_rgba(80,120,255,0.35)]
//     `
//         : `
//       text-gray-300
//       bg-transparent
//       border-transparent
//       hover:text-white
//       hover:bg-white/5
//     `
//     }
//   `}
//                 title={item.label}
//               >
//                 {item.label}
//               </Link>
//             );
//           })}
//         </div>
//       </nav>
//     </div>
//   );
// }




"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Newspaper,
  Users,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Trophy,
  LucideIcon,
} from "lucide-react";

type Item = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const items: Item[] = [
  {
    href: "/news",
    label: "Мэдээ",
    icon: Newspaper,
  },
  {
    href: "/teams",
    label: "Багууд",
    icon: Users,
  },
  {
    href: "/schedule",
    label: "Хуваарь",
    icon: CalendarDays,
  },
  {
    href: "/statistics",
    label: "Статистик",
    icon: ChartNoAxesColumnIncreasing,
  },
  {
    href: "/standings",
    label: "Хүснэгт",
    icon: Trophy,
  },
];

export default function Navbar2() {
  const pathname = usePathname();

  return (
    <div className="w-full flex justify-center px-3 py-3">
      <nav
        className="
          w-full
          max-w-3xl
          rounded-[28px]

          bg-[#151515]/95
          backdrop-blur-xl

          border
          border-white/10

          p-1.5

          shadow-[0_8px_30px_rgba(0,0,0,0.35)]
        "
      >
        <div className="grid grid-cols-5 gap-1.5">
          {items.map((item) => {
            const active =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  relative
                  group

                  min-w-0
                  h-[58px]
                  md:h-[68px]

                  flex
                  flex-col
                  items-center
                  justify-center
                  gap-1

                  rounded-[21px]

                  border

                  transition-all
                  duration-300
                  ease-out

                  active:scale-[0.94]

                  ${
                    active
                      ? `
                        bg-purple-500/10
                        border-purple-500/30
                        text-white

                        shadow-[
                          inset_0_0_20px_rgba(239,68,68,0.06),
                          0_4px_15px_rgba(0,0,0,0.25)
                        ]
                      `
                      : `
                        bg-[#191919]
                        border-white/[0.08]
                        text-white/45

                        hover:bg-[#202020]
                        hover:border-white/15
                        hover:text-white/80
                      `
                  }
                `}
              >
                {/* ICON */}
                <Icon
                  strokeWidth={active ? 2.4 : 2}
                  className={`
                    w-[18px]
                    h-[18px]
                    md:w-[22px]
                    md:h-[22px]

                    transition-all
                    duration-300

                    ${
                      active
                        ? `
                          text-purple-500
                          scale-110
                          drop-shadow-[0_0_7px_rgba(239,68,68,0.5)]
                        `
                        : `
                          text-white/40
                          group-hover:text-white/70
                        `
                    }
                  `}
                />

                {/* TEXT */}
                <span
                  className={`
                    max-w-full
                    px-1

                    truncate

                    text-[9px]
                    sm:text-[10px]
                    md:text-xs

                    font-medium

                    transition-colors
                    duration-300

                    ${
                      active
                        ? "text-white"
                        : "text-white/45 group-hover:text-white/70"
                    }
                  `}
                >
                  {item.label}
                </span>

                {/* ACTIVE BOTTOM GLOW */}
                <span
                  className={`
                    absolute
                    bottom-[5px]
                    left-1/2
                    -translate-x-1/2

                    w-5
                    h-[2px]
                    rounded-full

                    bg-purple-500

                    transition-all
                    duration-300

                    ${
                      active
                        ? `
                          opacity-70
                          shadow-[0_0_8px_rgba(239,68,68,0.8)]
                        `
                        : `
                          opacity-0
                          w-0
                        `
                    }
                  `}
                />
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}