// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import { getDeviceId } from "@/src/lib/device";

// type ApiError = {
//   error?: string;
// };

// export default function SignupPage() {
//   const router = useRouter();

//   const [username, setUsername] =
//     useState("");

//   const [email, setEmail] =
//     useState("");

//   const [password, setPassword] =
//     useState("");

//   const [otp, setOtp] =
//     useState("");

//   const [step, setStep] = useState<
//     "signup" | "otp"
//   >("signup");

//   const [loading, setLoading] =
//     useState(false);

//   const [error, setError] =
//     useState("");

//   const [success, setSuccess] =
//     useState(false);

//   const validatePassword = (
//     pass: string
//   ) => {
//     if (pass.length < 8)
//       return "Нууц үг 8+ тэмдэгт байх ёстой";

//     if (!/[A-Z]/.test(pass))
//       return "Том үсэг оруулна уу";

//     if (!/[a-z]/.test(pass))
//       return "Жижиг үсэг оруулна уу";

//     if (!/[0-9]/.test(pass))
//       return "Тоо оруулна уу";

//     if (!/[!@#$%^&*]/.test(pass))
//       return "Тусгай тэмдэгт оруулна уу";

//     return "";
//   };

//   const signup = async () => {
//     setError("");

//     const u = username.trim();

//     const e = email
//       .trim()
//       .toLowerCase();

//     if (!u)
//       return setError(
//         "Нэвтрэх нэр оруулна уу"
//       );

//     if (!e)
//       return setError(
//         "И-мэйл оруулна уу"
//       );

//     if (!password)
//       return setError(
//         "Нууц үг оруулна уу"
//       );

//     // 🔥 username validate
//     if (u.length < 3) {
//       return setError(
//         "Нэвтрэх нэр хамгийн багадаа 3 тэмдэгт"
//       );
//     }

//     if (!/^[a-zA-Z0-9_]+$/.test(u)) {
//       return setError(
//         "Нэвтрэх нэр зөвхөн үсэг, тоо, underscore ашиглана"
//       );
//     }

//     // 🔥 gmail validate
//     if (
//       !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
//     ) {
//       return setError(
//         "И-мэйл хаяг буруу байна"
//       );
//     }

//     if (!e.endsWith("@gmail.com")) {
//       return setError(
//         "Зөвхөн И-мэйл хаяг ашиглана уу"
//       );
//     }

//     const passError =
//       validatePassword(password);

//     if (passError)
//       return setError(passError);

//     setLoading(true);

//     try {
//       const deviceId =
//         getDeviceId();

//       const res = await fetch(
//         "/api/auth/signup",
//         {
//           method: "POST",
//           headers: {
//             "Content-Type":
//               "application/json",
//           },
//           body: JSON.stringify({
//             username: u,
//             email: e,
//             password,
//             deviceId,
//           }),
//         }
//       );

//       const data =
//         (await res
//           .json()
//           .catch(() => ({}))) as ApiError;

//       if (!res.ok) {
//         setError(
//           data.error ||
//             "Алдаа гарлаа"
//         );
//         return;
//       }

//       setStep("otp");

//     } finally {
//       setLoading(false);
//     }
//   };

//   const verifyOtp = async () => {
//     setError("");

//     if (!otp.trim()) {
//       return setError(
//         "OTP код оруулна уу"
//       );
//     }

//     setLoading(true);

//     try {
//       const res = await fetch(
//         "/api/auth/verify-signup-otp",
//         {
//           method: "POST",
//           headers: {
//             "Content-Type":
//               "application/json",
//           },
//           body: JSON.stringify({
//             email: email
//               .trim()
//               .toLowerCase(),
//             otp,
//           }),
//         }
//       );

//       const data =
//         (await res
//           .json()
//           .catch(() => ({}))) as ApiError;

//       if (!res.ok) {
//         setError(
//           data.error ||
//             "OTP алдаа"
//         );
//         return;
//       }

//       setSuccess(true);

//       setTimeout(() => {
//         router.push("/login");
//       }, 1200);

//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="flex items-center justify-center min-h-[calc(80vh-100px)] bg-black text-white">
//       <div className="relative w-[340px]">

//         <div className="absolute -inset-10 rounded-[40px] bg-purple-600/30 blur-3xl animate-pulse" />

//         <div className="absolute -inset-10 rounded-[40px] bg-blue-500/20 blur-3xl animate-pulse delay-300" />

//         <div className="relative bg-black border border-white/10 rounded-3xl p-6">

//           {!success ? (
//             <>
//               <h1 className="text-center text-xl font-black mb-5">
//                 {step === "signup"
//                   ? "Бүртгэл үүсгэх"
//                   : "И-мэйл OTP баталгаажуулах"}
//               </h1>

//               {step === "signup" ? (
//                 <>
//                   <input
//                     placeholder="Нэвтрэх нэр"
//                     value={username}
//                     onChange={(e) => {
//                       setUsername(
//                         e.target.value
//                       );
//                       setError("");
//                     }}
//                     className="w-full mb-3 p-3 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none"
//                   />

//                   <input
//                     placeholder="И-мэйл"
//                     value={email}
//                     onChange={(e) => {
//                       setEmail(
//                         e.target.value
//                       );
//                       setError("");
//                     }}
//                     className="w-full mb-3 p-3 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none"
//                   />

//                   <input
//                     type="password"
//                     placeholder="Нууц үг"
//                     value={password}
//                     onChange={(e) => {
//                       setPassword(
//                         e.target.value
//                       );
//                       setError("");
//                     }}
//                     className="w-full p-3 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none"
//                   />

//                   {password && (
//                     <div className="text-[11px] mt-2 text-gray-400">
//                       8+ тэмдэгт,
//                       Том үсэг,
//                       Жижиг үсэг,
//                       Тоо,
//                       Тусгай тэмдэгт
//                     </div>
//                   )}

//                   {error && (
//                     <div className="text-red-500 text-xs mt-2 font-semibold">
//                       {error}
//                     </div>
//                   )}

//                   <button
//                     onClick={signup}
//                     disabled={loading}
//                     className="w-full py-3 mt-4 rounded-xl bg-purple-600 font-bold hover:bg-purple-500 transition disabled:opacity-60"
//                   >
//                     {loading
//                       ? "..."
//                       : "Бүртгүүлэх"}
//                   </button>
//                 </>
//               ) : (
//                 <>
//                   <div className="text-xs text-gray-400 mb-3 text-center">
//                     {email} хаяг руу OTP илгээлээ.
//                   </div>

//                   <input
//                     placeholder="OTP код"
//                     value={otp}
//                     onChange={(e) => {
//                       setOtp(
//                         e.target.value
//                       );
//                       setError("");
//                     }}
//                     className="w-full p-3 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none text-center tracking-[6px]"
//                   />

//                   {error && (
//                     <div className="text-red-500 text-xs mt-2 font-semibold">
//                       {error}
//                     </div>
//                   )}

//                   <button
//                     onClick={verifyOtp}
//                     disabled={loading}
//                     className="w-full py-3 mt-4 rounded-xl bg-purple-600 font-bold hover:bg-purple-500 transition disabled:opacity-60"
//                   >
//                     {loading
//                       ? "..."
//                       : "Баталгаажуулах"}
//                   </button>
//                 </>
//               )}

//               <div
//                 onClick={() =>
//                   router.push("/login")
//                 }
//                 className="text-center mt-4 text-xs text-white cursor-pointer hover:text-cyan-300"
//               >
//                 Нэвтрэх
//               </div>
//             </>
//           ) : (
//             <div className="text-center py-8">
//               <div className="text-green-400 text-3xl mb-2">
//                 ✓
//               </div>

//               <div className="font-bold text-lg mb-2">
//                 Амжилттай баталгаажлаа
//               </div>

//               <div className="text-xs text-gray-400">
//                 Нэвтрэх хуудас руу шилжиж байна...
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }




// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import { getDeviceId } from "@/src/lib/device";

// type ApiError = {
//   error?: string;
// };

// export default function SignupPage() {
//   const router = useRouter();

//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const validatePassword = (pass: string) => {
//     if (pass.length < 8) return "Нууц үг 8+ тэмдэгт байх ёстой";
//     if (!/[A-Z]/.test(pass)) return "Том үсэг оруулна уу";
//     if (!/[a-z]/.test(pass)) return "Жижиг үсэг оруулна уу";
//     if (!/[0-9]/.test(pass)) return "Тоо оруулна уу";
//     if (!/[!@#$%^&*]/.test(pass)) return "Тусгай тэмдэгт оруулна уу";
//     return "";
//   };

//   const signup = async () => {
//     setError("");

//     const u = username.trim();

//     if (!u) return setError("Нэвтрэх нэр оруулна уу");
//     if (!password) return setError("Нууц үг оруулна уу");

//     if (u.length < 3) {
//       return setError("Нэвтрэх нэр хамгийн багадаа 3 тэмдэгт");
//     }

//     if (!/^[a-zA-Z0-9_]+$/.test(u)) {
//       return setError("Нэвтрэх нэр зөвхөн үсэг, тоо, underscore ашиглана");
//     }

//     const passError = validatePassword(password);
//     if (passError) return setError(passError);

//     setLoading(true);

//     try {
//       const deviceId = getDeviceId();

//       const res = await fetch("/api/auth/signup", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           username: u,
//           password,
//           deviceId,
//         }),
//       });

//       const data = (await res.json().catch(() => ({}))) as ApiError;

//       if (!res.ok) {
//         setError(data.error || "Алдаа гарлаа");
//         return;
//       }

//       router.push("/login");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="flex items-center justify-center min-h-[calc(80vh-100px)] bg-black text-white">
//       <div className="relative w-[340px]">
//         <div className="absolute -inset-10 rounded-[40px] bg-purple-600/30 blur-3xl animate-pulse" />
//         <div className="absolute -inset-10 rounded-[40px] bg-blue-500/20 blur-3xl animate-pulse delay-300" />

//         <div className="relative bg-black border border-white/10 rounded-3xl p-6">
//           <h1 className="text-center text-xl font-black mb-5">
//             Бүртгэл үүсгэх
//           </h1>

//           <input
//             placeholder="Нэвтрэх нэр"
//             value={username}
//             onChange={(e) => {
//               setUsername(e.target.value);
//               setError("");
//             }}
//             className="w-full mb-3 p-3 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none"
//           />

//           <input
//             type="password"
//             placeholder="Нууц үг"
//             value={password}
//             onChange={(e) => {
//               setPassword(e.target.value);
//               setError("");
//             }}
//             className="w-full p-3 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none"
//           />

//           {password && (
//             <div className="text-[11px] mt-2 text-gray-400">
//               8+ тэмдэгт, Том үсэг, Жижиг үсэг, Тоо, Тусгай тэмдэгт
//             </div>
//           )}

//           {error && (
//             <div className="text-red-500 text-xs mt-2 font-semibold">
//               {error}
//             </div>
//           )}

//           <button
//             onClick={signup}
//             disabled={loading}
//             className="w-full py-3 mt-4 rounded-xl bg-purple-600 font-bold hover:bg-purple-500 transition disabled:opacity-60"
//           >
//             {loading ? "..." : "Бүртгүүлэх"}
//           </button>

//           <div
//             onClick={() => router.push("/login")}
//             className="text-center mt-4 text-xs text-white cursor-pointer hover:text-cyan-300"
//           >
//             Нэвтрэх
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }



"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getDeviceId } from "@/src/lib/device";

type ApiError = {
  error?: string;
};

export default function SignupPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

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

    const u = username.trim();

    if (!u) return setError("Нэвтрэх нэр оруулна уу");
    if (!password) return setError("Нууц үг оруулна уу");

    if (u.length < 3) {
      return setError("Нэвтрэх нэр хамгийн багадаа 3 тэмдэгт");
    }

    if (!/^[a-zA-Z0-9_]+$/.test(u)) {
      return setError("Нэвтрэх нэр зөвхөн үсэг, тоо, доогуур зураас ашиглана");
    }

    const passError = validatePassword(password);
    if (passError) return setError(passError);

    setLoading(true);

    try {
      const deviceId = getDeviceId();

      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: u,
          password,
          deviceId,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as ApiError;

      if (!res.ok) {
        setError(data.error || "Алдаа гарлаа");
        return;
      }

      setSuccess(true);

      setTimeout(() => {
        router.push("/login");
      }, 1200);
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
                Бүртгэл үүсгэх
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
                {loading ? "..." : "Бүртгүүлэх"}
              </button>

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

              <div className="font-bold text-lg mb-2">
                Амжилттай бүртгэл үүслээ
              </div>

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