
import type { ReactNode } from "react";
import { CartProvider } from "./components/CartProvider";
import ShopNav from "./components/ShopNav";

export default function ShopLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <CartProvider>
      <div className="min-h-screen bg-[#12111d] text-white">
        {children}
        <ShopNav />
      </div>
    </CartProvider>
  );
}
