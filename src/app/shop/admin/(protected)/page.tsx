
// "use client";

// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import {
//   ShoppingBag,
//   LayoutGrid,
//   Package,
//   Truck,
//   LogOut,
//   ArrowUpRight,
// } from "lucide-react";

// const menus = [
//   {
//     href: "/shop/admin/products",
//     label: "Бараанууд",
//     desc: "Бараа нэмэх, засах, зураг, үнэ, үлдэгдэл",
//     Icon: Package,
//   },
//   {
//     href: "/shop/admin/categories",
//     label: "Ангиллууд",
//     desc: "Барааны ангилал нэмэх, засах",
//     Icon: LayoutGrid,
//   },
//   {
//     href: "/shop/admin/deliveries",
//     label: "Захиалга, хүргэлт",
//     desc: "QPay төлбөр, захиалга, хүргэлтийн төлөв",
//     Icon: Truck,
//   },
// ];

// export default function ShopAdminDashboard() {
//   const router = useRouter();

//   async function logout() {
//     await fetch("/api/shop/admin/auth", {
//       method: "DELETE",
//     });
//     router.replace("/shop/admin/login");
//     router.refresh();
//   }

//   return (
//     <main className="mx-auto min-h-screen max-w-4xl px-4 pb-36 pt-8">
//       <div className="mb-9 flex items-center justify-between">
//         <div>
//           <p className="mb-2 text-[10px] font-black tracking-widest text-violet-400">
//             VOLLEYLIVE SHOP
//           </p>
//           <h1 className="text-3xl font-black">Admin Panel</h1>
//         </div>

//         <button
//           onClick={logout}
//           className="rounded-xl border border-white/10 bg-white/5 p-3 text-white/60"
//           aria-label="Гарах"
//         >
//           <LogOut size={20} />
//         </button>
//       </div>

//       <div className="mb-7 rounded-2xl border border-violet-400/15 bg-violet-500/10 p-5">
//         <div className="flex items-center gap-3">
//           <ShoppingBag size={26} className="text-violet-300" />
//           <div>
//             <h2 className="font-black">Shop Management</h2>
//             <p className="mt-1 text-xs text-white/40">
//               Дэлгүүрийн удирдлагын систем
//             </p>
//           </div>
//         </div>
//       </div>

//       <div className="grid gap-3 sm:grid-cols-2">
//         {menus.map(({ href, label, desc, Icon }) => (
//           <Link
//             key={href}
//             href={href}
//             className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#1c1b29] p-5 transition hover:border-violet-400/30"
//           >
//             <div className="rounded-xl bg-[#302d43] p-3 text-violet-300">
//               <Icon size={24} />
//             </div>

//             <div className="min-w-0 flex-1">
//               <h3 className="text-sm font-black">{label}</h3>
//               <p className="mt-1 text-xs leading-5 text-white/40">
//                 {desc}
//               </p>
//             </div>

//             <ArrowUpRight size={19} className="text-white/30" />
//           </Link>
//         ))}
//       </div>

//       <Link
//         href="/shop"
//         className="mt-8 inline-flex items-center gap-2 text-xs font-semibold text-white/40 hover:text-white"
//       >
//         <ShoppingBag size={16} />
//         Дэлгүүр харах
//       </Link>
//     </main>
//   );
// }






"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  LayoutGrid,
  Package,
  Truck,
  LogOut,
  ArrowUpRight,
  Tags,
  ClipboardList,
} from "lucide-react";

const menus = [
  {
    href: "/shop/admin/products",
    label: "Бараанууд",
    desc: "Бараа нэмэх, засах, зураг, үнэ, үлдэгдэл, Preorder",
    Icon: Package,
  },
  {
    href: "/shop/admin/brands",
    label: "Брэндүүд",
    desc: "Mizuno зэрэг брэнд нэмэх, зураг оруулах, засах",
    Icon: Tags,
  },
  {
    href: "/shop/admin/categories",
    label: "Ангиллууд",
    desc: "Гутал, өмд, бөмбөг зэрэг ангилал нэмэх, засах",
    Icon: LayoutGrid,
  },
  {
    href: "/shop/admin/preorders",
    label: "Preorder захиалгууд",
    desc: "50% урьдчилгаа, барааны төлөв, үлдэгдэл төлбөрийн холбоос",
    Icon: ClipboardList,
  },
  {
    href: "/shop/admin/deliveries",
    label: "Захиалга, хүргэлт",
    desc: "Энгийн болон Preorder захиалга, хүргэлтийн төлөв",
    Icon: Truck,
  },
];

export default function ShopAdminDashboard() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/shop/admin/auth", {
      method: "DELETE",
    });

    router.replace("/shop/admin/login");
    router.refresh();
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 pb-36 pt-8">
      <div className="mb-9 flex items-center justify-between">
        <div>
          <p className="mb-2 text-[10px] font-black tracking-widest text-violet-400">
            VOLLEYLIVE SHOP
          </p>
          <h1 className="text-3xl font-black">
            Admin Panel
          </h1>
        </div>

        <button
          type="button"
          onClick={logout}
          className="rounded-xl border border-white/10 bg-white/5 p-3 text-white/60"
          aria-label="Гарах"
        >
          <LogOut size={20} />
        </button>
      </div>

      <div className="mb-7 rounded-2xl border border-violet-400/15 bg-violet-500/10 p-5">
        <div className="flex items-center gap-3">
          <ShoppingBag
            size={26}
            className="text-violet-300"
          />

          <div>
            <h2 className="font-black">
              Shop Management
            </h2>
            <p className="mt-1 text-xs text-white/40">
              Дэлгүүрийн удирдлагын систем
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {menus.map(({ href, label, desc, Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#1c1b29] p-5 transition hover:border-violet-400/30"
          >
            <div className="rounded-xl bg-[#302d43] p-3 text-violet-300">
              <Icon size={24} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-black">
                {label}
              </h3>

              <p className="mt-1 text-xs leading-5 text-white/40">
                {desc}
              </p>
            </div>

            <ArrowUpRight
              size={19}
              className="shrink-0 text-white/30"
            />
          </Link>
        ))}
      </div>

      <Link
        href="/shop"
        className="mt-8 inline-flex items-center gap-2 text-xs font-semibold text-white/40 hover:text-white"
      >
        <ShoppingBag size={16} />
        Дэлгүүр харах
      </Link>
    </main>
  );
}
