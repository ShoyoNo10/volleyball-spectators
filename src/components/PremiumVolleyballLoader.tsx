// "use client";

// export default function PremiumVolleyballLoader() {
//   return (
//     <div className="fixed inset-0 z-[9999] overflow-hidden bg-gradient-to-br from-orange-500 via-orange-400 to-yellow-300 flex items-center justify-center">

//       {/* Background glow */}
//       <div className="absolute h-[500px] w-[500px] rounded-full bg-white/10 blur-3xl animate-pulse" />

//       {/* Court lines */}
//       <div className="absolute inset-0 opacity-10">
//         <div className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-white" />
//         <div className="absolute left-0 top-1/2 w-full h-[2px] -translate-y-1/2 bg-white" />
//       </div>

//       <div className="relative flex flex-col items-center">

//         {/* Shadow */}
//         <div className="loader-shadow absolute top-[145px]" />

//         {/* Ball */}
//         <div className="loader-ball">
//           <svg viewBox="0 0 100 100" className="h-28 w-28">
//             <circle
//               cx="50"
//               cy="50"
//               r="48"
//               fill="#F4B942"
//               stroke="white"
//               strokeWidth="2"
//             />

//             <path
//               d="M18 18 C40 25 55 45 58 82"
//               stroke="white"
//               strokeWidth="4"
//               fill="none"
//             />
//             <path
//               d="M82 18 C60 25 45 45 42 82"
//               stroke="white"
//               strokeWidth="4"
//               fill="none"
//             />
//             <path
//               d="M15 50 C35 38 65 38 85 50"
//               stroke="white"
//               strokeWidth="4"
//               fill="none"
//             />
//             <path
//               d="M28 10 C52 25 68 55 68 90"
//               stroke="white"
//               strokeWidth="4"
//               fill="none"
//             />
//             <path
//               d="M72 10 C48 25 32 55 32 90"
//               stroke="white"
//               strokeWidth="4"
//               fill="none"
//             />
//           </svg>
//         </div>

//         <h1 className="mt-16 text-4xl font-black tracking-widest text-white drop-shadow-xl">
//           VolleyLive
//         </h1>

//         <p className="mt-2 text-white/90 tracking-[6px] uppercase text-sm">
//           Loading Match Data
//         </p>

//         <div className="mt-8 flex gap-3">
//           <span className="loader-dot" />
//           <span className="loader-dot delay-200" />
//           <span className="loader-dot delay-500" />
//         </div>
//       </div>
//     </div>
//   );
// }




"use client";

import { Volleyball } from 'lucide-react';

export default function VolleyballLoader() {
  return (
    <div className="flex min-h-[200px]  w-full items-center justify-center">
      <div className="flex flex-col items-center gap-4">

        {/* Volleyball */}
        {/* <div className="animate-bounce">
          <svg viewBox="0 0 100 100" className="h-14 w-14">
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="#F4B942"
              stroke="white"
              strokeWidth="2"
            />

            <path
              d="M18 18 C40 25 55 45 58 82"
              stroke="white"
              strokeWidth="4"
              fill="none"
            />

            <path
              d="M82 18 C60 25 45 45 42 82"
              stroke="white"
              strokeWidth="4"
              fill="none"
            />

            <path
              d="M15 50 C35 38 65 38 85 50"
              stroke="white"
              strokeWidth="4"
              fill="none"
            />
          </svg>
        </div> */}

{/* <img
src="/loading.png"
alt="Volleyball"
className="h-16 w-16 animate-bounce"
/> */}
        <Volleyball className="h-14 w-14 animate-bounce text-white" />

        {/* Text */}
        <div className="flex items-center gap-2 text-gray-500">
          <span className="text-sm font-medium">
            Loading
          </span>

          <div className="flex gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce" />
            <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:200ms]" />
            <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:400ms]" />
          </div>
        </div>

      </div>
    </div>
  );
}