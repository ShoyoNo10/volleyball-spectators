
// "use client";
// import { Suspense, useCallback, useEffect, useState } from "react";
// import { useSearchParams } from "next/navigation";
// import Link from "next/link";
// import {
//   ArrowLeft,
//   CheckCircle2,
//   Loader2,
//   RefreshCw,
//   ShieldCheck,
// } from "lucide-react";

// type BankLink = {
//   name?: string;
//   description?: string;
//   logo?: string;
//   link?: string;
// };
// type Invoice = {
//   invoiceId: string;
//   qrText?: string;
//   qrImage?: string;
//   url?: string;
//   urls?: BankLink[];
//   amount: number;
//   status?: string;
//   paid?: boolean;
// };
// function getGuestToken(orderId: string) {
//   try {
//     const entries = JSON.parse(
//       localStorage.getItem("volleylive_shop_guest_orders_v2") || "[]",
//     );
//     if (!Array.isArray(entries)) return "";
//     const entry = entries.find((item) => item?.orderId === orderId);
//     return typeof entry?.token === "string" ? entry.token : "";
//   } catch {
//     return "";
//   }
// }
// function BalancePaymentContent() {
//   const params = useSearchParams();
//   const token = params.get("token") || "";
//   const orderId = params.get("orderId") || "";
//   const [invoice, setInvoice] = useState<Invoice | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [checking, setChecking] = useState(false);
//   const [paid, setPaid] = useState(false);
//   const [error, setError] = useState("");
//   const createInvoice = useCallback(async () => {
//     if (!/^[a-f0-9]{64}$/.test(token) && !/^[a-f0-9]{24}$/i.test(orderId)) {
//       setError("Төлбөрийн мэдээлэл буруу байна.");
//       setLoading(false);
//       return;
//     }
//     setLoading(true);
//     setError("");
//     setInvoice(null);
//     setPaid(false);
//     try {
//       const res = await fetch("/api/shop/preorder/balance/create", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           token,
//           orderId,
//           guestToken: getGuestToken(orderId),
//         }),
//         cache: "no-store",
//       });
//       const data = await res.json();
//       if (!res.ok)
//         throw new Error(data.error || "QPay төлбөр үүсгэж чадсангүй.");
//       if (data.paid || data.status === "FULLY_PAID") setPaid(true);
//       else setInvoice(data as Invoice);
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Алдаа гарлаа.");
//     } finally {
//       setLoading(false);
//     }
//   }, [token, orderId]);
//   const checkPayment = useCallback(
//     async (silent = false) => {
//       if (!invoice?.invoiceId || paid) return;
//       if (!silent) setChecking(true);
//       try {
//         const res = await fetch("/api/shop/preorder/balance/check", {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             token,
//             orderId,
//             guestToken: getGuestToken(orderId),
//             invoiceId: invoice.invoiceId,
//           }),
//           cache: "no-store",
//         });
//         const data = await res.json();
//         if (!res.ok) throw new Error(data.error || "Төлбөр шалгаж чадсангүй.");
//         if (data.status === "FULLY_PAID") {
//           setPaid(true);
//           setError("");
//         } else if (data.status === "REVIEW_REQUIRED")
//           setError("Төлбөрийг админ шалгах шаардлагатай байна.");
//         else if (!silent) setError("Төлбөр хараахан баталгаажаагүй байна.");
//       } catch (err) {
//         if (!silent)
//           setError(
//             err instanceof Error
//               ? err.message
//               : "Төлбөр шалгахад алдаа гарлаа.",
//           );
//       } finally {
//         if (!silent) setChecking(false);
//       }
//     },
//     [invoice?.invoiceId, paid, token, orderId],
//   );
//   useEffect(() => {
//     void createInvoice();
//   }, [createInvoice]);
//   useEffect(() => {
//     if (!invoice?.invoiceId || paid) return;
//     const interval = setInterval(() => {
//       void checkPayment(true);
//     }, 5000);
//     return () => clearInterval(interval);
//   }, [invoice?.invoiceId, paid, checkPayment]);
//   return (
//     <main className="mx-auto min-h-screen max-w-md px-4 pb-24 pt-8 text-white">
//       <Link
//         href="/shop"
//         className="mb-8 inline-flex items-center gap-2 text-sm text-white/50"
//       >
//         <ArrowLeft size={17} /> Shop
//       </Link>
//       <div className="mb-7 text-center">
//         <p className="text-xs font-black tracking-[0.2em] text-violet-400">
//           VOLLEYLIVE SHOP
//         </p>
//         <h1 className="mt-3 text-2xl font-black">Үлдэгдэл төлбөр</h1>
//         <p className="mt-2 text-sm text-white/50">
//           Preorder захиалгын үлдсэн 80%
//         </p>
//       </div>
//       {loading ? (
//         <div className="rounded-2xl bg-[#1c1b29] p-10 text-center">
//           <Loader2
//             className="mx-auto mb-4 animate-spin text-violet-400"
//             size={30}
//           />
//           <p className="text-sm text-white/60">QPay төлбөр бэлдэж байна...</p>
//         </div>
//       ) : paid ? (
//         <div className="rounded-2xl bg-[#1c1b29] p-8 text-center">
//           <CheckCircle2 className="mx-auto mb-4 text-emerald-400" size={54} />
//           <h2 className="text-xl font-black">Төлбөр амжилттай!</h2>
//           <p className="mt-3 text-sm text-white/60">
//             Таны захиалгын үлдэгдэл төлбөр бүрэн төлөгдлөө.
//           </p>
//           <Link
//             href="/shop"
//             className="mt-6 inline-block rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold"
//           >
//             Дэлгүүр рүү буцах
//           </Link>
//         </div>
//       ) : (
//         <div className="space-y-4">
//           {error && (
//             <p className="rounded-xl bg-red-500/10 p-4 text-sm text-red-300">
//               {error}
//             </p>
//           )}
//           {invoice && (
//             <div className="rounded-2xl border border-white/10 bg-[#1c1b29] p-6">
//               <p className="text-center text-sm text-white/50">Төлөх дүн</p>
//               <p className="mt-2 text-center text-3xl font-black">
//                 {Number(invoice.amount).toLocaleString("mn-MN")}₮
//               </p>
//               {invoice.qrImage && (
//                 <>
//                   <div className="mx-auto mt-6 w-fit rounded-2xl bg-white p-3">
//                     <img
//                       src={`data:image/png;base64,${invoice.qrImage}`}
//                       alt="QPay QR"
//                       className="h-56 w-56"
//                     />
//                   </div>
//                   <p className="mt-5 text-center text-xs text-white/50">
//                     QPay QR кодыг банкны апп-аар уншуулна уу.
//                   </p>
//                 </>
//               )}
//               {invoice.url && (
//                 <a
//                   href={invoice.url}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="mt-5 block rounded-xl bg-violet-600 p-3.5 text-center text-sm font-black"
//                 >
//                   QPay-аар төлөх
//                 </a>
//               )}
//               {Array.isArray(invoice.urls) && invoice.urls.length > 0 && (
//                 <div className="mt-5 space-y-2">
//                   <p className="mb-3 text-xs text-white/50">
//                     Банкны апп сонгох
//                   </p>
//                   {invoice.urls
//                     .filter((bank) => bank.link)
//                     .map((bank, index) => (
//                       <a
//                         key={`${bank.name || "bank"}-${index}`}
//                         href={bank.link}
//                         className="block rounded-xl bg-[#252433] p-3 text-center text-sm font-bold"
//                       >
//                         {bank.name || "Банкны апп"}
//                       </a>
//                     ))}
//                 </div>
//               )}
//               <button
//                 type="button"
//                 disabled={checking}
//                 onClick={() => void checkPayment()}
//                 className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 p-3.5 text-sm font-bold disabled:opacity-50"
//               >
//                 {checking ? (
//                   <Loader2 size={17} className="animate-spin" />
//                 ) : (
//                   <RefreshCw size={17} />
//                 )}{" "}
//                 Төлбөр шалгах
//               </button>
//             </div>
//           )}
//           {!invoice && (
//             <button
//               type="button"
//               onClick={() => void createInvoice()}
//               className="w-full rounded-xl bg-violet-600 p-3 text-sm font-bold"
//             >
//               Дахин шалгах
//             </button>
//           )}
//           <div className="flex items-center justify-center gap-2 text-xs text-white/40">
//             <ShieldCheck size={16} /> Төлбөр QPay системээр баталгаажна.
//           </div>
//         </div>
//       )}
//     </main>
//   );
// }
// export default function BalancePaymentPage() {
//   return (
//     <Suspense
//       fallback={
//         <div className="min-h-screen bg-[#12111d] p-10 text-center text-white/60">
//           Уншиж байна...
//         </div>
//       }
//     >
//       <BalancePaymentContent />
//     </Suspense>
//   );
// }






"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, RefreshCw, ShieldCheck, CreditCard, Smartphone } from "lucide-react";

type BankLink = { name?: string; description?: string; logo?: string; link?: string };
type Invoice = { invoiceId: string; qrText?: string; qrImage?: string; url?: string; urls?: BankLink[]; amount: number; status?: string; paid?: boolean };
function getGuestToken(orderId: string) {
  try {
    const entries = JSON.parse(localStorage.getItem("volleylive_shop_guest_orders_v2") || "[]");
    if (!Array.isArray(entries)) return "";
    const entry = entries.find((item) => item?.orderId === orderId);
    return typeof entry?.token === "string" ? entry.token : "";
  } catch { return ""; }
}
function BalancePaymentContent() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const orderId = params.get("orderId") || "";
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(false);
  const createInvoice = useCallback(async () => {
    if (!/^[a-f0-9]{64}$/.test(token) && !/^[a-f0-9]{24}$/i.test(orderId)) {
      setError("Төлбөрийн мэдээлэл буруу байна."); setLoading(false); return;
    }
    setLoading(true); setError(""); setInvoice(null); setPaid(false); setBlocked(false);
    try {
      const res = await fetch("/api/shop/preorder/balance/create", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, orderId, guestToken: getGuestToken(orderId) }), cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "QPay төлбөр үүсгэж чадсангүй.");
      if (data.paid || data.status === "FULLY_PAID") setPaid(true);
      else setInvoice(data as Invoice);
    } catch (err) { setError(err instanceof Error ? err.message : "Алдаа гарлаа."); }
    finally { setLoading(false); }
  }, [token, orderId]);
  const checkPayment = useCallback(async (silent = false) => {
    if (!invoice?.invoiceId || paid || blocked) return;
    if (!silent) setChecking(true);
    try {
      const res = await fetch("/api/shop/preorder/balance/check", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, orderId, guestToken: getGuestToken(orderId), invoiceId: invoice.invoiceId }), cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Төлбөр шалгаж чадсангүй.");
      if (data.status === "FULLY_PAID") { setPaid(true); setError(""); }
      else if (data.status === "REVIEW_REQUIRED" || data.status === "CANCELLED") { setBlocked(true); setError("Төлбөрийг админ шалгах шаардлагатай байна."); }
      else if (!silent) setError("Төлбөр хараахан баталгаажаагүй байна.");
    } catch (err) { if (!silent) setError(err instanceof Error ? err.message : "Төлбөр шалгахад алдаа гарлаа."); }
    finally { if (!silent) setChecking(false); }
  }, [invoice?.invoiceId, paid, token, orderId, blocked]);
  useEffect(() => { void createInvoice(); }, [createInvoice]);
  useEffect(() => {
    if (!invoice?.invoiceId || paid || blocked) return;
    const interval = setInterval(() => { void checkPayment(true); }, 5000);
    return () => clearInterval(interval);
  }, [invoice?.invoiceId, paid, checkPayment, blocked]);
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 pb-36 pt-8 text-white">
      <Link href="/shop" className="mb-8 inline-flex items-center gap-2 text-sm text-white/50"><ArrowLeft size={17} /> Shop</Link>
      <div className="mb-7 text-center">
        <p className="text-xs font-black tracking-[0.2em] text-violet-400">VOLLEYLIVE SHOP</p>
        <h1 className="mt-3 text-2xl font-black">Үлдэгдэл төлбөр</h1>
        <p className="mt-2 text-sm text-white/50">Preorder захиалгын үлдсэн 80%</p>
      </div>
      {loading ? (
        <div className="rounded-2xl bg-[#1c1b29] p-10 text-center"><Loader2 className="mx-auto mb-4 animate-spin text-violet-400" size={30} /><p className="text-sm text-white/60">QPay төлбөр бэлдэж байна...</p></div>
      ) : paid ? (
        <div className="rounded-2xl bg-[#1c1b29] p-8 text-center"><CheckCircle2 className="mx-auto mb-4 text-emerald-400" size={54} /><h2 className="text-xl font-black">Төлбөр амжилттай!</h2><p className="mt-3 text-sm text-white/60">Таны захиалгын үлдэгдэл төлбөр бүрэн төлөгдлөө.</p><Link href="/shop" className="mt-6 inline-block rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold">Дэлгүүр рүү буцах</Link></div>
      ) : (
        <div className="space-y-4">
          {error && <p className="rounded-xl bg-red-500/10 p-4 text-sm text-red-300">{error}</p>}
          {invoice && (
            <div className="rounded-3xl border border-white/10 bg-[#1c1b29] p-5 sm:p-6">
              <div className="mb-5 rounded-2xl border border-white/10 bg-[#252433] p-5"><p className="text-center text-sm text-white/50">Үлдэгдэл төлөх дүн</p>
              <p className="mt-2 text-center text-3xl font-black">{Number(invoice.amount).toLocaleString("mn-MN")}₮</p></div>
          <div>
            <div className="mb-4 flex items-center gap-2">
              <Smartphone size={18} className="text-violet-400" />

              <h3 className="text-sm font-black">Төлбөрийн апп сонгох</h3>
            </div>

            <div className="space-y-3">
              {(invoice.urls || [])
                .filter((app) => Boolean(app.link))
                .map((app, index) => (
                  <button
                    key={`${app.name}-${index}`}
                    type="button"
                    disabled={checking || blocked}
                    onClick={() => {
                      if (app.link) {
                        window.location.href = app.link;
                      }
                    }}
                    className="group flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#252433] p-3 text-left transition hover:border-violet-500/40 hover:bg-[#302d43] disabled:opacity-40"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/5">
                      {app.logo ? (
                        <img
                          src={app.logo}
                          alt={app.name || "Банк"}
                          className="h-10 w-10 rounded-lg object-contain"
                        />
                      ) : (
                        <CreditCard size={23} className="text-violet-300" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">
                        {app.name || "Төлбөрийн апп"}
                      </p>

                      {app.description && (
                        <p className="mt-1 truncate text-[11px] text-white/40">
                          {app.description}
                        </p>
                      )}
                    </div>

                    <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-[11px] font-bold text-violet-300">
                      Нээх
                    </span>
                  </button>
                ))}

              {(invoice.urls || []).filter((app) => Boolean(app.link))
                .length === 0 && (
                <div className="rounded-xl border border-white/10 bg-white/5 p-5 text-center text-xs text-white/40">
                  Төлбөрийн апп олдсонгүй
                </div>
              )}
            </div>
          </div>

              <button type="button" disabled={checking || blocked} onClick={() => void checkPayment()} className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 text-sm font-black disabled:opacity-50">{checking ? <Loader2 size={17} className="animate-spin" /> : <RefreshCw size={17} />} Төлбөр шалгах</button>
            </div>
          )}
          {!invoice && <button type="button" onClick={() => void createInvoice()} className="w-full rounded-xl bg-violet-600 p-3 text-sm font-bold">Дахин шалгах</button>}
          <div className="flex items-center justify-center gap-2 text-xs text-white/40"><ShieldCheck size={16} /> Төлбөр QPay системээр баталгаажна.</div>
        </div>
      )}
    </main>
  );
}
export default function BalancePaymentPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#12111d] p-10 text-center text-white/60">Уншиж байна...</div>}><BalancePaymentContent /></Suspense>;
}
