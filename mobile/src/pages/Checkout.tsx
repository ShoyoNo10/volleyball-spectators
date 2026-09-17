// import { useEffect, useMemo, useState } from "react";
// import { useNavigate, useSearchParams } from "react-router-dom";

// import { apiUrl } from "../lib/api";
// import { authHeaders } from "../lib/auth";
// import { getDeviceId } from "../lib/device";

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

// type PaymentStatus =
//   | "PENDING"
//   | "PAID"
//   | "FAILED";

// export default function CheckoutPage() {
//   const navigate = useNavigate();
//   const [searchParams] = useSearchParams();

//   const months = Number(
//     searchParams.get("months") || "1",
//   );

//   const [loading, setLoading] =
//     useState(true);

//   const [checking, setChecking] =
//     useState(false);

//   const [status, setStatus] =
//     useState<PaymentStatus>("PENDING");

//   const [message, setMessage] =
//     useState(
//       "Төлбөр хүлээгдэж байна",
//     );

//   const [data, setData] =
//     useState<CreateInvoiceResponse | null>(
//       null,
//     );

//   const packageLabel = useMemo(() => {
//     if (months === 1) {
//       return "1 сарын эрх";
//     }

//     if (months === 6) {
//       return "6 сарын эрх";
//     }

//     if (months === 12) {
//       return "1 жилийн эрх";
//     }

//     return `${months} сарын эрх`;
//   }, [months]);

//   /* ================= CREATE INVOICE ================= */

//   useEffect(() => {
//     const createInvoice = async () => {
//       try {
//         setLoading(true);

//         const deviceId =
//           getDeviceId();

//         const res = await fetch(
//           apiUrl("/api/qpay/create"),
//           {
//             method: "POST",

//             headers: {
//               "Content-Type":
//                 "application/json",

//               "x-client":
//                 "mobile",

//               "x-device-id":
//                 deviceId,

//               ...authHeaders(),
//             },

//             body: JSON.stringify({
//               months,
//             }),

//             cache: "no-store",
//           },
//         );

//         const result: CreateInvoiceResponse =
//           await res.json();

//         if (
//           !res.ok ||
//           result.error
//         ) {
//           setMessage(
//             result.error ||
//               "Төлбөр үүсгэхэд алдаа гарлаа",
//           );

//           setStatus("FAILED");
//           return;
//         }

//         setData(result);

//         setStatus("PENDING");

//         setMessage(
//           "Төлбөр хүлээгдэж байна",
//         );
//       } catch (error) {
//         console.error(
//           "QPay create error:",
//           error,
//         );

//         setStatus("FAILED");

//         setMessage(
//           "Серверийн алдаа гарлаа",
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//     createInvoice();
//   }, [months]);

//   /* ================= AUTO CHECK ================= */

//   useEffect(() => {
//     if (
//       !data?.invoiceId ||
//       status === "PAID"
//     ) {
//       return;
//     }

//     const timer = window.setInterval(
//       async () => {
//         try {
//           const deviceId =
//             getDeviceId();

//           const res = await fetch(
//             apiUrl(
//               `/api/qpay/check?invoiceId=${encodeURIComponent(
//                 data.invoiceId!,
//               )}`,
//             ),
//             {
//               method: "GET",

//               cache: "no-store",

//               headers: {
//                 "x-client":
//                   "mobile",

//                 "x-device-id":
//                   deviceId,

//                 ...authHeaders(),
//               },
//             },
//           );

//           const result =
//             await res.json();

//           if (
//             result?.status ===
//             "PAID"
//           ) {
//             setStatus("PAID");

//             setMessage(
//               "Төлбөр амжилттай баталгаажлаа",
//             );

//             window.clearInterval(
//               timer,
//             );

//             sessionStorage.removeItem(
//               "me_cache",
//             );

//             sessionStorage.removeItem(
//               "me_cache_at",
//             );

//             window.dispatchEvent(
//               new Event(
//                 "auth-changed",
//               ),
//             );

//             window.setTimeout(
//               () => {
//                 navigate(
//                   "/packages",
//                   {
//                     replace:
//                       true,
//                   },
//                 );
//               },
//               1200,
//             );
//           }
//         } catch (error) {
//           console.error(
//             "QPay auto check:",
//             error,
//           );
//         }
//       },
//       5000,
//     );

//     return () =>
//       window.clearInterval(timer);
//   }, [
//     data?.invoiceId,
//     status,
//     navigate,
//   ]);

//   /* ================= OPEN QPAY ================= */

// //   const handleOpenQpay = () => {
// //     if (!data?.url) return;

// //     window.location.href =
// //       data.url;
// //   };

//   const handleOpenApp = (
//     link?: string,
//   ) => {
//     if (!link) return;

//     /*
//      * Browser dev дээр window.location.href.
//      * Android/iOS native build дээр дараа нь
//      * deep-link handling сайжруулж болно.
//      */
//     window.location.href = link;
//   };

//   /* ================= MANUAL CHECK ================= */

//   const handleCheckPayment =
//     async () => {
//       if (
//         !data?.invoiceId ||
//         checking
//       ) {
//         return;
//       }

//       try {
//         setChecking(true);

//         const deviceId =
//           getDeviceId();

//         const res = await fetch(
//           apiUrl(
//             `/api/qpay/check?invoiceId=${encodeURIComponent(
//               data.invoiceId,
//             )}`,
//           ),
//           {
//             method: "GET",

//             cache: "no-store",

//             headers: {
//               "x-client":
//                 "mobile",

//               "x-device-id":
//                 deviceId,

//               ...authHeaders(),
//             },
//           },
//         );

//         const result =
//           await res.json();

//         if (
//           result?.status === "PAID"
//         ) {
//           setStatus("PAID");

//           setMessage(
//             "Төлбөр амжилттай баталгаажлаа",
//           );

//           sessionStorage.removeItem(
//             "me_cache",
//           );

//           sessionStorage.removeItem(
//             "me_cache_at",
//           );

//           window.dispatchEvent(
//             new Event(
//               "auth-changed",
//             ),
//           );

//           window.setTimeout(
//             () => {
//               navigate(
//                 "/packages",
//                 {
//                   replace: true,
//                 },
//               );
//             },
//             1200,
//           );

//           return;
//         }

//         if (
//           result?.status ===
//             "FAILED" ||
//           result?.status ===
//             "CANCELLED"
//         ) {
//           setStatus("FAILED");

//           setMessage(
//             "Төлбөр амжилтгүй эсвэл цуцлагдсан байна",
//           );

//           return;
//         }

//         setStatus("PENDING");

//         setMessage(
//           "Төлбөр хүлээгдэж байна",
//         );
//       } catch (error) {
//         console.error(
//           "QPay check error:",
//           error,
//         );

//         setMessage(
//           "Төлөв шалгахад алдаа гарлаа",
//         );
//       } finally {
//         setChecking(false);
//       }
//     };

//   const badgeClass =
//     status === "PAID"
//       ? "bg-green-50 text-green-700 border-green-200"
//       : status === "FAILED"
//         ? "bg-red-50 text-red-700 border-red-200"
//         : "bg-amber-50 text-amber-700 border-amber-200";

//   const badgeText =
//     status === "PAID"
//       ? "Төлбөр амжилттай"
//       : status === "FAILED"
//         ? "Амжилтгүй"
//         : "Төлөгдөөгүй";

//   /* ================= LOADING ================= */

//   if (loading) {
//     return (
//       <main className="min-h-screen bg-black px-4 py-8 text-white">
//         <div className="mx-auto max-w-md">
//           <div className="rounded-[28px] border border-white/10 bg-gray-900 p-6">
//             <div className="text-lg font-semibold text-gray-300">
//               Төлбөр үүсгэж
//               байна...
//             </div>
//           </div>
//         </div>
//       </main>
//     );
//   }

//   return (
//     <main
//       className="
//         min-h-screen
//         w-full
//         bg-gradient-to-b
//         from-[#020617]
//         via-[#020617]
//         to-black
//         px-3
//         py-4
//         pb-28
//         text-slate-900
//       "
//     >
//       <div
//         className="
//           mx-auto
//           grid
//           max-w-md
//           gap-4
//         "
//       >
//         {/* PAYMENT STATUS */}

//         <section
//           className="
//             rounded-[24px]
//             border
//             border-white/10
//             bg-gray-900
//             p-4
//             shadow-2xl
//           "
//         >
//           <div className="mb-4 flex flex-col gap-3">

//             <div className="min-w-0">

//               <h1 className="text-2xl font-extrabold text-white">
//                 Төлбөр төлөх
//               </h1>

//               <p className="mt-1 text-xs text-slate-400">
//                 Багц:{" "}
//                 {packageLabel}

//                 {typeof data?.amount ===
//                 "number"
//                   ? ` • ${data.amount.toLocaleString()}₮`
//                   : ""}
//               </p>
//             </div>

//             <div
//               className={`
//                 inline-flex
//                 w-fit
//                 items-center
//                 rounded-full
//                 border
//                 px-4
//                 py-1.5
//                 text-sm
//                 font-bold
//                 ${badgeClass}
//               `}
//             >
//               {badgeText}
//             </div>
//           </div>

//           {/* QPAY MAIN BUTTON */}

//           {/* {data?.url && (
//             <button
//               onClick={
//                 handleOpenQpay
//               }
//               className="
//                 mb-3
//                 w-full
//                 rounded-[18px]
//                 bg-purple-600
//                 px-4
//                 py-4
//                 text-base
//                 font-black
//                 text-white
//                 active:scale-[0.98]
//                 transition
//               "
//             >
//               QPay нээх
//             </button>
//           )} */}

//           <button
//             onClick={
//               handleCheckPayment
//             }
//             disabled={
//               !data?.invoiceId ||
//               checking
//             }
//             className="
//               w-full
//               rounded-[18px]
//               border
//               border-slate-200
//               bg-white
//               px-4
//               py-3.5
//               text-base
//               font-bold
//               text-slate-900
//               transition
//               disabled:opacity-50
//             "
//           >
//             {checking
//               ? "Шалгаж байна..."
//               : "Төлөв шалгах"}
//           </button>

//           <div
//             className="
//               mt-3
//               rounded-xl
//               border
//               border-white/10
//               bg-black/30
//               px-4
//               py-3
//               text-xs
//               text-gray-400
//             "
//           >
//             {message}
//           </div>
//         </section>

//         {/* BANK APPS */}

//         <aside
//           className="
//             rounded-[24px]
//             bg-gradient-to-b
//             from-[#020617]
//             via-[#020617]
//             to-black
//           "
//         >
//           <div className="space-y-3">

//             {(data?.urls || []).map(
//               (app, index) => (
//                 <button
//                   key={`${app.name || "app"}-${index}`}
//                   onClick={() =>
//                     handleOpenApp(
//                       app.link,
//                     )
//                   }
//                   className="
//                     flex
//                     w-full
//                     items-center
//                     gap-3
//                     rounded-[18px]
//                     border
//                     border-white/5
//                     bg-gray-900
//                     px-3
//                     py-3
//                     text-left
//                     active:scale-[0.98]
//                     transition
//                   "
//                 >
//                   <div
//                     className="
//                       flex
//                       h-12
//                       w-12
//                       shrink-0
//                       items-center
//                       justify-center
//                       overflow-hidden
//                       rounded-xl
//                       bg-black/30
//                     "
//                   >
//                     {app.logo ? (
//                       <img
//                         src={
//                           app.logo
//                         }
//                         alt={
//                           app.name ||
//                           "bank"
//                         }
//                         className="
//                           h-9
//                           w-9
//                           rounded-lg
//                           object-contain
//                         "
//                       />
//                     ) : (
//                       <div className="text-[10px] text-slate-400">
//                         logo
//                       </div>
//                     )}
//                   </div>

//                   <div className="min-w-0 flex-1">

//                     <div className="truncate text-base font-bold leading-tight text-white">
//                       {app.name ||
//                         "Төлбөрийн апп"}
//                     </div>

//                     <div className="mt-0.5 truncate text-sm text-slate-500">
//                       {app.description ||
//                         ""}
//                     </div>
//                   </div>
//                 </button>
//               ),
//             )}
//           </div>
//         </aside>
//       </div>
//     </main>
//   );
// }








import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Clock3,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

import { apiUrl } from "../lib/api";
import { authHeaders } from "../lib/auth";
import { getDeviceId } from "../lib/device";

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

type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const months = Number(
    searchParams.get("months") || "1",
  );

  const [loading, setLoading] =
    useState(true);

  const [checking, setChecking] =
    useState(false);

  const [status, setStatus] =
    useState<PaymentStatus>("PENDING");

  const [message, setMessage] =
    useState("Төлбөр хүлээгдэж байна");

  const [data, setData] =
    useState<CreateInvoiceResponse | null>(
      null,
    );

  const packageLabel = useMemo(() => {
    if (months === 1) {
      return "1 сарын эрх";
    }

    if (months === 6) {
      return "6 сарын эрх";
    }

    if (months === 12) {
      return "1 жилийн эрх";
    }

    return `${months} сарын эрх`;
  }, [months]);

  /* =========================
     CREATE INVOICE
  ========================= */

  useEffect(() => {
    const createInvoice = async () => {
      try {
        setLoading(true);

        const deviceId = getDeviceId();

        const res = await fetch(
          apiUrl("/api/qpay/create"),
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",

              "x-client": "mobile",

              "x-device-id":
                deviceId,

              ...authHeaders(),
            },

            body: JSON.stringify({
              months,
            }),

            cache: "no-store",
          },
        );

        const result: CreateInvoiceResponse =
          await res.json();

        if (
          !res.ok ||
          result.error
        ) {
          setMessage(
            result.error ||
              "Төлбөр үүсгэхэд алдаа гарлаа",
          );

          setStatus("FAILED");

          return;
        }

        setData(result);

        setStatus("PENDING");

        setMessage(
          "Төлбөр хүлээгдэж байна",
        );
      } catch (error) {
        console.error(
          "QPay create error:",
          error,
        );

        setStatus("FAILED");

        setMessage(
          "Серверийн алдаа гарлаа",
        );
      } finally {
        setLoading(false);
      }
    };

    createInvoice();
  }, [months]);

  /* =========================
     PAYMENT SUCCESS
  ========================= */

  const handlePaid = () => {
    setStatus("PAID");

    setMessage(
      "Төлбөр амжилттай баталгаажлаа",
    );

    sessionStorage.removeItem(
      "me_cache",
    );

    sessionStorage.removeItem(
      "me_cache_at",
    );

    window.dispatchEvent(
      new Event("auth-changed"),
    );

    window.setTimeout(() => {
      navigate("/packages", {
        replace: true,
      });
    }, 1200);
  };

  /* =========================
     AUTO CHECK
  ========================= */

  useEffect(() => {
    if (
      !data?.invoiceId ||
      status === "PAID"
    ) {
      return;
    }

    const timer =
      window.setInterval(
        async () => {
          try {
            const deviceId =
              getDeviceId();

            const res = await fetch(
              apiUrl(
                `/api/qpay/check?invoiceId=${encodeURIComponent(
                  data.invoiceId!,
                )}`,
              ),
              {
                method: "GET",

                cache: "no-store",

                headers: {
                  "x-client":
                    "mobile",

                  "x-device-id":
                    deviceId,

                  ...authHeaders(),
                },
              },
            );

            const result =
              await res.json();

            if (
              result?.status ===
              "PAID"
            ) {
              window.clearInterval(
                timer,
              );

              handlePaid();
            }
          } catch (error) {
            console.error(
              "QPay auto check:",
              error,
            );
          }
        },
        5000,
      );

    return () =>
      window.clearInterval(timer);
  }, [
    data?.invoiceId,
    status,
    navigate,
  ]);

  /* =========================
     OPEN BANK APP
  ========================= */

  const handleOpenApp = (
    link?: string,
  ) => {
    if (!link) return;

    window.location.href = link;
  };

  /* =========================
     MANUAL CHECK
  ========================= */

  const handleCheckPayment =
    async () => {
      if (
        !data?.invoiceId ||
        checking
      ) {
        return;
      }

      try {
        setChecking(true);

        const deviceId =
          getDeviceId();

        const res = await fetch(
          apiUrl(
            `/api/qpay/check?invoiceId=${encodeURIComponent(
              data.invoiceId,
            )}`,
          ),
          {
            method: "GET",

            cache: "no-store",

            headers: {
              "x-client":
                "mobile",

              "x-device-id":
                deviceId,

              ...authHeaders(),
            },
          },
        );

        const result =
          await res.json();

        if (
          result?.status === "PAID"
        ) {
          handlePaid();

          return;
        }

        if (
          result?.status ===
            "FAILED" ||
          result?.status ===
            "CANCELLED"
        ) {
          setStatus("FAILED");

          setMessage(
            "Төлбөр амжилтгүй эсвэл цуцлагдсан байна",
          );

          return;
        }

        setStatus("PENDING");

        setMessage(
          "Төлбөр хүлээгдэж байна",
        );
      } catch (error) {
        console.error(
          "QPay check error:",
          error,
        );

        setMessage(
          "Төлөв шалгахад алдаа гарлаа",
        );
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
            border
            border-white/10
            bg-[#12111d]
            px-4
            pt-5
            pb-5
            shadow-[0_30px_80px_rgba(0,0,0,0.7)]
          "
        >

          {/* TOP GLOW */}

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

          {/* ================= HEADER ================= */}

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
                  Банкны апп-аа сонгоод QPay
                  төлбөрөө хийнэ үү
                </p>

              </div>

              <button
                type="button"
                onClick={() =>
                  navigate(-1)
                }
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/[0.04]
                  text-gray-400
                  transition
                  active:scale-95
                "
              >
                <ArrowLeft size={18} />
              </button>

            </div>

            {/* STEPS */}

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

          {/* ================= SELECTED PACKAGE ================= */}

          <div
            className="
              relative
              mt-6
              rounded-[20px]
              border
              border-white/10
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
                  {typeof data?.amount ===
                  "number"
                    ? `${data.amount.toLocaleString()}₮`
                    : loading
                      ? "..."
                      : "-"}
                </div>

              </div>

            </div>

          </div>

          {/* ================= STATUS ================= */}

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
                  : status ===
                      "FAILED"
                    ? "Төлбөр амжилтгүй"
                    : "Төлбөр хүлээгдэж байна"}

              </div>

              <div className="mt-0.5 text-[11px] text-gray-500">
                {message}
              </div>

            </div>

          </div>

          {/* ================= CHECK BUTTON ================= */}

          <button
            type="button"
            onClick={
              handleCheckPayment
            }
            disabled={
              !data?.invoiceId ||
              checking ||
              loading
            }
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
              active:scale-[0.985]
              disabled:opacity-40
            "
          >

            {checking
              ? "Шалгаж байна..."
              : "Төлбөр шалгах"}

          </button>

          {/* ================= BANK APPS ================= */}

          <div className="relative mt-5">

            <div className="mb-3 flex items-center gap-2">

              <Smartphone
                size={16}
                className="text-violet-400"
              />

              <h2 className="text-[14px] font-bold">
                Төлбөрийн апп сонгох
              </h2>

            </div>

            {loading ? (

              <div className="space-y-3">

                {[1, 2, 3].map(
                  (i) => (
                    <div
                      key={i}
                      className="
                        h-[72px]
                        animate-pulse
                        rounded-[18px]
                        border
                        border-white/5
                        bg-white/[0.04]
                      "
                    />
                  ),
                )}

              </div>

            ) : (

              <div className="space-y-3">

                {(data?.urls || []).map(
                  (app, index) => (

                    <button
                      type="button"
                      key={`${app.name || "app"}-${index}`}
                      onClick={() =>
                        handleOpenApp(
                          app.link,
                        )
                      }
                      className="
                        group
                        flex
                        w-full
                        items-center
                        gap-3
                        rounded-[18px]
                        border
                        border-white/[0.07]
                        bg-gradient-to-r
                        from-[#181720]
                        to-[#111018]
                        px-3
                        py-3
                        text-left
                        transition-all
                        duration-200
                        active:scale-[0.985]
                      "
                    >

                      {/* LOGO */}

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
                          border
                          border-white/[0.07]
                          bg-white/[0.04]
                        "
                      >

                        {app.logo ? (

                          <img
                            src={app.logo}
                            alt={
                              app.name ||
                              "bank"
                            }
                            className="
                              h-9
                              w-9
                              rounded-lg
                              object-contain
                            "
                          />

                        ) : (

                          <span className="text-[10px] text-gray-500">
                            logo
                          </span>

                        )}

                      </div>

                      {/* APP NAME */}

                      <div className="min-w-0 flex-1">

                        <div className="truncate text-[14px] font-bold text-white">
                          {app.name ||
                            "Төлбөрийн апп"}
                        </div>

                        {app.description && (

                          <div className="mt-1 truncate text-[11px] text-gray-500">
                            {
                              app.description
                            }
                          </div>

                        )}

                      </div>

                      {/* OPEN */}

                      <div
                        className="
                          rounded-xl
                          border
                          border-violet-500/15
                          bg-violet-500/10
                          px-3
                          py-1.5
                          text-[10px]
                          font-bold
                          text-violet-300
                        "
                      >
                        Нээх
                      </div>

                    </button>

                  ),
                )}

                {!loading &&
                  (data?.urls || [])
                    .length === 0 && (

                    <div
                      className="
                        rounded-[18px]
                        border
                        border-white/[0.07]
                        bg-white/[0.03]
                        px-4
                        py-5
                        text-center
                        text-[12px]
                        text-gray-500
                      "
                    >
                      Төлбөрийн апп
                      олдсонгүй
                    </div>

                  )}

              </div>

            )}

          </div>

          {/* ================= SECURITY ================= */}

          <div className="relative mt-4 flex items-center justify-center gap-2">

            <ShieldCheck
              size={13}
              className="text-gray-600"
            />

            <p className="text-[10px] text-gray-600">
              Төлбөр QPay системээр
              аюулгүй хийгдэнэ
            </p>

          </div>

        </div>

      </div>
    </main>
  );
}