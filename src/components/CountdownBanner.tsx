// // "use client";

// // import React, { useEffect, useMemo, useState } from "react";
// // import Image from "next/image";

// // type ISODateString = string;

// // type CountdownBannerProps = {
// //   startDateISO: ISODateString;
// //   endDateISO: ISODateString;

// //   /** Logo зураг (e.g. "/vnl-logo.png" эсвэл Cloudinary URL) */
// //   logoSrc?: string;
// //   logoAlt?: string;

// //   /** Тэмцээний нэр */
// //   title?: string; // default: "VNL 2026"

// //   /** Байршлын жижиг текст */
// //   locationText?: string; // default: "Олон байршил"

// //   /** Хугацаа өнгөрсөн үед ямар текст харуулах */
// //   liveText?: string; // default: "ТЭМЦЭЭН ЭХЭЛСЭН"
// // };

// // type TimeLeft = {
// //   days: number;
// //   hours: number;
// //   minutes: number;
// //   seconds: number;
// //   isStarted: boolean;
// // };

// // const pad2 = (n: number): string => String(n).padStart(2, "0");

// // const calcTimeLeft = (targetMs: number, nowMs: number): TimeLeft => {
// //   const diff = targetMs - nowMs;
// //   const isStarted = diff <= 0;

// //   const safe = diff < 0 ? 0 : diff;

// //   const days = Math.floor(safe / (1000 * 60 * 60 * 24));
// //   const hours = Math.floor((safe / (1000 * 60 * 60)) % 24);
// //   const minutes = Math.floor((safe / (1000 * 60)) % 60);
// //   const seconds = Math.floor((safe / 1000) % 60);

// //   return { days, hours, minutes, seconds, isStarted };
// // };

// // const formatRangeMN = (
// //   startISO: ISODateString,
// //   endISO: ISODateString,
// // ): string => {
// //   const s = new Date(startISO);
// //   const e = new Date(endISO);

// //   const sm = s.getMonth() + 1;
// //   const sd = s.getDate();
// //   return `${sm} сарын ${sd}-нд эхэлнэ`;
// // };

// // function Mini({ value }: { value: string }) {
// //   return (
// //     <div className="px-2 py-1 rounded-md bg-white/10 border border-white/10 text-white text-xs font-bold tabular-nums">
// //       {value}
// //     </div>
// //   );
// // }

// // function Colon() {
// //   return <span className="text-white/40 text-xs">:</span>;
// // }

// // export default function CountdownBanner({
// //   startDateISO,
// //   endDateISO,
// //   logoSrc = "/vnlLOGO.svg",
// //   logoAlt = "VNL",
// // }: CountdownBannerProps) {
// //   const startMs = useMemo(
// //     () => new Date(startDateISO).getTime(),
// //     [startDateISO],
// //   );

// //   const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
// //     calcTimeLeft(startMs, Date.now()),
// //   );

// //   useEffect(() => {
// //     const tick = () => setTimeLeft(calcTimeLeft(startMs, Date.now()));
// //     tick();
// //     const id = window.setInterval(tick, 1000);
// //     return () => window.clearInterval(id);
// //   }, [startMs]);

// //   const rangeText = useMemo(
// //     () => formatRangeMN(startDateISO, endDateISO),
// //     [startDateISO, endDateISO],
// //   );

// //   return (
// //     <div className="w-full rounded-xl border border-white/10 bg-gradient-to-r from-zinc-950 via-black to-zinc-950 px-4 py-2.5 flex items-center justify-between">
// //       {/* LEFT */}
// //       <div className="flex items-center gap-2.5 min-w-0">
// //         <Image src={logoSrc} alt={logoAlt} width={28} height={28} className="object-contain" />
// //         <div className="min-w-0 leading-tight">
// //           <div className="text-white text-sm font-semibold whitespace-normal line-clamp-2">
// //             Үндэстнүүдийн лиг эхлэхэд
// //             <span className="text-lime-400 font-extrabold ml-1">
// //               {timeLeft.days}
// //             </span>{" "}
// //             хоног
// //           </div>

// //           <div className="text-[11px] text-white/50">{rangeText}</div>
// //         </div>
// //       </div>

// //       {/* RIGHT countdown */}
// //       {!timeLeft.isStarted && (
// //         <div className="flex flex-col items-end gap-0.5 font-mono shrink-0">
// //           {/* numbers */}
// //           <div className="flex items-center gap-1.5">
// //             <Mini value={pad2(timeLeft.hours)} />
// //             <Colon />
// //             <Mini value={pad2(timeLeft.minutes)} />
// //             <Colon />
// //             <Mini value={pad2(timeLeft.seconds)} />
// //           </div>

// //           {/* labels */}
// //           <div className="flex items-center gap-[30px] pr-[2px] text-[10px] text-white/50 font-semibold">
// //             <span>цаг</span>
// //             <span>мин</span>
// //             <span>сек</span>
// //           </div>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // "use client";

// // import Image from "next/image";

// // type OpeningBannerProps = {
// //   logoSrc?: string;
// //   logoAlt?: string;
// // };

// // export default function CountdownBanner({
// //   logoSrc = "/vnlLOGO.svg",
// //   logoAlt = "VNL",
// // }: OpeningBannerProps) {
// //   return (
// //     <div className="w-full rounded-xl border border-white/10 bg-gradient-to-r from-zinc-950 via-black to-zinc-950 px-4 py-3 flex items-center justify-center gap-3">
// //       {/* <Image
// //         src={logoSrc}
// //         alt={logoAlt}
// //         width={46}
// //         height={46}
// //         className="object-contain"
// //       /> */}

// //       <div className="text-center">
// //         <h2 className="bg-gradient-to-r from-purple-400 via-purple-300 to-purple-500 bg-clip-text text-transparent text-sm sm:text-base font-extrabold tracking-wider animate-pulse">
// //           Манай сайт socialpay апп-д нэмэгдлээ
// //         </h2>
// //       </div>
// //     </div>
// //   );
// // }




// "use client";

// import Image from "next/image";
// import { useEffect, useMemo, useState } from "react";

// type CountdownBannerProps = {
//   logoSrc?: string;
//   logoAlt?: string;
//   startDateISO?: string;
//   endDateISO?: string;
//   locationText?: string;
// };

// type TimeLeft = {
//   days: number;
//   hours: number;
//   minutes: number;
//   seconds: number;
//   isStarted: boolean;
// };

// const DEFAULT_START_DATE = "2026-08-21T00:00:00+08:00";
// const DEFAULT_END_DATE = "2026-08-31T23:59:59+08:00";

// const pad2 = (value: number): string => {
//   return String(value).padStart(2, "0");
// };

// const calculateTimeLeft = (
//   targetTime: number,
//   currentTime: number,
// ): TimeLeft => {
//   const difference = targetTime - currentTime;

//   if (difference <= 0) {
//     return {
//       days: 0,
//       hours: 0,
//       minutes: 0,
//       seconds: 0,
//       isStarted: true,
//     };
//   }

//   const days = Math.floor(difference / (1000 * 60 * 60 * 24));

//   const hours = Math.floor(
//     (difference / (1000 * 60 * 60)) % 24,
//   );

//   const minutes = Math.floor(
//     (difference / (1000 * 60)) % 60,
//   );

//   const seconds = Math.floor(
//     (difference / 1000) % 60,
//   );

//   return {
//     days,
//     hours,
//     minutes,
//     seconds,
//     isStarted: false,
//   };
// };

// function CountdownNumber({
//   value,
// }: {
//   value: string;
// }) {
//   return (
//     <span
//       className="
//         text-[38px]
//         leading-none
//         font-extrabold
//         tracking-tight
//         tabular-nums
//         text-[#c9ff00]
//         sm:text-[46px]
//         md:text-[52px]
//         lg:text-[58px]
//       "
//     >
//       {value}
//     </span>
//   );
// }

// function CountdownColon() {
//   return (
//     <span
//       className="
//         text-[30px]
//         font-bold
//         leading-none
//         text-[#eaffb0]
//         sm:text-[38px]
//         md:text-[44px]
//         lg:text-[48px]
//       "
//     >
//       :
//     </span>
//   );
// }

// function CountdownLabel({
//   children,
// }: {
//   children: string;
// }) {
//   return (
//     <span
//       className="
//         text-[11px]
//         font-medium
//         text-white/80
//         sm:text-xs
//         md:text-sm
//       "
//     >
//       {children}
//     </span>
//   );
// }

// export default function CountdownBanner({
//   logoSrc = "/vnllogo3.png",
//   logoAlt = "AVC Women's Volleyball Continental China 2026",
//   startDateISO = DEFAULT_START_DATE,
//   endDateISO = DEFAULT_END_DATE,
//   locationText = "БНХАУ Тяньжин",
// }: CountdownBannerProps) {
//   const startTime = useMemo(
//     () => new Date(startDateISO).getTime(),
//     [startDateISO],
//   );

//   const endTime = useMemo(
//     () => new Date(endDateISO).getTime(),
//     [endDateISO],
//   );

//   const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
//     calculateTimeLeft(startTime, Date.now()),
//   );

//   const [isFinished, setIsFinished] = useState<boolean>(
//     Date.now() > endTime,
//   );

//   useEffect(() => {
//     const updateCountdown = () => {
//       const now = Date.now();

//       setTimeLeft(calculateTimeLeft(startTime, now));
//       setIsFinished(now > endTime);
//     };

//     updateCountdown();

//     const interval = window.setInterval(updateCountdown, 1000);

//     return () => {
//       window.clearInterval(interval);
//     };
//   }, [startTime, endTime]);

//   return (
//     <div
//       className="
//         relative
//         w-full
//         overflow-hidden
//         rounded-xl
//         border
//         border-white/10
//         bg-[#111111]
//         shadow-[0_8px_30px_rgba(0,0,0,0.25)]
//       "
//     >
//       {/* =========================================
//           TOP HEADER
//       ========================================= */}
//       <div
//         className="
//           relative
//           z-10
//           flex
//           min-h-[145px]
//           items-center
//           bg-[#070f35]
//           px-5
//           py-5
//           sm:min-h-[170px]
//           sm:px-8
//           md:px-12
//           lg:min-h-[185px]
//           lg:px-16
//         "
//       >
//         {/* Logo */}
//         <div
//           className="
//             relative
//             flex
//             h-[90px]
//             w-[90px]
//             shrink-0
//             items-center
//             justify-center
//             sm:h-[105px]
//             sm:w-[105px]
//             md:h-[125px]
//             md:w-[125px]
//           "
//         >
//           <Image
//             src={logoSrc}
//             alt={logoAlt}
//             fill
//             priority
//             sizes="(max-width: 640px) 90px, (max-width: 768px) 105px, 125px"
//             className="object-contain"
//           />
//         </div>

//         {/* Vertical line */}
//         <div
//           className="
//             mx-5
//             h-[75px]
//             w-px
//             shrink-0
//             bg-white/60
//             sm:mx-7
//             sm:h-[95px]
//             md:mx-9
//           "
//         />

//         {/* Title */}
//         <div className="min-w-0">
//           <h1
//             className="
//               max-w-[750px]
//               text-[20px]
//               font-extrabold
//               leading-[1.15]
//               tracking-tight
//               text-white
//               sm:text-[27px]
//               md:text-[34px]
//               lg:text-[39px]
//             "
//           >
//             Азийн аварга шалгаруулах
//             <br />
//             тэмцээн
//           </h1>
//         </div>
//       </div>

//       {/* =========================================
//           BOTTOM CONTENT
//       ========================================= */}
//       <div
//         className="
//           relative
//           min-h-[245px]
//           overflow-hidden
//           bg-[#171717]
//           px-5
//           py-8
//           sm:min-h-[265px]
//           sm:px-8
//           md:px-12
//           md:py-9
//           lg:px-16
//         "
//       >
//         {/* Geometric background */}
//         <div className="pointer-events-none absolute inset-0 overflow-hidden">
//           <div
//             className="
//               absolute
//               -left-[5%]
//               -top-[30%]
//               h-[170%]
//               w-[18%]
//               rotate-[25deg]
//               bg-[#101010]
//             "
//           />

//           <div
//             className="
//               absolute
//               left-[18%]
//               -top-[35%]
//               h-[170%]
//               w-[14%]
//               rotate-[25deg]
//               bg-[#202020]
//             "
//           />

//           <div
//             className="
//               absolute
//               left-[31%]
//               -top-[30%]
//               h-[180%]
//               w-[13%]
//               rotate-[25deg]
//               bg-[#111111]
//             "
//           />

//           <div
//             className="
//               absolute
//               right-[20%]
//               -top-[40%]
//               h-[180%]
//               w-[14%]
//               rotate-[25deg]
//               bg-[#202020]
//             "
//           />

//           <div
//             className="
//               absolute
//               right-[3%]
//               -top-[35%]
//               h-[180%]
//               w-[15%]
//               rotate-[25deg]
//               bg-[#111111]
//             "
//           />

//           <div
//             className="
//               absolute
//               inset-0
//               bg-gradient-to-r
//               from-black/10
//               via-transparent
//               to-black/20
//             "
//           />
//         </div>

//         {/* Main content */}
//         <div
//           className="
//             relative
//             z-10
//             grid
//             grid-cols-1
//             gap-8
//             md:grid-cols-[1fr_auto]
//             md:items-center
//             md:gap-12
//           "
//         >
//           {/* =====================================
//               COUNTDOWN LEFT
//           ===================================== */}
//           <div>
//             <div
//               className="
//                 mb-4
//                 text-[18px]
//                 font-medium
//                 tracking-wide
//                 text-white
//                 sm:text-[21px]
//                 md:text-[24px]
//               "
//             >
//               {timeLeft.isStarted
//                 ? "ТЭМЦЭЭН ЭХЭЛЛЭЭ"
//                 : "ЭХЛЭХ ХҮРТЭЛ"}
//             </div>

//             {!timeLeft.isStarted && !isFinished ? (
//               <div
//                 className="
//                   flex
//                   items-start
//                   gap-2
//                   sm:gap-3
//                   md:gap-4
//                 "
//               >
//                 {/* DAYS */}
//                 <div className="flex flex-col">
//                   <CountdownNumber
//                     value={String(timeLeft.days)}
//                   />

//                   <CountdownLabel>
//                     ӨДӨР
//                   </CountdownLabel>
//                 </div>

//                 <CountdownColon />

//                 {/* HOURS */}
//                 <div className="flex flex-col">
//                   <CountdownNumber
//                     value={pad2(timeLeft.hours)}
//                   />

//                   <CountdownLabel>
//                     ЦАГ
//                   </CountdownLabel>
//                 </div>

//                 <CountdownColon />

//                 {/* MINUTES */}
//                 <div className="flex flex-col">
//                   <CountdownNumber
//                     value={pad2(timeLeft.minutes)}
//                   />

//                   <CountdownLabel>
//                     МИН
//                   </CountdownLabel>
//                 </div>

//                 <CountdownColon />

//                 {/* SECONDS */}
//                 <div className="flex flex-col">
//                   <CountdownNumber
//                     value={pad2(timeLeft.seconds)}
//                   />

//                   <CountdownLabel>
//                     СЕК
//                   </CountdownLabel>
//                 </div>
//               </div>
//             ) : (
//               <div
//                 className="
//                   text-[32px]
//                   font-extrabold
//                   text-[#c9ff00]
//                   sm:text-[42px]
//                 "
//               >
//                 {isFinished
//                   ? "ТЭМЦЭЭН ӨНГӨРСӨН"
//                   : "ТЭМЦЭЭН ЭХЭЛЛЭЭ"}
//               </div>
//             )}
//           </div>

//           {/* =====================================
//               EVENT INFO RIGHT
//           ===================================== */}
//           <div
//             className="
//               min-w-[230px]
//               md:text-right
//             "
//           >
//             <div
//               className="
//                 mb-4
//                 text-[18px]
//                 font-medium
//                 tracking-wide
//                 text-white
//                 sm:text-[21px]
//                 md:text-[24px]
//               "
//             >
//               ЯВАГДАХ ХУГАЦАА
//             </div>

//             <div
//               className="
//                 text-[23px]
//                 font-extrabold
//                 leading-tight
//                 text-white
//                 sm:text-[27px]
//                 md:text-[30px]
//               "
//             >
//               2026 оны
//               <br />
//               8 сарын 21-31
//             </div>

//             <div
//               className="
//                 mt-5
//                 flex
//                 items-center
//                 gap-2
//                 text-[16px]
//                 font-medium
//                 text-white
//                 md:justify-end
//                 sm:text-[18px]
//               "
//             >
//               <span>{locationText}</span>

//               <span
//                 className="
//                   h-3
//                   w-3
//                   rounded-full
//                   bg-[#c9ff00]
//                   shadow-[0_0_10px_rgba(201,255,0,0.6)]
//                 "
//               />
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }


"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type CountdownBannerProps = {
  logoSrc?: string;
  logoAlt?: string;
  startDateISO?: string;
  endDateISO?: string;
  locationText?: string;
};

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isStarted: boolean;
};

const DEFAULT_START_DATE = "2026-08-21T00:00:00+08:00";
const DEFAULT_END_DATE = "2026-08-31T23:59:59+08:00";

const pad2 = (value: number): string =>
  String(value).padStart(2, "0");

const calculateTimeLeft = (
  targetTime: number,
  currentTime: number,
): TimeLeft => {
  const difference = targetTime - currentTime;

  if (difference <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isStarted: true,
    };
  }

  return {
    days: Math.floor(
      difference / (1000 * 60 * 60 * 24),
    ),
    hours: Math.floor(
      (difference / (1000 * 60 * 60)) % 24,
    ),
    minutes: Math.floor(
      (difference / (1000 * 60)) % 60,
    ),
    seconds: Math.floor(
      (difference / 1000) % 60,
    ),
    isStarted: false,
  };
};

function CountdownNumber({
  value,
}: {
  value: string;
}) {
  return (
    <span
      className="
        text-[24px]
        leading-none
        font-extrabold
        tracking-tight
        tabular-nums
        text-[#c9ff00]

        sm:text-[31px]
        md:text-[36px]
        lg:text-[40px]
      "
    >
      {value}
    </span>
  );
}

function CountdownColon() {
  return (
    <span
      className="
        text-[23px]
        leading-none
        font-bold
        text-[#eaffb0]

        sm:text-[24px]
        md:text-[28px]
        lg:text-[32px]
      "
    >
      :
    </span>
  );
}

function CountdownLabel({
  children,
}: {
  children: string;
}) {
  return (
    <span
      className="
        text-[8px]
        font-medium
        text-white/75

        sm:text-[9px]
        md:text-[10px]
      "
    >
      {children}
    </span>
  );
}

export default function CountdownBanner({
  logoSrc = "/vnllogo3.png",
  logoAlt = "AVC Women's Volleyball Continental China 2026",
  startDateISO = DEFAULT_START_DATE,
  endDateISO = DEFAULT_END_DATE,
  locationText = "БНХАУ Тяньжин",
}: CountdownBannerProps) {
  const startTime = useMemo(
    () => new Date(startDateISO).getTime(),
    [startDateISO],
  );

  const endTime = useMemo(
    () => new Date(endDateISO).getTime(),
    [endDateISO],
  );

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    calculateTimeLeft(startTime, Date.now()),
  );

  const [isFinished, setIsFinished] = useState<boolean>(
    Date.now() > endTime,
  );

  useEffect(() => {
    const updateCountdown = () => {
      const now = Date.now();

      setTimeLeft(
        calculateTimeLeft(startTime, now),
      );

      setIsFinished(now > endTime);
    };

    updateCountdown();

    const interval = window.setInterval(
      updateCountdown,
      1000,
    );

    return () => {
      window.clearInterval(interval);
    };
  }, [startTime, endTime]);

  return (
    <div
      className="
        relative
        w-full
        overflow-hidden
        rounded-xl
        border
        border-white/10
        bg-[#111111]
        shadow-[0_6px_20px_rgba(0,0,0,0.25)]
      "
    >
      {/* =========================================
          TOP HEADER
      ========================================= */}
      <div
        className="
          relative
          z-10
          flex
          min-h-[92px]
          items-center
          justify-around
          bg-[#070f35]
          px-4
          py-3

          sm:min-h-[105px]
          sm:px-6

          md:min-h-[120px]
          md:px-8

          lg:min-h-[130px]
          lg:px-10
        "
      >
        {/* LOGO */}
        <div
          className="
            relative
            flex
            h-[55px]
            w-[155px]
            shrink-0

            sm:h-[65px]
            sm:w-[65px]

            md:h-[75px]
            md:w-[75px]

            lg:h-[82px]
            lg:w-[82px]
          "
        >
          <Image
            src={logoSrc}
            alt={logoAlt}
            fill
            priority
            sizes="82px"
            className="object-contain"
          />
        </div>

        {/* VERTICAL LINE */}
        <div
          className="
            mx-3
            h-[48px]
            w-px
            shrink-0
            bg-white/50

            sm:mx-4
            sm:h-[58px]

            md:mx-5
            md:h-[65px]
          "
        />

        {/* TITLE */}
        <h1
          className="
      
            text-[16px]
            font-extrabold
            leading-[1.08]
            tracking-tight
            text-white

            sm:text-[19px]

            md:text-[23px]

            lg:text-[26px]
          "
        >
          Азийн аварга шалгаруулах тэмцээн
          {/* <br />
          шалгаруулах
          <br />
          тэмцээн */}
        </h1>
      </div>

      {/* =========================================
          BOTTOM
      ========================================= */}
      <div
        className="
        
          relative
          overflow-hidden
          bg-[#171717]
          px-4
          py-5

          sm:px-6
          sm:py-6

          md:px-8
          md:py-7

          lg:px-10
          lg:py-8
        "
      >
        {/* GEOMETRIC BACKGROUND */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="
              absolute
              -left-[4%]
              -top-[45%]
              h-[190%]
              w-[13%]
              rotate-[25deg]
              bg-[#101010]
            "
          />

          <div
            className="
              absolute
              left-[18%]
              -top-[45%]
              h-[190%]
              w-[11%]
              rotate-[25deg]
              bg-[#202020]
            "
          />

          <div
            className="
              absolute
              left-[32%]
              -top-[45%]
              h-[190%]
              w-[10%]
              rotate-[25deg]
              bg-[#111111]
            "
          />

          <div
            className="
              absolute
              right-[18%]
              -top-[45%]
              h-[190%]
              w-[11%]
              rotate-[25deg]
              bg-[#202020]
            "
          />

          <div
            className="
              absolute
              right-[1%]
              -top-[45%]
              h-[190%]
              w-[12%]
              rotate-[25deg]
              bg-[#111111]
            "
          />
        </div>

        {/* =====================================
            CONTENT

            MOBILE:
            2 columns side-by-side

            DESKTOP:
            also 2 columns
        ===================================== */}
        <div
          className="
            relative
            z-10
            grid
            grid-cols-[1fr_1fr]
            items-center
            gap-4
            sm:gap-8
flex
justify-around
            md:gap-12

            lg:gap-16
          "
        >
          {/* =================================
              LEFT — COUNTDOWN
          ================================= */}
          <div className="min-w-0 flex-col justify-center text-center">
            <div
              className="
                mb-3
                whitespace-nowrap
                text-[12px]
                font-medium
                tracking-wide
                text-white

                sm:text-[14px]

                md:text-[16px]

                lg:text-[18px]
              "
            >
              {timeLeft.isStarted
                ? "ТЭМЦЭЭН ЭХЭЛЛЭЭ"
                : "ЭХЛЭХ ХҮРТЭЛ"}
            </div>

            {!timeLeft.isStarted &&
            !isFinished ? (
              <div
                className="
                  flex
                  justify-center
                  gap-[3px]

                  sm:gap-[5px]

                  md:gap-[7px]

                  lg:gap-[9px]
                "
              >
                {/* DAYS */}
                <div className="flex min-w-0 flex-col">
                  <CountdownNumber
                    value={String(
                      timeLeft.days,
                    )}
                  />

                  <CountdownLabel>
                    ӨДӨР
                  </CountdownLabel>
                </div>

                <CountdownColon />

                {/* HOURS */}
                <div className="flex min-w-0 flex-col">
                  <CountdownNumber
                    value={pad2(
                      timeLeft.hours,
                    )}
                  />

                  <CountdownLabel>
                    ЦАГ
                  </CountdownLabel>
                </div>

                <CountdownColon />

                {/* MINUTES */}
                <div className="flex min-w-0 flex-col">
                  <CountdownNumber
                    value={pad2(
                      timeLeft.minutes,
                    )}
                  />

                  <CountdownLabel>
                    МИН
                  </CountdownLabel>
                </div>

                <CountdownColon />

                {/* SECONDS */}
                <div className="flex min-w-0 flex-col">
                  <CountdownNumber
                    value={pad2(
                      timeLeft.seconds,
                    )}
                  />

                  <CountdownLabel>
                    СЕК
                  </CountdownLabel>
                </div>
              </div>
            ) : (
              <div
                className="
                  text-[20px]
                  font-extrabold
                  text-[#c9ff00]

                  sm:text-[25px]

                  md:text-[30px]
                "
              >
                {isFinished
                  ? "ТЭМЦЭЭН ӨНГӨРСӨН"
                  : "ТЭМЦЭЭН ЭХЭЛЛЭЭ"}
              </div>
            )}
          </div>

          {/* =================================
              RIGHT — EVENT INFO
          ================================= */}
          <div className="min-w-0 flex-col text-center">
            <div
              className="
              
                mb-3
                whitespace-nowrap
                text-[12px]
                font-medium
                tracking-wide
                text-white

                sm:text-[14px]

                md:text-[16px]

                lg:text-[18px]
              "
            >
              ЯВАГДАХ ХУГАЦАА
            </div>

            <div
              className="
                whitespace-nowrap
                text-[17px]
                font-extrabold
                leading-[1.2]
                text-white

                sm:text-[19px]

                md:text-[22px]

                lg:text-[25px]
              "
            >
              2026 оны
              <br />
              8 сарын 21-31
            </div>

            <div
              className="
                mt-3
                flex
                justify-center
                gap-1.5
                whitespace-nowrap
                text-[11px]
                text-white

                sm:mt-4
                sm:text-[13px]

                md:text-[14px]

                lg:text-[16px]
              "
            >
              <span>{locationText}</span>

              <span
                className="
                  h-2
                  w-2
                  shrink-0
                  rounded-full
                  bg-[#c9ff00]
                  shadow-[0_0_7px_rgba(201,255,0,0.7)]

                  sm:h-2.5
                  sm:w-2.5
                "
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}