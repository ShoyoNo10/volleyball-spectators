// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useRouter, useSearchParams } from "next/navigation";

// type PaymentApp = {
//   name?: string;
//   description?: string;
//   logo?: string;
//   link?: string;
// };

// type CreateInvoiceResponse = {
//   invoiceId?: string;
//   qrText?: string;
//   qrImage?: string;
//   url?: string;
//   urls?: PaymentApp[];
//   amount?: number;
//   months?: number;
//   status?: string;
//   error?: string;
// };

// export default function CheckoutClient() {
//   const router = useRouter();
//   const searchParams = useSearchParams();

//   const months = Number(searchParams.get("months") || "1");

//   const [loading, setLoading] = useState(true);
//   const [checking, setChecking] = useState(false);
//   const [status, setStatus] = useState<"PENDING" | "PAID" | "FAILED">("PENDING");
//   const [message, setMessage] = useState("Төлбөр хүлээгдэж байна");
//   const [data, setData] = useState<CreateInvoiceResponse | null>(null);

//   const packageLabel = useMemo(() => {
//     if (months === 1) return "1 сарын эрх";
//     if (months === 6) return "6 сарын эрх";
//     if (months === 12) return "1 жилийн эрх";
//     return `${months} сарын эрх`;
//   }, [months]);

//   useEffect(() => {
//     const createInvoice = async () => {
//       try {
//         setLoading(true);

//         const res = await fetch("/api/qpay/create", {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({ months }),
//           credentials: "include",
//           cache: "no-store",
//         });

//         const result: CreateInvoiceResponse = await res.json();

//         if (!res.ok || result.error) {
//           setMessage(result.error || "Төлбөр үүсгэхэд алдаа гарлаа");
//           setStatus("FAILED");
//           return;
//         }

//         setData(result);
//         setStatus("PENDING");
//         setMessage("Төлбөр хүлээгдэж байна");
//       } catch {
//         setStatus("FAILED");
//         setMessage("Серверийн алдаа гарлаа");
//       } finally {
//         setLoading(false);
//       }
//     };

//     createInvoice();
//   }, [months]);

//   useEffect(() => {
//     if (!data?.invoiceId || status === "PAID") return;

//     const timer = setInterval(async () => {
//       try {
//         if (!data?.invoiceId) return;

//         const res = await fetch(
//           `/api/qpay/check?invoiceId=${encodeURIComponent(data.invoiceId)}`,
//           { cache: "no-store" }
//         );

//         const result = await res.json();

//         if (result?.status === "PAID") {
//           setStatus("PAID");
//           setMessage("Төлбөр амжилттай баталгаажлаа");
//           clearInterval(timer);

//           setTimeout(() => {
//             router.push("/profile");
//           }, 1200);
//         }
//       } catch {}
//     }, 5000);

//     return () => clearInterval(timer);
//   }, [data?.invoiceId, router, status, data]);

//   const handleOpenQpay = () => {
//     if (data?.url) {
//       window.location.href = data.url;
//     }
//   };

//   const handleOpenApp = (link?: string) => {
//     if (!link) return;
//     window.location.href = link;
//   };

//   const handleCheckPayment = async () => {
//     if (!data?.invoiceId || checking) return;

//     try {
//       setChecking(true);

//       const res = await fetch(
//         `/api/qpay/check?invoiceId=${encodeURIComponent(data.invoiceId)}`,
//         {
//           method: "GET",
//           cache: "no-store",
//         }
//       );

//       const result = await res.json();

//       if (result?.status === "PAID") {
//         setStatus("PAID");
//         setMessage("Төлбөр амжилттай баталгаажлаа");

//         setTimeout(() => {
//           router.push("/profile");
//         }, 1200);
//         return;
//       }

//       if (result?.status === "FAILED" || result?.status === "CANCELLED") {
//         setStatus("FAILED");
//         setMessage("Төлбөр амжилтгүй эсвэл цуцлагдсан байна");
//         return;
//       }

//       setStatus("PENDING");
//       setMessage("Төлбөр хүлээгдэж байна");
//     } catch {
//       setMessage("Төлөв шалгахад алдаа гарлаа");
//     } finally {
//       setChecking(false);
//     }
//   };

//   const badgeClass =
//     status === "PAID"
//       ? "bg-green-50 text-green-700 border-green-200"
//       : status === "FAILED"
//       ? "bg-red-50 text-red-700 border-red-200"
//       : "bg-amber-50 text-amber-700 border-amber-200";

//   const badgeText =
//     status === "PAID"
//       ? "Төлбөр амжилттай"
//       : status === "FAILED"
//       ? "Амжилтгүй"
//       : "Төлөгдөөгүй";

//   return (
//     <main className="min-h-screen w-full bg-gradient-to-b from-[#020617] via-[#020617] to-black px-3 py-4 sm:px-4  sm:py-6 lg:px-6 lg:py-8 text-slate-900">
//       <div className="mx-auto grid max-w-7xl  lg:gap-6 lg:grid-cols-[1.08fr_0.92fr]">
//         <section className=" rounded-[24px] sm:rounded-[28px] border-gray lg:rounded-[32px] bg-gray-900  p-4 sm:p-5 lg:p-6 shadow-2xl">
//           <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-start sm:justify-between">
//             <div className="min-w-0">
//               <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
//                 Төлбөр төлөх
//               </h1>
//               <p className="mt-1 text-xs text-slate-400 sm:text-sm">
//                 Багц: {packageLabel}
//                 {typeof data?.amount === "number"
//                   ? ` • ${data.amount.toLocaleString()}₮`
//                   : ""}
//               </p>
//             </div>

//             <div
//               className={`inline-flex w-fit items-center rounded-full border px-4 py-1.5 text-sm font-bold sm:px-5 sm:py-2 sm:text-base ${badgeClass}`}
//             >
//               {badgeText}
//             </div>
//           </div>

//           <div className="mt-4 space-y-3 sm:mt-5 sm:space-y-4 lg:mt-6">
//             <button
//               onClick={handleCheckPayment}
//               disabled={!data?.invoiceId || checking}
//               className="w-full rounded-[16px] sm:rounded-[18px] lg:rounded-[20px] border border-slate-200 bg-white px-4 py-3.5 text-base font-bold text-slate-900 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:px-6 sm:py-4 sm:text-lg lg:py-5 lg:text-xl"
//             >
//               {checking ? "Шалгаж байна..." : "Төлөв шалгах"}
//             </button>
// {/* 
//             <div className="rounded-[14px] sm:rounded-[16px] lg:rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:px-5 sm:py-4 sm:text-base lg:text-lg">
//               {message}
//             </div> */}
//           </div>
//         </section>

//         <aside className="rounded-[24px] sm:rounded-[28px] lg:rounded-[32px] bg-gradient-to-b from-[#020617] via-[#020617] to-black p-4 sm:p-5 lg:p-6 shadow-2xl">
//           <div className="mb-4 sm:mb-5 lg:mb-6">
//             {/* <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
//               Бусад төлбөрийн сувгууд
//             </h2>
//             <p className="mt-1.5 text-sm text-slate-500 sm:mt-2 sm:text-base">
//               Доорх аппуудын аль нэгээр төлөх боломжтой
//             </p> */}
//           </div>

//           <div className="space-y-3 sm:space-y-4">
//             {(data?.urls || []).map((app, index) => (
//               <button
//                 key={`${app.name || "app"}-${index}`}
//                 onClick={() => handleOpenApp(app.link)}
//                 className="flex w-full items-center gap-3 rounded-[18px] sm:gap-4 sm:rounded-[20px] lg:rounded-[22px]  bg-gray-900 px-3 py-3 text-left transition hover:bg-slate-100 sm:px-4 sm:py-4"
//               >
//                 <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-900 shadow-sm sm:h-14 sm:w-14 sm:rounded-2xl lg:h-16 lg:w-16">
//                   {app.logo ? (
//                     <img
//                       src={app.logo}
//                       alt={app.name || "bank"}
//                       className="h-8 w-8 rounded-lg object-contain sm:h-9 sm:w-9 lg:h-11 lg:w-11"
//                     />
//                   ) : (
//                     <div className="text-[10px] text-slate-400 sm:text-xs">logo</div>
//                   )}
//                 </div>

//                 <div className="min-w-0 flex-1">
//                   <div className="truncate text-base font-bold leading-tight text-white sm:text-lg lg:text-2xl">
//                     {app.name || "Төлбөрийн апп"}
//                   </div>
//                   <div className="mt-0.5 truncate text-sm text-slate-500 sm:text-[15px] lg:text-lg">
//                     {app.description || ""}
//                   </div>
//                 </div>
//               </button>
//             ))}
//           </div>
//         </aside>
//       </div>
//     </main>
//   );
// }








"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock3,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

type PaymentApp = {
  name?: string;
  description?: string;
  logo?: string;
  link?: string;
};

type CreateInvoiceResponse = {
  invoiceId?: string;
  qrText?: string;
  qrImage?: string;
  url?: string;
  urls?: PaymentApp[];
  amount?: number;
  months?: number;
  status?: string;
  error?: string;
};

export default function CheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const months = Number(searchParams.get("months") || "1");

  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const [status, setStatus] = useState<"PENDING" | "PAID" | "FAILED">(
    "PENDING"
  );

  const [message, setMessage] = useState("Төлбөр хүлээгдэж байна");

  const [data, setData] = useState<CreateInvoiceResponse | null>(null);

  const packageLabel = useMemo(() => {
    if (months === 1) return "1 сарын эрх";
    if (months === 6) return "6 сарын эрх";
    if (months === 12) return "1 жилийн эрх";

    return `${months} сарын эрх`;
  }, [months]);

  useEffect(() => {
    const createInvoice = async () => {
      try {
        setLoading(true);

        const res = await fetch("/api/qpay/create", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ months }),
          credentials: "include",
          cache: "no-store",
        });

        const result: CreateInvoiceResponse = await res.json();

        if (!res.ok || result.error) {
          setMessage(result.error || "Төлбөр үүсгэхэд алдаа гарлаа");
          setStatus("FAILED");
          return;
        }

        setData(result);
        setStatus("PENDING");
        setMessage("Төлбөр хүлээгдэж байна");
      } catch {
        setStatus("FAILED");
        setMessage("Серверийн алдаа гарлаа");
      } finally {
        setLoading(false);
      }
    };

    createInvoice();
  }, [months]);

  useEffect(() => {
    if (!data?.invoiceId || status === "PAID") return;

    const timer = setInterval(async () => {
      try {
        if (!data?.invoiceId) return;

        const res = await fetch(
          `/api/qpay/check?invoiceId=${encodeURIComponent(
            data.invoiceId
          )}`,
          {
            cache: "no-store",
          }
        );

        const result = await res.json();

        if (result?.status === "PAID") {
          setStatus("PAID");
          setMessage("Төлбөр амжилттай баталгаажлаа");

          clearInterval(timer);

          setTimeout(() => {
            router.push("/profile");
          }, 1200);
        }
      } catch {}
    }, 5000);

    return () => clearInterval(timer);
  }, [data?.invoiceId, router, status]);

  const handleOpenApp = (link?: string) => {
    if (!link) return;

    window.location.href = link;
  };

  const handleCheckPayment = async () => {
    if (!data?.invoiceId || checking) return;

    try {
      setChecking(true);

      const res = await fetch(
        `/api/qpay/check?invoiceId=${encodeURIComponent(
          data.invoiceId
        )}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const result = await res.json();

      if (result?.status === "PAID") {
        setStatus("PAID");
        setMessage("Төлбөр амжилттай баталгаажлаа");

        setTimeout(() => {
          router.push("/profile");
        }, 1200);

        return;
      }

      if (
        result?.status === "FAILED" ||
        result?.status === "CANCELLED"
      ) {
        setStatus("FAILED");
        setMessage("Төлбөр амжилтгүй эсвэл цуцлагдсан байна");
        return;
      }

      setStatus("PENDING");
      setMessage("Төлбөр хүлээгдэж байна");
    } catch {
      setMessage("Төлөв шалгахад алдаа гарлаа");
    } finally {
      setChecking(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white px-4 pt-4 pb-28">
      <div className="mx-auto w-full max-w-[430px]">
        <div
          className="
            relative
            overflow-hidden
            rounded-[28px]
            border border-white/10
            bg-[#12111d]
            px-4
            pt-5
            pb-5
            shadow-[0_30px_80px_rgba(0,0,0,0.7)]
          "
        >
          {/* glow */}
          <div
            className="
              pointer-events-none
              absolute
              -top-24
              left-1/2
              h-[220px]
              w-[380px]
              -translate-x-1/2
              rounded-full
              bg-violet-600/10
              blur-[80px]
            "
          />

          {/* header */}
          <div className="relative">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span
                    className="
                      h-2
                      w-2
                      rounded-full
                      bg-violet-500
                      shadow-[0_0_12px_rgba(139,92,246,0.9)]
                    "
                  />

                  <span className="text-[10px] font-bold tracking-[0.28em] text-violet-300/80">
                    VOLLEYLIVE
                  </span>
                </div>

                <h1 className="text-[24px] font-extrabold leading-[1.15] tracking-tight">
                  Төлбөр төлөх
                </h1>

                <p className="mt-2 max-w-[290px] text-[13px] leading-5 text-gray-400">
                  Банкны апп-аа сонгоод QPay төлбөрөө хийнэ үү
                </p>
              </div>

              <button
                onClick={() => router.back()}
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  border border-white/10
                  bg-white/[0.04]
                  text-gray-400
                  transition
                  hover:bg-white/[0.08]
                  hover:text-white
                "
              >
                <ArrowLeft size={18} />
              </button>
            </div>

            {/* steps */}
            <div className="mt-6 flex items-center">
              <div className="flex items-center gap-2 opacity-50">
                <div
                  className="
                    flex
                    h-7
                    w-7
                    items-center
                    justify-center
                    rounded-full
                    bg-white/10
                    text-xs
                    font-bold
                  "
                >
                  <Check size={14} />
                </div>

                <span className="text-xs font-semibold">
                  Багц
                </span>
              </div>

              <div className="mx-3 h-px flex-1 bg-violet-500/20" />

              <div className="flex items-center gap-2">
                <div
                  className="
                    flex
                    h-7
                    w-7
                    items-center
                    justify-center
                    rounded-full
                    bg-violet-600
                    text-xs
                    font-bold
                    shadow-[0_0_20px_rgba(124,58,237,0.6)]
                  "
                >
                  2
                </div>

                <span className="text-xs font-semibold text-white">
                  Төлбөр
                </span>
              </div>
            </div>
          </div>

          {/* selected package */}
          <div
            className="
              relative
              mt-6
              rounded-[20px]
              border border-white/10
              bg-gradient-to-br
              from-[#191820]
              to-[#111018]
              px-4
              py-4
            "
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] text-gray-500">
                  Сонгосон багц
                </div>

                <div className="mt-1 text-[16px] font-bold">
                  {packageLabel}
                </div>
              </div>

              <div className="text-right">
                <div className="text-[11px] text-gray-500">
                  Нийт төлбөр
                </div>

                <div className="mt-1 text-[22px] font-black tracking-tight text-white">
                  {typeof data?.amount === "number"
                    ? `${data.amount.toLocaleString()}₮`
                    : loading
                    ? "..."
                    : "-"}
                </div>
              </div>
            </div>
          </div>

          {/* status */}
          <div
            className={`
              relative
              mt-3
              flex
              items-center
              gap-3
              rounded-[18px]
              border
              px-4
              py-3

              ${
                status === "PAID"
                  ? `
                    border-emerald-500/20
                    bg-emerald-500/[0.07]
                  `
                  : status === "FAILED"
                  ? `
                    border-red-500/20
                    bg-red-500/[0.07]
                  `
                  : `
                    border-amber-500/20
                    bg-amber-500/[0.07]
                  `
              }
            `}
          >
            <div
              className={`
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl

                ${
                  status === "PAID"
                    ? "bg-emerald-500/15 text-emerald-400"
                    : status === "FAILED"
                    ? "bg-red-500/15 text-red-400"
                    : "bg-amber-500/15 text-amber-400"
                }
              `}
            >
              {status === "PAID" ? (
                <Check size={18} />
              ) : (
                <Clock3 size={18} />
              )}
            </div>

            <div>
              <div className="text-[13px] font-bold">
                {status === "PAID"
                  ? "Төлбөр амжилттай"
                  : status === "FAILED"
                  ? "Төлбөр амжилтгүй"
                  : "Төлбөр хүлээгдэж байна"}
              </div>

              <div className="mt-0.5 text-[11px] text-gray-500">
                {message}
              </div>
            </div>
            
          </div>

                    <button
            onClick={handleCheckPayment}
            disabled={!data?.invoiceId || checking}
            className="
              relative
              mt-5
              w-full
              rounded-[16px]
              bg-gradient-to-r
              from-violet-600
              to-fuchsia-600
              px-4
              py-3.5
              text-[14px]
              font-extrabold
              text-white
              shadow-[0_0_25px_rgba(139,92,246,0.28)]
              transition-all
              hover:from-violet-500
              hover:to-fuchsia-500
              active:scale-[0.985]
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            {checking ? "Шалгаж байна..." : "Төлбөр шалгах"}
          </button>

          {/* bank apps */}
          <div className="relative mt-5">
            <div className="mb-3 flex items-center gap-2">
              <Smartphone size={16} className="text-violet-400" />

              <h2 className="text-[14px] font-bold">
                Төлбөрийн апп сонгох
              </h2>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="
                      h-[72px]
                      animate-pulse
                      rounded-[18px]
                      border border-white/5
                      bg-white/[0.04]
                    "
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {(data?.urls || []).map((app, index) => (
                  <button
                    key={`${app.name || "app"}-${index}`}
                    onClick={() => handleOpenApp(app.link)}
                    className="
                      group
                      flex
                      w-full
                      items-center
                      gap-3
                      rounded-[18px]
                      border border-white/[0.07]
                      bg-gradient-to-r
                      from-[#181720]
                      to-[#111018]
                      px-3
                      py-3
                      text-left
                      transition-all
                      duration-200
                      hover:border-violet-500/30
                      hover:bg-white/[0.04]
                      active:scale-[0.985]
                    "
                  >
                    <div
                      className="
                        flex
                        h-12
                        w-12
                        shrink-0
                        items-center
                        justify-center
                        overflow-hidden
                        rounded-[14px]
                        border border-white/[0.07]
                        bg-white/[0.04]
                      "
                    >
                      {app.logo ? (
                        <img
                          src={app.logo}
                          alt={app.name || "bank"}
                          className="h-9 w-9 rounded-lg object-contain"
                        />
                      ) : (
                        <span className="text-[10px] text-gray-500">
                          logo
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] font-bold text-white">
                        {app.name || "Төлбөрийн апп"}
                      </div>

                      {app.description && (
                        <div className="mt-1 truncate text-[11px] text-gray-500">
                          {app.description}
                        </div>
                      )}
                    </div>

                    <div
                      className="
                        rounded-xl
                        border border-violet-500/15
                        bg-violet-500/10
                        px-3
                        py-1.5
                        text-[10px]
                        font-bold
                        text-violet-300
                        transition
                        group-hover:bg-violet-500/20
                      "
                    >
                      Нээх
                    </div>
                  </button>
                ))}

                {!loading && (data?.urls || []).length === 0 && (
                  <div
                    className="
                      rounded-[18px]
                      border border-white/[0.07]
                      bg-white/[0.03]
                      px-4
                      py-5
                      text-center
                      text-[12px]
                      text-gray-500
                    "
                  >
                    Төлбөрийн апп олдсонгүй
                  </div>
                )}
              </div>
            )}
          </div>

          {/* check payment */}


          {/* security */}
          <div className="relative mt-4 flex items-center justify-center gap-2">
            <ShieldCheck size={13} className="text-gray-600" />

            <p className="text-[10px] text-gray-600">
              Төлбөр QPay системээр аюулгүй хийгдэнэ
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}