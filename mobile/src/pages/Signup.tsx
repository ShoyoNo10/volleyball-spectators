// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { Eye, EyeOff } from "lucide-react";

// import { getDeviceId } from "../lib/device";
// import { apiUrl } from "../lib/api";

// type ApiError = {
//   error?: string;
// };

// export default function SignupPage() {
//   const navigate = useNavigate();

//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState(false);

//   const validatePassword = (pass: string) => {
//     if (pass.length < 8) {
//       return "Нууц үг хамгийн багадаа 8 тэмдэгт байх ёстой";
//     }

//     return "";
//   };

//   const signup = async () => {
//     setError("");

//     const u = username.trim();

//     if (!u) {
//       setError("Нэвтрэх нэр оруулна уу");
//       return;
//     }

//     if (!password) {
//       setError("Нууц үг оруулна уу");
//       return;
//     }

//     if (u.length < 3) {
//       setError("Нэвтрэх нэр хамгийн багадаа 3 тэмдэгт");
//       return;
//     }

//     if (!/^[a-zA-Z0-9_]+$/.test(u)) {
//       setError(
//         "Нэвтрэх нэр зөвхөн үсэг, тоо, доогуур зураас ашиглана",
//       );
//       return;
//     }

//     const passError = validatePassword(password);

//     if (passError) {
//       setError(passError);
//       return;
//     }

//     setLoading(true);

//     try {
//       const deviceId = getDeviceId();

//       const res = await fetch(apiUrl("/api/auth/signup"), {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           "x-client": "mobile",
//         },
//         body: JSON.stringify({
//           username: u,
//           password,
//           deviceId,
//         }),
//       });

//       const data = (await res
//         .json()
//         .catch(() => ({}))) as ApiError;

//       if (!res.ok) {
//         setError(data.error || "Алдаа гарлаа");
//         return;
//       }

//       setSuccess(true);

//       setTimeout(() => {
//         navigate("/login", {
//           replace: true,
//         });
//       }, 1200);
//     } catch (err) {
//       console.error("SIGNUP ERROR:", err);
//       setError("Сүлжээний алдаа гарлаа");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="flex items-center justify-center min-h-[calc(80vh-100px)] bg-black text-white px-4">
//       <div className="relative w-[340px] max-w-full">
//         <div className="absolute -inset-10 rounded-[40px] bg-purple-600/30 blur-3xl animate-pulse" />
//         <div className="absolute -inset-10 rounded-[40px] bg-blue-500/20 blur-3xl animate-pulse" />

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

//               <div className="relative">
//                 <input
//                   type={showPassword ? "text" : "password"}
//                   placeholder="Нууц үг"
//                   value={password}
//                   onChange={(e) => {
//                     setPassword(e.target.value);
//                     setError("");
//                   }}
//                   className="w-full p-3 pr-11 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none"
//                 />

//                 <button
//                   type="button"
//                   onClick={() => setShowPassword((v) => !v)}
//                   className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
//                 >
//                   {showPassword ? (
//                     <EyeOff size={18} />
//                   ) : (
//                     <Eye size={18} />
//                   )}
//                 </button>
//               </div>

//               {password && (
//                 <div className="text-[11px] mt-2 text-gray-400">
//                   Хамгийн багадаа 8 тэмдэгт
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
//                 className="w-full py-3 mt-4 rounded-xl bg-purple-600 font-bold active:scale-[0.98] transition disabled:opacity-60"
//               >
//                 {loading ? "..." : "Бүртгүүлэх"}
//               </button>

//               <button
//                 onClick={() => navigate("/login")}
//                 className="w-full text-center mt-4 text-xs text-white"
//               >
//                 Нэвтрэх
//               </button>
//             </>
//           ) : (
//             <div className="text-center py-8">
//               <div className="text-green-400 text-3xl mb-2">✓</div>

//               <div className="font-bold text-lg mb-2">
//                 Амжилттай бүртгэл үүслээ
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





import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

import { getDeviceId } from "../lib/device";
import { apiUrl } from "../lib/api";

type ApiError = {
  error?: string;
};

export default function SignupPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const validatePassword = (pass: string) => {
    if (pass.length < 8) {
      return "Нууц үг хамгийн багадаа 8 тэмдэгт байх ёстой";
    }

    return "";
  };

  const signup = async () => {
    if (loading) return;

    setError("");

    const u = username.trim();

    if (!u) {
      setError("Нэвтрэх нэр оруулна уу");
      return;
    }

    if (!password) {
      setError("Нууц үг оруулна уу");
      return;
    }

    if (u.length < 3) {
      setError("Нэвтрэх нэр хамгийн багадаа 3 тэмдэгт");
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(u)) {
      setError(
        "Нэвтрэх нэр зөвхөн үсэг, тоо, доогуур зураас ашиглана",
      );
      return;
    }

    const passError = validatePassword(password);

    if (passError) {
      setError(passError);
      return;
    }

    try {
      setLoading(true);

      const deviceId = getDeviceId();

      const res = await fetch(
        apiUrl("/api/auth/signup"),
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            "x-client": "mobile",
            "x-device-id": deviceId,
          },

          body: JSON.stringify({
            username: u,
            password,
            deviceId,
          }),

          cache: "no-store",
        },
      );

      const data = (await res
        .json()
        .catch(() => ({}))) as ApiError;

      if (!res.ok) {
        setError(data.error || "Алдаа гарлаа");
        return;
      }

      setSuccess(true);

      window.setTimeout(() => {
        navigate("/login", {
          replace: true,
        });
      }, 1200);
    } catch (err) {
      console.error("SIGNUP ERROR:", err);

      setError("Сүлжээний алдаа гарлаа");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent,
  ) => {
    if (e.key === "Enter") {
      signup();
    }
  };

  return (
    <div
      className="
        min-h-[calc(100vh-120px)]
        bg-black
        text-white
        px-4
        py-6
        pb-28
        flex
        items-center
        justify-center
      "
    >
      <div className="w-full max-w-[430px]">
        <div
          className="
            relative
            overflow-hidden
            rounded-[28px]
            border
            border-white/10
            bg-[#12111d]
            px-5
            py-7
            shadow-[0_30px_80px_rgba(0,0,0,0.7)]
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

          {/* BOTTOM GLOW */}

          <div
            className="
              pointer-events-none
              absolute
              -bottom-28
              -right-20
              w-[280px]
              h-[220px]
              rounded-full
              bg-fuchsia-500/[0.06]
              blur-[80px]
            "
          />

          {!success ? (
            <div className="relative">
              {/* HEADER */}

              <div className="mb-7">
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

                  <span
                    className="
                      text-[10px]
                      tracking-[0.28em]
                      font-bold
                      text-violet-300/80
                    "
                  >
                    VOLLEYLIVE
                  </span>
                </div>

                <h1
                  className="
                    text-[25px]
                    font-extrabold
                    tracking-tight
                  "
                >
                  Бүртгэл үүсгэх
                </h1>
              </div>

              {/* USERNAME */}

              <div className="mb-3">
                <label
                  className="
                    block
                    mb-2
                    text-[11px]
                    font-semibold
                    text-gray-400
                  "
                >
                  Нэвтрэх нэр
                </label>

                <input
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="Нэвтрэх нэр"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError("");
                  }}
                  onKeyDown={handleKeyDown}
                  className="
                    w-full
                    rounded-[14px]
                    border
                    border-white/10
                    bg-gradient-to-br
                    from-[#191820]
                    to-[#111018]
                    px-4
                    py-3.5
                    text-sm
                    text-white
                    placeholder:text-gray-600
                    outline-none
                    transition
                    focus:border-violet-500/50
                    focus:ring-2
                    focus:ring-violet-500/10
                  "
                />
              </div>

              {/* PASSWORD */}

              <div>
                <label
                  className="
                    block
                    mb-2
                    text-[11px]
                    font-semibold
                    text-gray-400
                  "
                >
                  Нууц үг
                </label>

                <div className="relative">
                  <input
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    autoComplete="new-password"
                    placeholder="Нууц үг"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    onKeyDown={handleKeyDown}
                    className="
                      w-full
                      rounded-[14px]
                      border
                      border-white/10
                      bg-gradient-to-br
                      from-[#191820]
                      to-[#111018]
                      px-4
                      py-3.5
                      pr-12
                      text-sm
                      text-white
                      placeholder:text-gray-600
                      outline-none
                      transition
                      focus:border-violet-500/50
                      focus:ring-2
                      focus:ring-violet-500/10
                    "
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((v) => !v)
                    }
                    className="
                      absolute
                      right-3
                      top-1/2
                      -translate-y-1/2
                      w-8
                      h-8
                      rounded-lg
                      flex
                      items-center
                      justify-center
                      text-gray-500
                      transition
                      active:scale-90
                    "
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>

                {password && (
                  <div
                    className="
                      mt-2
                      flex
                      items-center
                      gap-2
                      text-[10px]
                      text-gray-500
                    "
                  >
                    <span
                      className="
                        w-1.5
                        h-1.5
                        rounded-full
                        bg-violet-500
                      "
                    />

                    Хамгийн багадаа 8 тэмдэгт
                  </div>
                )}
              </div>

              {/* ERROR */}

              {error && (
                <div
                  className="
                    mt-3
                    rounded-xl
                    border
                    border-red-500/20
                    bg-red-500/[0.07]
                    px-3
                    py-2.5
                    text-[11px]
                    font-semibold
                    text-red-400
                  "
                >
                  {error}
                </div>
              )}

              {/* SIGNUP BUTTON */}

              <button
                type="button"
                onClick={signup}
                disabled={loading}
                className="
                  relative
                  mt-5
                  w-full
                  overflow-hidden
                  rounded-[14px]
                  bg-gradient-to-r
                  from-violet-600
                  to-fuchsia-600
                  py-3.5
                  text-sm
                  font-extrabold
                  text-white
                  shadow-[0_10px_30px_rgba(124,58,237,0.25)]
                  transition
                  active:scale-[0.985]
                  disabled:opacity-60
                "
              >
                {loading ? "..." : "Бүртгүүлэх"}
              </button>

              {/* LOGIN */}

              <div
                className="
                  mt-5
                  pt-4
                  border-t
                  border-white/[0.06]
                  text-center
                "
              >
                <button
                  type="button"
                  onClick={() =>
                    navigate("/login")
                  }
                  className="
                    text-[11px]
                    font-bold
                    text-violet-300
                    transition
                    active:opacity-70
                  "
                >
                  Нэвтрэх
                </button>
              </div>
            </div>
          ) : (
            /* SUCCESS */

            <div className="relative text-center py-10">
              <div
                className="
                  mx-auto
                  mb-4
                  w-14
                  h-14
                  rounded-2xl
                  border
                  border-emerald-500/20
                  bg-emerald-500/10
                  flex
                  items-center
                  justify-center
                  text-emerald-400
                  text-2xl
                  font-black
                "
              >
                ✓
              </div>

              <div className="font-extrabold text-lg">
                Амжилттай бүртгэл үүслээ
              </div>

              <div className="mt-2 text-xs text-gray-500">
                Нэвтрэх хуудас руу шилжиж байна...
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}