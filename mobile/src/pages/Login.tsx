// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { Eye, EyeOff } from "lucide-react";

// import { getDeviceId } from "../lib/device";
// import { apiUrl } from "../lib/api";
// import { saveToken } from "../lib/auth";

// export default function LoginPage() {
//   const navigate = useNavigate();

//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState(false);

//   const login = async () => {
//     setError("");
//     setLoading(true);

//     try {
//       const deviceId = getDeviceId();

//       const res = await fetch(apiUrl("/api/auth/login"), {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           "x-client": "mobile",
//         },
//         body: JSON.stringify({
//           username,
//           password,
//           deviceId,
//         }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         setError(data.error || "Нэвтрэхэд алдаа гарлаа");
//         return;
//       }

//       if (!data.token) {
//         setError("App token буцаж ирсэнгүй");
//         return;
//       }

//       saveToken(data.token);

//       sessionStorage.removeItem("me_cache");
//       sessionStorage.removeItem("me_cache_at");
//       sessionStorage.setItem("showGmailProfileOnce", "1");

//       window.dispatchEvent(new Event("auth-changed"));

//       setSuccess(true);

//       setTimeout(() => {
//         navigate("/packages", {
//           replace: true,
//         });
//       }, 500);
//     } catch (err) {
//       console.error("LOGIN ERROR:", err);
//       setError("Сүлжээний алдаа гарлаа");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="flex items-center justify-center min-h-[calc(80vh-120px)] bg-black text-white px-4">
//       <div className="relative w-[340px] max-w-full">
//         <div className="absolute -inset-10 rounded-[40px] bg-blue-700/20 blur-3xl animate-pulse" />
//         <div className="absolute -inset-10 rounded-[40px] bg-blue-700/20 blur-3xl animate-pulse" />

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

//               {error && (
//                 <div className="text-red-500 text-xs mt-2 font-semibold">
//                   {error}
//                 </div>
//               )}

//               <button
//                 onClick={login}
//                 disabled={loading}
//                 className="w-full py-3 mt-4 rounded-xl bg-blue-700 font-bold active:scale-[0.98] transition disabled:opacity-60"
//               >
//                 {loading ? "..." : "Нэвтрэх"}
//               </button>

//               <div className="flex items-center justify-between gap-3">
//                 <button
//                   onClick={() => navigate("/signup")}
//                   className="mt-4 text-xs text-white"
//                 >
//                   Бүртгэл үүсгэх
//                 </button>

//                 <button
//                   onClick={() => navigate("/forgot-password")}
//                   className="mt-4 text-xs text-gray-400"
//                 >
//                   Нууц үг мартсан?
//                 </button>
//               </div>
//             </>
//           ) : (
//             <div className="text-center py-8">
//               <div className="text-green-400 text-3xl mb-2">✓</div>

//               <div className="font-bold text-lg mb-2">
//                 Амжилттай нэвтэрлээ
//               </div>

//               <div className="text-xs text-gray-400">
//                 Pro эрхийн хэсэг рүү орж байна...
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

import { apiUrl } from "../lib/api";
import { getDeviceId } from "../lib/device";
import { saveToken } from "../lib/auth";

export default function LoginPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] =
    useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState(false);

  /* =========================
     LOGIN
  ========================= */

  const login = async () => {
    if (loading) return;

    setError("");

    if (!username.trim()) {
      setError("Нэвтрэх нэрээ оруулна уу");
      return;
    }

    if (!password) {
      setError("Нууц үгээ оруулна уу");
      return;
    }

    try {
      setLoading(true);

      const deviceId =
        getDeviceId();

      const res = await fetch(
        apiUrl("/api/auth/login"),
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",

            "x-client":
              "mobile",

            "x-device-id":
              deviceId,
          },

          body: JSON.stringify({
            username:
              username.trim(),

            password,

            deviceId,
          }),

          cache: "no-store",
        },
      );

      const data =
        await res.json();

      if (!res.ok) {
        setError(
          data.error ||
            "Нэвтрэхэд алдаа гарлаа",
        );

        return;
      }

      /*
       * MOBILE AUTH
       *
       * Backend mobile login-аас
       * token буцааж байгаа тул
       * localStorage-д хадгална.
       */

      if (data.token) {
        saveToken(data.token);
      }

      setSuccess(true);

      /*
       * Хуучин auth/me cache
       * байвал цэвэрлэнэ.
       */

      sessionStorage.removeItem(
        "me_cache",
      );

      sessionStorage.removeItem(
        "me_cache_at",
      );

      sessionStorage.setItem(
        "showGmailProfileOnce",
        "1",
      );

      /*
       * Navbar/Profile зэрэг
       * auth state-аа шууд
       * refresh хийнэ.
       */

      window.dispatchEvent(
        new Event("auth-changed"),
      );

      window.setTimeout(() => {
        navigate("/packages", {
          replace: true,
        });
      }, 500);
    } catch (error) {
      console.error(
        "Mobile login error:",
        error,
      );

      setError(
        "Сервертэй холбогдоход алдаа гарлаа",
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     ENTER KEY
  ========================= */

  const handleKeyDown = (
    e: React.KeyboardEvent,
  ) => {
    if (e.key === "Enter") {
      login();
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

          {/* ================= TOP GLOW ================= */}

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

          {/* ================= BOTTOM GLOW ================= */}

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

              {/* ================= HEADER ================= */}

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
                  Нэвтрэх
                </h1>

              </div>

              {/* ================= USERNAME ================= */}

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
                    setUsername(
                      e.target.value,
                    );

                    setError("");
                  }}
                  onKeyDown={
                    handleKeyDown
                  }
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

              {/* ================= PASSWORD ================= */}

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
                    autoComplete="current-password"
                    placeholder="Нууц үг"
                    value={password}
                    onChange={(e) => {
                      setPassword(
                        e.target.value,
                      );

                      setError("");
                    }}
                    onKeyDown={
                      handleKeyDown
                    }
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
                      setShowPassword(
                        (v) => !v,
                      )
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
                      active:scale-90
                      transition
                    "
                  >

                    {showPassword ? (
                      <EyeOff
                        size={17}
                      />
                    ) : (
                      <Eye
                        size={17}
                      />
                    )}

                  </button>

                </div>

              </div>

              {/* ================= ERROR ================= */}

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

              {/* ================= LOGIN ================= */}

              <button
                type="button"
                onClick={login}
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
                {loading
                  ? "..."
                  : "Нэвтрэх"}
              </button>

              {/* ================= BOTTOM LINKS ================= */}

              <div
                className="
                  mt-5
                  pt-4
                  border-t
                  border-white/[0.06]
                  flex
                  items-center
                  justify-between
                  gap-3
                "
              >

                <button
                  type="button"
                  onClick={() =>
                    navigate("/signup")
                  }
                  className="
                    text-[11px]
                    font-semibold
                    text-violet-300
                    active:opacity-70
                    transition
                  "
                >
                  Бүртгэл үүсгэх
                </button>

                <button
                  type="button"
                  onClick={() =>
                navigate("/forgot-password")
                  }
                  className="
                    text-[11px]
                    font-medium
                    text-gray-500
                    active:text-white
                    transition
                  "
                >
                  Нууц үг мартсан?
                </button>

              </div>

            </div>

          ) : (

            /* ================= SUCCESS ================= */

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
                Амжилттай нэвтэрлээ
              </div>

              <div className="mt-2 text-xs text-gray-500">
                Үргэлжлүүлж байна...
              </div>

            </div>

          )}

        </div>

      </div>
    </div>
  );
}