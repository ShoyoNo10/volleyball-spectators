// "use client";

// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { House, Play, Gem } from "lucide-react";

// const items = [
//   { href: "/news", label: "Нүүр", Icon: House },
//   { href: "/live", label: "Шууд үзэх", Icon: Play },
//   { href: "/packages", label: "Pro эрх", Icon: Gem },
// ];

// export default function Footer() {
//   const pathname = usePathname();

//   return (
//     <footer
//       className="
//         fixed
//         bottom-0
//         left-0
//         right-0
//         z-50
//         bg-black
//         border-t
//         border-gray-700
//       "
//     >
//       <div className="max-w-md mx-auto flex justify-around py-2">
//         {items.map(({ href, label, Icon }) => {
//           const active = pathname === href;

//           return (
//             <Link
//               key={href}
//               href={href}
//               className={`
//                 flex flex-col items-center
//                 gap-0.5
//                 px-3 py-1
//                 text-xs
//                 transition
//                 ${active ? "text-white" : "text-gray-400 hover:text-white"}
//               `}
//               onClick={(e) => e.stopPropagation()}
//             >
//               <Icon size={18} />
//               <span>{label}</span>
//             </Link>
//           );
//         })}
//       </div>
//     </footer>
//   );
// }

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Play, Gem, ShoppingCart  } from "lucide-react";

const items = [
  { href: "/news", label: "Нүүр", Icon: House },
  { href: "/live", label: "Шууд үзэх", Icon: Play },
  { href: "/packages", label: "Pro эрх", Icon: Gem },
   { href: "/shop", label: "Дэлгүүр", Icon: ShoppingCart },
];

export default function Footer() {
  const pathname = usePathname();

  return (
    <footer
      className="
        fixed bottom-3 left-0 right-0 z-50
        px-4
      "
    >
      <div
        className="
          mx-auto flex w-full max-w-md
          items-center justify-around
          rounded-full
          border border-white/25
          bg-black/65
          p-1.5
          shadow-[0_8px_32px_rgba(0,0,0,0.45)]
          backdrop-blur-xl
          backdrop-saturate-150
        "
      >
        {items.map(({ href, label, Icon }) => {
          const active = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              onClick={(e) => e.stopPropagation()}
              className={`
                relative flex min-w-0 flex-1
                flex-col items-center justify-center
                gap-1
                rounded-full
                px-2 py-2.5
                transition-all duration-300
                ${
                  active
                    ? "bg-white/20 text-white shadow-inner"
                    : "text-white/65 hover:bg-white/10 hover:text-white"
                }
              `}
            >
              <Icon
                size={21}
                strokeWidth={active ? 2.7 : 2.2}
                fill={active && href === "/news" ? "currentColor" : "none"}
                className="transition-all duration-300"
              />

              <span
                className={`
                  whitespace-nowrap
                  text-[10px] leading-none
                  transition-all duration-300
                  ${active ? "font-bold" : "font-medium"}
                `}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </footer>
  );
}
