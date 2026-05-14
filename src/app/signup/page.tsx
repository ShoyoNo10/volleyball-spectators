// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import { Info } from "lucide-react";
// import { getDeviceId } from "@/src/lib/device";

// type ApiError = { error?: string; resetSec?: number };

// export default function SignupPage() {
//   const router = useRouter();

//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState(false);

//   // popup state
//   const [showWarn, setShowWarn] = useState(false);
//   const [confirmedWarn, setConfirmedWarn] = useState(false);

//   const validatePassword = (pass: string) => {
//     if (pass.length < 8) return "Нууц үг 8+ тэмдэгт байх ёстой";
//     if (!/[A-Z]/.test(pass)) return "Том үсэг оруулна уу";
//     if (!/[a-z]/.test(pass)) return "Жижиг үсэг оруулна уу";
//     if (!/[0-9]/.test(pass)) return "Тоо оруулна уу";
//     if (!/[!@#$%^&*]/.test(pass)) return "Тусгай тэмдэгт оруулна уу";
//     return "";
//   };

//   const doSignup = async () => {
//     setError("");

//     const u = username.trim();
//     if (!u) return setError("Username оруулна уу");
//     if (!password) return setError("Нууц үг оруулна уу");

//     const passError = validatePassword(password);
//     if (passError) return setError(passError);

//     setLoading(true);

//     try {
//       const deviceId = getDeviceId();

//       const res = await fetch("/api/auth/signup", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ username: u, password, deviceId }),
//       });

//       const data = (await res.json().catch(() => ({}))) as ApiError;

//       if (!res.ok) {
//         if (res.status === 429) {
//           setError("Хэт олон оролдлого. 24 цагийн дараа дахин оролдоно уу.");
//         } else {
//           setError(data.error || "Алдаа гарлаа");
//         }
//         return;
//       }

//       setSuccess(true);
//       setTimeout(() => router.push("/login"), 1200);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const signup = async () => {
//     if (!confirmedWarn) {
//       setShowWarn(true);
//       return;
//     }
//     await doSignup();
//   };

//   // popup нээлттэй үед ESC
//   useEffect(() => {
//     const onKeyDown = (e: KeyboardEvent) => {
//       if (e.key === "Escape" && showWarn) setShowWarn(false);
//     };
//     window.addEventListener("keydown", onKeyDown);
//     return () => window.removeEventListener("keydown", onKeyDown);
//   }, [showWarn]);

//   return (
//     <div className="flex items-center justify-center min-h-[calc(80vh-100px)] bg-black text-white">
//       <div className="relative w-[340px]">
//         <div className="absolute -inset-10 rounded-[40px] bg-purple-600/30 blur-3xl animate-pulse" />
//         <div className="absolute -inset-10 rounded-[40px] bg-blue-500/20 blur-3xl animate-pulse delay-300" />

//         {/* card */}
//         <div className="relative bg-black border border-white/10 rounded-3xl p-6">
//           {!success ? (
//             <>
//               <h1 className="text-center text-xl font-black mb-5">
//                 Бүртгэл үүсгэх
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

//               {password && (
//                 <div className="text-[11px] mt-2 text-gray-400">
//                   8+ тэмдэгт, Том үсэг, Жижиг үсэг, Тоо, Тусгай тэмдэгт
//                 </div>
//               )}

//               {error && (
//                 <div className="text-red-500 text-xs mt-2 font-semibold">
//                   {error}
//                 </div>
//               )}

//               <button
//                 onClick={signup}
//                 disabled={loading}
//                 className="w-full py-3 mt-4 rounded-xl bg-purple-600 font-bold hover:bg-purple-500 transition disabled:opacity-60 disabled:hover:bg-purple-600"
//               >
//                 {loading ? "..." : "Бүртгүүлэх"}
//               </button>

//               <div
//                 onClick={() => router.push("/login")}
//                 className="text-center mt-4 text-xs text-white cursor-pointer"
//               >
//                 Нэвтрэх
//               </div>
//             </>
//           ) : (
//             <div className="text-center py-8">
//               <div className="text-green-400 text-3xl mb-2">✓</div>
//               <div className="font-bold text-lg mb-2">
//                 Амжилттай бүртгэгдлээ
//               </div>
//               <div className="text-xs text-gray-400">
//                 Нэвтрэх хуудас руу шилжиж байна...
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* WARNING POPUP */}
//       {showWarn && !success && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/70 backdrop-blur-sm"
//             onClick={() => setShowWarn(false)}
//           />

//           <div className="relative w-full max-w-[420px]">
//             <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-red-600 via-red-500 to-red-600 blur opacity-60" />

//             <div className="relative rounded-3xl border border-white/10 bg-[#050812] p-6 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
//               <div className="text-lg font-bold mb-2 flex items-center gap-2">
//                 Анхааруулга <Info size={20} />
//               </div>

//               <div className="text-sm text-gray-300 leading-relaxed">
//                 Нэвтрэх нэр болон нууц үгээ мартсан тохиолдолд сэргээх
//                 боломжгүй. Иймд мартахгүй нууц үг сонгох эсвэл мэдээллээ хадгалж
//                 авна уу.
//               </div>

//               <div className="mt-5 flex gap-3">
//                 <button
//                   onClick={() => setShowWarn(false)}
//                   className="flex-1 py-2.5 rounded-xl border border-white/15 text-gray-200 hover:bg-white/5 transition"
//                 >
//                   Буцах
//                 </button>

//                 <button
//                   onClick={() => {
//                     setConfirmedWarn(true);
//                     setShowWarn(false);
//                     doSignup();
//                   }}
//                   className="flex-1 py-2.5 rounded-xl bg-purple-600 font-bold hover:bg-purple-500 transition"
//                 >
//                   Ойлголоо, үргэлжлүүлэх
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }




"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getDeviceId } from "@/src/lib/device";

type ApiError = { error?: string };

export default function SignupPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");

  const [step, setStep] = useState<"signup" | "otp">("signup");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const validatePassword = (pass: string) => {
    if (pass.length < 8) return "Нууц үг 8+ тэмдэгт байх ёстой";
    if (!/[A-Z]/.test(pass)) return "Том үсэг оруулна уу";
    if (!/[a-z]/.test(pass)) return "Жижиг үсэг оруулна уу";
    if (!/[0-9]/.test(pass)) return "Тоо оруулна уу";
    if (!/[!@#$%^&*]/.test(pass)) return "Тусгай тэмдэгт оруулна уу";
    return "";
  };

  const signup = async () => {
    setError("");

    const e = email.trim().toLowerCase();

    if (!e) return setError("Gmail оруулна уу");
    if (!password) return setError("Нууц үг оруулна уу");

    const passError = validatePassword(password);
    if (passError) return setError(passError);

    setLoading(true);

    try {
      const deviceId = getDeviceId();

      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: e, password, deviceId }),
      });

      const data = (await res.json().catch(() => ({}))) as ApiError;

      if (!res.ok) {
        setError(data.error || "Алдаа гарлаа");
        return;
      }

      setStep("otp");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    setError("");

    if (!otp.trim()) return setError("OTP код оруулна уу");

    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-signup-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), otp }),
      });

      const data = (await res.json().catch(() => ({}))) as ApiError;

      if (!res.ok) {
        setError(data.error || "OTP алдаа");
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push("/login"), 1200);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(80vh-100px)] bg-black text-white">
      <div className="relative w-[340px]">
        <div className="absolute -inset-10 rounded-[40px] bg-purple-600/30 blur-3xl animate-pulse" />
        <div className="absolute -inset-10 rounded-[40px] bg-blue-500/20 blur-3xl animate-pulse delay-300" />

        <div className="relative bg-black border border-white/10 rounded-3xl p-6">
          {!success ? (
            <>
              <h1 className="text-center text-xl font-black mb-5">
                {step === "signup" ? "Бүртгэл үүсгэх" : "Gmail OTP баталгаажуулах"}
              </h1>

              {step === "signup" ? (
                <>
                  <input
                    placeholder="Gmail"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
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

                  {password && (
                    <div className="text-[11px] mt-2 text-gray-400">
                      8+ тэмдэгт, Том үсэг, Жижиг үсэг, Тоо, Тусгай тэмдэгт
                    </div>
                  )}

                  {error && (
                    <div className="text-red-500 text-xs mt-2 font-semibold">
                      {error}
                    </div>
                  )}

                  <button
                    onClick={signup}
                    disabled={loading}
                    className="w-full py-3 mt-4 rounded-xl bg-purple-600 font-bold hover:bg-purple-500 transition disabled:opacity-60"
                  >
                    {loading ? "..." : "OTP авах"}
                  </button>
                </>
              ) : (
                <>
                  <div className="text-xs text-gray-400 mb-3 text-center">
                    {email} хаяг руу 6 оронтой OTP илгээлээ.
                  </div>

                  <input
                    placeholder="OTP код"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value);
                      setError("");
                    }}
                    className="w-full p-3 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none text-center tracking-[6px]"
                  />

                  {error && (
                    <div className="text-red-500 text-xs mt-2 font-semibold">
                      {error}
                    </div>
                  )}

                  <button
                    onClick={verifyOtp}
                    disabled={loading}
                    className="w-full py-3 mt-4 rounded-xl bg-purple-600 font-bold hover:bg-purple-500 transition disabled:opacity-60"
                  >
                    {loading ? "..." : "Баталгаажуулах"}
                  </button>
                </>
              )}

              <div
                onClick={() => router.push("/login")}
                className="text-center mt-4 text-xs text-white cursor-pointer hover:text-cyan-300"
              >
                Нэвтрэх
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <div className="text-green-400 text-3xl mb-2">✓</div>
              <div className="font-bold text-lg mb-2">Амжилттай баталгаажлаа</div>
              <div className="text-xs text-gray-400">
                Нэвтрэх хуудас руу шилжиж байна...
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}