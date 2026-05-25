// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import { getDeviceId } from "@/src/lib/device";

// export default function LoginPage() {
//   const router = useRouter();

//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading] = useState(false);

//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState(false);

//   const login = async () => {
//     setError("");
//     setLoading(true);

//     const deviceId = getDeviceId();

//     const res = await fetch("/api/auth/login", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ username, password, deviceId }),
//     });

//     const data = await res.json();
//     setLoading(false);

//     if (!res.ok) {
//       setError(data.error || "Нэвтрэхэд алдаа гарлаа");
//       return;
//     }

//     setSuccess(true);

//     setTimeout(() => {
//       router.push("/packages");
//     }, 1000);
//   };

//   return (
//     <div className="flex items-center justify-center min-h-[calc(80vh-120px)] bg-black text-white">
//       <div className="relative w-[340px]">
//         {/* 🔥 animated glow background */}
//         <div className="absolute -inset-10 rounded-[40px] bg-blue-700/20 blur-3xl animate-[pulse_1.2s_ease-in-out_infinite]" />
//         <div className="absolute -inset-10 rounded-[40px] bg-blue-700/20 blur-3xl animate-[pulse_1.6s_ease-in-out_infinite]" />

//         {/* card */}
//         <div className="relative bg-black border border-white/10 rounded-3xl p-6">
//           {!success ? (
//             <>
//               <h1 className="text-center text-xl font-extrabold mb-5">
//                 Нэвтрэх
//               </h1>

//               <input
//                 placeholder="Нэвтрэх нэр"
//                 value={username}
//                 onChange={(e) => {
//                   setUsername(e.target.value);
//                   setError("");
//                 }}
//                 className="w-full mb-3 p-3 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none"
//               />

//               <input
//                 type="password"
//                 placeholder="Нууц үг"
//                 value={password}
//                 onChange={(e) => {
//                   setPassword(e.target.value);
//                   setError("");
//                 }}
//                 className="w-full p-3 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none"
//               />

//               {error && (
//                 <div className="text-red-500 text-xs mt-2 font-semibold">
//                   {error}
//                 </div>
//               )}

//               <button
//                 onClick={login}
//                 disabled={loading}
//                 className="w-full py-3 mt-4 rounded-xl bg-blue-700 font-bold hover:bg-cyan-500 transition disabled:opacity-60"
//               >
//                 {loading ? "..." : "Нэвтрэх"}
//               </button>
//               <div className="w-fill flex items-center justify-between ">
//                 {" "}
//                 <div
//                   onClick={() => router.push("/signup")}
//                   className="text-center mt-4 text-xs text-white cursor-pointer hover:text-cyan-300"
//                 >
//                   Бүртгэл үүсгэх
//                 </div>
//                 <div
//                   onClick={() => router.push("/forgot-password")}
//                   className="text-right mt-4 text-xs text-gray-400 cursor-pointer hover:text-cyan-300"
//                 >
//                   Нууц үг мартсан?
//                 </div>
//               </div>
//             </>
//           ) : (
//             <div className="text-center py-8">
//               <div className="text-green-400 text-3xl mb-2">✓</div>
//               <div className="font-bold text-lg mb-2">Амжилттай нэвтэрлээ</div>
//               <div className="text-xs text-gray-400">
//                 Шууд дамжуулалт руу орж байна...
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }






"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getDeviceId } from "@/src/lib/device";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const login = async () => {
    setError("");
    setLoading(true);

    const deviceId = getDeviceId();

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, deviceId }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Нэвтрэхэд алдаа гарлаа");
      return;
    }

setSuccess(true);

sessionStorage.setItem("showGmailProfileOnce", "1");

setTimeout(() => {
  router.push("/packages");
}, 1000);
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(80vh-120px)] bg-black text-white">
      <div className="relative w-[340px]">
        {/* 🔥 animated glow background */}
        <div className="absolute -inset-10 rounded-[40px] bg-blue-700/20 blur-3xl animate-[pulse_1.2s_ease-in-out_infinite]" />
        <div className="absolute -inset-10 rounded-[40px] bg-blue-700/20 blur-3xl animate-[pulse_1.6s_ease-in-out_infinite]" />

        {/* card */}
        <div className="relative bg-black border border-white/10 rounded-3xl p-6">
          {!success ? (
            <>
              <h1 className="text-center text-xl font-extrabold mb-5">
                Нэвтрэх
              </h1>

              <input
                placeholder="Нэвтрэх нэр"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError("");
                }}
                className="w-full mb-3 p-3 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none"
              />

              <input
                type="password"
                placeholder="Нууц үг"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                className="w-full p-3 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none"
              />

              {error && (
                <div className="text-red-500 text-xs mt-2 font-semibold">
                  {error}
                </div>
              )}

              <button
                onClick={login}
                disabled={loading}
                className="w-full py-3 mt-4 rounded-xl bg-blue-700 font-bold hover:bg-cyan-500 transition disabled:opacity-60"
              >
                {loading ? "..." : "Нэвтрэх"}
              </button>
              <div className="w-fill flex items-center justify-between ">
                {" "}
                <div
                  onClick={() => router.push("/signup")}
                  className="text-center mt-4 text-xs text-white cursor-pointer hover:text-cyan-300"
                >
                  Бүртгэл үүсгэх
                </div>
                <div
                  onClick={() => router.push("/forgot-password")}
                  className="text-right mt-4 text-xs text-gray-400 cursor-pointer hover:text-cyan-300"
                >
                  Нууц үг мартсан?
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <div className="text-green-400 text-3xl mb-2">✓</div>
              <div className="font-bold text-lg mb-2">Амжилттай нэвтэрлээ</div>
              <div className="text-xs text-gray-400">
                Шууд дамжуулалт руу орж байна...
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
