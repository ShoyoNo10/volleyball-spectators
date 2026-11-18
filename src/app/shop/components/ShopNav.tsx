
// "use client";

// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { ShoppingBag, LayoutGrid, ShoppingCart } from "lucide-react";
// import { useShopCart } from "./CartProvider";

// const links = [
//   { href: "/shop", label: "Бараа", Icon: ShoppingBag },
//   { href: "/shop/categories", label: "Ангилал", Icon: LayoutGrid },
//   { href: "/shop/cart", label: "Сагс", Icon: ShoppingCart },
// ];

// export default function ShopNav() {
//   const pathname = usePathname();
//   const { count } = useShopCart();

//   return (
//     <nav className="fixed bottom-0 left-0 right-0 z-[60] border-t border-white/10 bg-[#171622]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
//       <div className="mx-auto flex max-w-md items-center justify-around px-3 py-2">
//         {links.map(({ href, label, Icon }) => {
//           const active =
//             href === "/shop"
//               ? pathname === href
//               : pathname.startsWith(href);

//           return (
//             <Link
//               key={href}
//               href={href}
//               className={`relative flex min-w-20 flex-col items-center gap-1 rounded-xl px-4 py-2 transition ${
//                 active ? "bg-white/10 text-white" : "text-white/40"
//               }`}
//             >
//               <Icon size={21} strokeWidth={active ? 2.5 : 1.8} />

//               {href === "/shop/cart" && count > 0 && (
//                 <span className="absolute right-2 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-500 px-1 text-[9px] font-bold text-white">
//                   {count}
//                 </span>
//               )}

//               <span className="text-[11px] font-semibold">{label}</span>
//             </Link>
//           );
//         })}
//       </div>
//     </nav>
//   );
// }






"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  LayoutGrid,
  ShoppingCart,
} from "lucide-react";
import { useShopCart } from "./CartProvider";

const links = [
  { href: "/shop", label: "Бараа", Icon: ShoppingBag },
  { href: "/shop/categories", label: "Ангилал", Icon: LayoutGrid },
  { href: "/shop/cart", label: "Сагс", Icon: ShoppingCart },
];

export default function ShopNav() {
  const pathname = usePathname();
  const { count } = useShopCart();

  return (
    <nav
      className="
        fixed inset-x-4 bottom-[calc(12px+env(safe-area-inset-bottom))]
        z-[60] mx-auto max-w-md
        rounded-[26px]
        border border-white/[0.08]
        bg-[#191b2a]/90
        shadow-[0_12px_40px_rgba(0,0,0,0.6)]
        backdrop-blur-2xl
      "
    >
      <div className="flex items-center justify-around px-3 py-3">
        {links.map(({ href, label, Icon }) => {
          const active =
            href === "/shop"
              ? pathname === href
              : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className="group relative flex min-w-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl px-3 py-1 transition-all duration-300"
            >
              <div className="relative flex h-7 w-9 items-center justify-center">
                {active && (
                  <span className="pointer-events-none absolute inset-0 rounded-full bg-violet-500/40 blur-[14px]" />
                )}

                <Icon
                  size={23}
                  strokeWidth={active ? 2.5 : 1.8}
                  className={`relative z-10 transition-all ${
                    active
                      ? "text-[#b16cff] drop-shadow-[0_0_9px_rgba(168,85,247,0.95)]"
                      : "text-[#9295a7] group-hover:text-white"
                  }`}
                />

                {href === "/shop/cart" && count > 0 && (
                  <span className="absolute -right-2 -top-2 z-20 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-violet-500 px-1 text-[9px] font-black text-white">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </div>

              <span
                className={`text-[11px] font-medium ${
                  active
                    ? "text-[#c16cff]"
                    : "text-[#85899c]"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
