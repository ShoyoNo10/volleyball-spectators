// import { useState } from "react";
// import { useNavigate } from "react-router-dom";

// import { getDeviceId } from "../lib/device";
// import { apiUrl } from "../lib/api";
// import { authHeaders } from "../lib/auth";

// export default function PackagesPage() {
//   const navigate = useNavigate();

//   const [loading, setLoading] = useState<number | null>(null);
//   const [showLoginPopup, setShowLoginPopup] = useState(false);

//   const buy = async (months: number) => {
//     if (loading !== null) return;

//     try {
//       const deviceId = getDeviceId();

//       const meRes = await fetch(
//         apiUrl("/api/auth/me"),
//         {
//           method: "GET",
//           cache: "no-store",

//           headers: {
//             "x-device-id": deviceId,
//             "x-client": "mobile",
//             ...authHeaders(),
//           },
//         },
//       );

//       const meData = await meRes.json();

//       if (meData.forceLogout) {
//         navigate("/login", {
//           replace: true,
//         });

//         return;
//       }

//       if (!meData.user) {
//         setShowLoginPopup(true);
//         return;
//       }

//       setLoading(months);

//       /*
//        * Одоохондоо web-ийн flow-той адил
//        * checkout page руу оруулна.
//        *
//        * Дараагийн алхамд mobile checkout /
//        * QPay page-ийг тусдаа хөрвүүлнэ.
//        */

//       navigate(
//         `/checkout?months=${months}`,
//       );
//     } catch (error) {
//       console.error(
//         "Package buy error:",
//         error,
//       );
//     } finally {
//       setLoading(null);
//     }
//   };

//   return (
//     <div
//       className="
//         min-h-[calc(100vh-120px)]
//         flex
//         items-center
//         justify-center
//         bg-gradient-to-b
//         from-[#020617]
//         via-[#020617]
//         to-black
//         text-white
//         p-4
//         pb-28
//       "
//     >
//       <div className="w-full max-w-md">

//         <div className="text-center mb-6">
//           <div className="text-xl font-bold mb-1">
//             Pro хэрэглэгч болох
//           </div>

//           <div className="text-xs text-gray-400">
//             Тоглолт шууд болон нөхөж үзэх эрх
//           </div>
//         </div>

//         <div className="space-y-4">

//           <PackageCard
//             title="1 сар"
//             price="10,000₮"
//             onClick={() => buy(1)}
//             loading={loading === 1}
//           />

//           <PackageCard
//             title="6 сар"
//             price="20,000₮"
//             onClick={() => buy(6)}
//             loading={loading === 6}
//             highlight
//           />

//           <PackageCard
//             title="1 жил"
//             price="30,000₮"
//             onClick={() => buy(12)}
//             loading={loading === 12}
//           />

//         </div>
//       </div>

//       {/* LOGIN POPUP */}

//       {showLoginPopup && (
//         <div
//           className="
//             fixed
//             inset-0
//             bg-black/70
//             backdrop-blur
//             flex
//             items-center
//             justify-center
//             z-[120]
//             p-4
//           "
//         >
//           <div className="relative w-[320px] max-w-full">

//             <div
//               className="
//                 absolute
//                 -inset-1
//                 rounded-3xl
//                 bg-gradient-to-r
//                 from-violet-500
//                 via-fuchsia-500
//                 to-purple-600
//                 blur
//                 opacity-70
//               "
//             />

//             <div
//               className="
//                 relative
//                 bg-[#05010b]
//                 border
//                 border-violet-400/30
//                 rounded-3xl
//                 p-6
//                 text-center
//                 overflow-hidden
//               "
//             >
//               <div
//                 className="
//                   absolute
//                   inset-0
//                   bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.25),transparent_60%)]
//                 "
//               />

//               <div className="relative text-xl font-extrabold mb-2 text-white">
//                 Нэвтрэх шаардлагатай
//               </div>

//               <div className="relative text-xs text-violet-200/80 mb-5">
//                 Эрх сунгахын тулд эхлээд нэвтэрнэ үү
//               </div>

//               <button
//                 onClick={() =>
//                   navigate("/login")
//                 }
//                 className="
//                   relative
//                   w-full
//                   py-2.5
//                   rounded-xl
//                   font-bold
//                   bg-gradient-to-r
//                   from-violet-600
//                   to-fuchsia-600
//                   transition-all
//                   duration-300
//                   shadow-[0_0_25px_rgba(168,85,247,0.5)]
//                   active:scale-95
//                   mb-2
//                 "
//               >
//                 Нэвтрэх
//               </button>

//               <button
//                 onClick={() =>
//                   setShowLoginPopup(false)
//                 }
//                 className="
//                   relative
//                   text-xs
//                   text-gray-400
//                 "
//               >
//                 Хаах
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// function PackageCard({
//   title,
//   price,
//   onClick,
//   loading,
//   highlight,
// }: {
//   title: string;
//   price: string;
//   onClick: () => void;
//   loading: boolean;
//   highlight?: boolean;
// }) {
//   return (
//     <div
//       onClick={onClick}
//       className={`
//         relative
//         rounded-2xl
//         p-5
//         cursor-pointer
//         transition-all
//         duration-300
//         active:scale-[0.98]

//         ${
//           highlight
//             ? `
//               border
//               border-violet-400/60
//               bg-gradient-to-b
//               from-[#1a0f2e]
//               to-[#070312]
//               shadow-[0_0_25px_rgba(168,85,247,0.35)]
//             `
//             : `
//               border
//               border-white/10
//               bg-gradient-to-b
//               from-[#070312]
//               to-[#020617]
//             `
//         }
//       `}
//     >

//       {/* 1 YEAR BADGE */}

//       {title === "1 жил" && (
//         <div className="absolute top-3 right-3 z-10 rotate-12">
//           <div
//             className="
//               px-3
//               py-1
//               rounded-md
//               text-[10px]
//               font-extrabold
//               tracking-widest
//               bg-gradient-to-r
//               from-violet-600
//               to-fuchsia-600
//               text-white
//               shadow-md
//             "
//           >
//             -75% ХЭМНЭЛТ
//           </div>
//         </div>
//       )}

//       {/* POPULAR */}

//       {highlight && (
//         <div className="absolute -top-3 left-1/2 -translate-x-1/2">
//           <div
//             className="
//               text-[10px]
//               bg-gradient-to-r
//               from-violet-500
//               to-fuchsia-500
//               px-4
//               py-1
//               rounded-full
//               font-bold
//               text-white
//               shadow-lg
//               tracking-widest
//               whitespace-nowrap
//             "
//           >
//             ХАМГИЙН ИХ АВСАН
//           </div>
//         </div>
//       )}

//       <div className="text-center">

//         <div className="text-lg font-bold mb-1 text-white/90">
//           {title}
//         </div>

//         <div
//           className="
//             text-3xl
//             font-extrabold
//             mb-2
//             bg-gradient-to-r
//             from-white
//             via-white
//             to-purple-300
//             bg-clip-text
//             text-transparent
//           "
//         >
//           {price}
//         </div>

//         <div className="w-10 h-[2px] bg-violet-500/40 mx-auto mb-3 rounded-full" />

//         <button
//           type="button"
//           disabled={loading}
//           className="
//             mt-2
//             w-full
//             py-2.5
//             rounded-xl
//             font-bold
//             tracking-wide
//             bg-gradient-to-r
//             from-purple-700
//             to-violet-700
//             transition-all
//             duration-300
//             shadow-[0_0_20px_rgba(168,85,247,0.35)]
//             active:scale-95
//             disabled:opacity-60
//           "
//         >
//           {loading
//             ? "..."
//             : "Сонгох"}
//         </button>
//       </div>

//       <div
//         className="
//           pointer-events-none
//           absolute
//           inset-0
//           rounded-2xl
//           bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.15),transparent_60%)]
//         "
//       />
//     </div>
//   );
// }







import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";

import { getDeviceId } from "../lib/device";
import { apiUrl } from "../lib/api";
import { authHeaders } from "../lib/auth";

export default function PackagesPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState<number | null>(null);
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  const buy = async (months: number) => {
    if (loading !== null) return;

    try {
      const deviceId = getDeviceId();

      const meRes = await fetch(apiUrl("/api/auth/me"), {
        method: "GET",
        cache: "no-store",
        headers: {
          "x-device-id": deviceId,
          "x-client": "mobile",
          ...authHeaders(),
        },
      });

      const meData = await meRes.json();

      if (meData.forceLogout) {
        navigate("/login", {
          replace: true,
        });
        return;
      }

      if (!meData.user) {
        setShowLoginPopup(true);
        return;
      }

      setLoading(months);

      navigate(`/checkout?months=${months}`);
    } catch (error) {
      console.error("Package buy error:", error);
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white px-4 py-4 pb-28 flex justify-center">
      <div className="w-full max-w-[430px]">
        <div
          className="
            relative
            rounded-[28px]
            border border-white/10
            bg-[#12111d]
            px-4
            pt-5
            pb-6
            shadow-[0_30px_80px_rgba(0,0,0,0.7)]
            overflow-hidden
          "
        >
          {/* TOP GLOW */}
          <div
            className="
              pointer-events-none
              absolute
              -top-28
              left-1/2
              -translate-x-1/2
              w-[400px]
              h-[250px]
              rounded-full
              bg-violet-600/10
              blur-[80px]
            "
          />

          {/* HEADER */}
          <div className="relative">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="
                      w-2
                      h-2
                      rounded-full
                      bg-violet-500
                      shadow-[0_0_12px_rgba(139,92,246,0.9)]
                    "
                  />

                  <span className="text-[10px] tracking-[0.28em] font-bold text-violet-300/80">
                    VOLLEYLIVE
                  </span>
                </div>

                <h1 className="text-[24px] leading-[1.15] font-extrabold tracking-tight">
                  Pro эрх сунгах
                </h1>

                <p className="mt-2 text-[13px] leading-5 text-gray-400 max-w-[290px]">
                  Нэг удаа төлөөд шууд болон нөхөж үзэх бүх тоглолтоо үзээрэй
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate(-1)}
                className="
                  shrink-0
                  w-10
                  h-10
                  rounded-2xl
                  border border-white/10
                  bg-white/[0.04]
                  flex
                  items-center
                  justify-center
                  text-gray-400
                  active:scale-95
                  transition
                "
              >
                <X size={18} />
              </button>
            </div>

            {/* STEPS */}
            <div className="mt-6 flex items-center">
              <div className="flex items-center gap-2">
                <div
                  className="
                    w-7
                    h-7
                    rounded-full
                    bg-violet-600
                    flex
                    items-center
                    justify-center
                    text-xs
                    font-bold
                    shadow-[0_0_20px_rgba(124,58,237,0.6)]
                  "
                >
                  1
                </div>

                <span className="text-xs font-semibold text-white">
                  Багц
                </span>
              </div>

              <div className="mx-3 h-px flex-1 bg-white/10" />

              <div className="flex items-center gap-2 opacity-40">
                <div
                  className="
                    w-7
                    h-7
                    rounded-full
                    bg-white/10
                    flex
                    items-center
                    justify-center
                    text-xs
                    font-bold
                  "
                >
                  2
                </div>

                <span className="text-xs font-semibold">
                  Төлбөр
                </span>
              </div>
            </div>
          </div>

          {/* PACKAGES */}
          <div className="relative mt-6 space-y-3">
            <PackageCard
              months={1}
              title="1 сараар"
              price="10,000₮"
              monthly="10,000₮ / сард"
              loading={loading === 1}
              onClick={() => buy(1)}
            />

            <PackageCard
              months={6}
              title="6 сараар"
              price="20,000₮"
              oldPrice="60,000₮"
              monthly="3,333₮ / сард"
              discount="-67%"
              saving="40,000₮"
              badge="ИХ ХЭМНЭЛТ"
              loading={loading === 6}
              onClick={() => buy(6)}
            />

            <PackageCard
              months={12}
              title="12 сараар"
              price="30,000₮"
              oldPrice="120,000₮"
              monthly="2,500₮ / сард"
              discount="-75%"
              saving="90,000₮"
              badge="ХАМГИЙН АШИГТАЙ"
              highlight
              loading={loading === 12}
              onClick={() => buy(12)}
            />
          </div>
        </div>
      </div>

      {/* LOGIN POPUP */}
      {showLoginPopup && (
        <div
          className="
            fixed
            inset-0
            z-[120]
            bg-black/80
            backdrop-blur-sm
            flex
            items-center
            justify-center
            px-4
          "
        >
          <div
            className="
              w-full
              max-w-[340px]
              rounded-[26px]
              border border-white/10
              bg-[#12111d]
              p-6
              shadow-[0_30px_100px_rgba(0,0,0,0.8)]
            "
          >
            <h2 className="text-xl font-extrabold text-center">
              Нэвтрэх шаардлагатай
            </h2>

            <p className="mt-2 text-center text-sm text-gray-400">
              Эрх сунгахын тулд эхлээд бүртгэлээрээ нэвтэрнэ үү.
            </p>

            <button
              type="button"
              onClick={() => navigate("/login")}
              className="
                mt-6
                w-full
                rounded-xl
                bg-violet-600
                py-3
                text-sm
                font-bold
                active:scale-[0.98]
                transition
              "
            >
              Нэвтрэх
            </button>

            <button
              type="button"
              onClick={() => setShowLoginPopup(false)}
              className="
                mt-2
                w-full
                rounded-xl
                py-3
                text-sm
                font-medium
                text-gray-400
                active:scale-[0.98]
                transition
              "
            >
              Хаах
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PackageCard({
  months,
  title,
  price,
  oldPrice,
  monthly,
  discount,
  saving,
  badge,
  highlight,
  loading,
  onClick,
}: {
  months: number;
  title: string;
  price: string;
  oldPrice?: string;
  monthly: string;
  discount?: string;
  saving?: string;
  badge?: string;
  highlight?: boolean;
  loading: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={loading}
      onClick={onClick}
      className={`
        relative
        block
        w-full
        overflow-hidden
        rounded-[20px]
        border
        px-4
        py-4
        text-left
        transition-all
        duration-200
        active:scale-[0.985]
        disabled:opacity-70

        ${
          highlight
            ? `
              border-amber-500/40
              bg-gradient-to-br
              from-[#25170f]
              via-[#1a1416]
              to-[#12111b]
              shadow-[0_0_0_1px_rgba(245,158,11,0.15),0_0_35px_rgba(245,158,11,0.13)]
            `
            : `
              border-white/10
              bg-gradient-to-br
              from-[#191820]
              to-[#111018]
            `
        }
      `}
    >
      {/* HIGHLIGHT GLOW */}
      {highlight && (
        <div
          className="
            pointer-events-none
            absolute
            -right-16
            bottom-[-70px]
            w-[250px]
            h-[180px]
            rounded-full
            bg-orange-500/10
            blur-[60px]
          "
        />
      )}

      {/* TOP */}
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <div className="text-[15px] font-bold text-white">
            {title}
          </div>

          {oldPrice && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[12px] text-gray-500">
                Хямдрал:
              </span>

              {discount && (
                <span
                  className={`
                    rounded-md
                    px-2
                    py-0.5
                    text-[11px]
                    font-extrabold
                    text-white

                    ${
                      highlight
                        ? "bg-orange-500"
                        : "bg-pink-500"
                    }
                  `}
                >
                  {discount}
                </span>
              )}
            </div>
          )}
        </div>

        {badge && (
          <div
            className={`
              shrink-0
              rounded-lg
              px-3
              py-1.5
              text-[10px]
              font-extrabold

              ${
                highlight
                  ? "bg-gradient-to-r from-yellow-400 to-orange-500 text-black"
                  : "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white"
              }
            `}
          >
            {badge}
          </div>
        )}
      </div>

      {/* PRICE */}
      <div className="relative mt-4">
        <div
          className={`
            text-[27px]
            leading-none
            font-black
            tracking-tight

            ${
              highlight
                ? "text-amber-400"
                : "text-white"
            }
          `}
        >
          {loading ? "..." : price}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-[12px] text-gray-500">
            {monthly}
          </span>

          {saving && (
            <span
              className={`
                rounded-full
                border
                px-2
                py-1
                text-[10px]
                font-bold

                ${
                  highlight
                    ? `
                      border-amber-500/20
                      bg-amber-500/10
                      text-amber-300
                    `
                    : `
                      border-emerald-500/20
                      bg-emerald-500/10
                      text-emerald-400
                    `
                }
              `}
            >
              Хэмнэлт {saving}
            </span>
          )}
        </div>
      </div>

      {months === 1 && (
        <div className="relative mt-1 text-[10px] text-gray-600">
          Сарын үндсэн багц
        </div>
      )}
    </button>
  );
}