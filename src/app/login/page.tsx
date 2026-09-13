"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getDeviceId } from "@/src/lib/device";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
const [showPassword, setShowPassword] = useState(false);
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

// setSuccess(true);

// sessionStorage.setItem("showGmailProfileOnce", "1");

// setTimeout(() => {
//   router.push("/packages");
// }, 1000);

setSuccess(true);

sessionStorage.removeItem("me_cache");
sessionStorage.removeItem("me_cache_at");

sessionStorage.setItem("showGmailProfileOnce", "1");

window.dispatchEvent(new Event("auth-changed"));

setTimeout(() => {
  router.refresh();
  router.push("/packages");
}, 300);




  };

return (
  <div className="min-h-[calc(80vh-120px)] bg-black text-white px-4 py-6 flex items-center justify-center">
    <div className="w-full max-w-[430px]">
      <div
        className="
          relative
          overflow-hidden
          rounded-[28px]
          border border-white/10
          bg-[#12111d]
          px-5
          sm:px-6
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

                <span className="text-[10px] tracking-[0.28em] font-bold text-violet-300/80">
                  VOLLEYLIVE
                </span>
              </div>

              <h1 className="text-[25px] font-extrabold tracking-tight">
                Нэвтрэх
              </h1>

              {/* <p className="mt-2 text-[13px] leading-5 text-gray-400">
                Бүртгэлээрээ нэвтэрч VolleyLive-ийг үргэлжлүүлэн ашиглана уу.
              </p> */}
            </div>

            {/* USERNAME */}
            <div className="mb-3">
              <label className="block mb-2 text-[11px] font-semibold text-gray-400">
                Нэвтрэх нэр
              </label>

              <input
                placeholder="Нэвтрэх нэр"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError("");
                }}
                className="
                  w-full
                  rounded-[14px]
                  border border-white/10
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
              <label className="block mb-2 text-[11px] font-semibold text-gray-400">
                Нууц үг
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Нууц үг"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  className="
                    w-full
                    rounded-[14px]
                    border border-white/10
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
                  onClick={() => setShowPassword((v) => !v)}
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
                    hover:text-white
                    hover:bg-white/[0.05]
                    transition
                  "
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                className="
                  mt-3
                  rounded-xl
                  border border-red-500/20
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

            {/* LOGIN BUTTON */}
            <button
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
                hover:from-violet-500
                hover:to-fuchsia-500
                active:scale-[0.985]
                disabled:opacity-60
              "
            >
              {loading ? "..." : "Нэвтрэх"}
            </button>

            {/* BOTTOM LINKS */}
            <div
              className="
                mt-5
                pt-4
                border-t border-white/[0.06]
                flex
                items-center
                justify-between
                gap-3
              "
            >
              <button
                type="button"
                onClick={() => router.push("/signup")}
                className="
                  text-[11px]
                  font-semibold
                  text-violet-300
                  hover:text-violet-200
                  transition
                "
              >
                Бүртгэл үүсгэх
              </button>

              <button
                type="button"
                onClick={() => router.push("/forgot-password")}
                className="
                  text-[11px]
                  font-medium
                  text-gray-500
                  hover:text-white
                  transition
                "
              >
                Нууц үг мартсан?
              </button>
            </div>
          </div>
        ) : (
          <div className="relative text-center py-10">
            <div
              className="
                mx-auto
                mb-4
                w-14
                h-14
                rounded-2xl
                border border-emerald-500/20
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
              Шууд дамжуулалт руу орж байна...
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);
}
