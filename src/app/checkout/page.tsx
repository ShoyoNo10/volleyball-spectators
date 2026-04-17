import { Suspense } from "react";
import CheckoutClient from "./CheckoutClient";

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-black px-4 py-8 text-slate-900">
          <div className="mx-auto max-w-7xl">
            <div className="rounded-[32px] bg-white/95 p-6 shadow-2xl">
              <div className="text-lg font-semibold text-slate-600">
                Түр хүлээнэ үү...
              </div>
            </div>
          </div>
        </main>
      }
    >
      <CheckoutClient />
    </Suspense>
  );
}