
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, LayoutGrid, ShoppingCart } from "lucide-react";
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
    <nav className="fixed bottom-0 left-0 right-0 z-[60] border-t border-white/10 bg-[#171622]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-md items-center justify-around px-3 py-2">
        {links.map(({ href, label, Icon }) => {
          const active =
            href === "/shop"
              ? pathname === href
              : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={`relative flex min-w-20 flex-col items-center gap-1 rounded-xl px-4 py-2 transition ${
                active ? "bg-white/10 text-white" : "text-white/40"
              }`}
            >
              <Icon size={21} strokeWidth={active ? 2.5 : 1.8} />

              {href === "/shop/cart" && count > 0 && (
                <span className="absolute right-2 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-500 px-1 text-[9px] font-bold text-white">
                  {count}
                </span>
              )}

              <span className="text-[11px] font-semibold">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
