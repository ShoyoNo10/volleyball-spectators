"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ApiError = { error?: string };

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");

  const [step, setStep] = useState<"email" | "reset">("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const sendOtp = async () => {
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = (await res.json().catch(() => ({}))) as ApiError;

      if (!res.ok) {
        setError(data.error || "Алдаа гарлаа");
        return;
      }

      setStep("reset");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    setError("");

    if (password.length < 8) {
      setError("Password 8+ тэмдэгт");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, password }),
      });

      const data = (await res.json().catch(() => ({}))) as ApiError;

      if (!res.ok) {
        setError(data.error || "Алдаа гарлаа");
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push("/login"), 1200);
    } finally {
      setLoading(false);
    }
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
                Нууц үг сэргээх
              </h1>

              <p className="mt-2 text-[13px] leading-5 text-gray-400">
                {step === "email"
                  ? "Бүртгэлтэй и-мэйл хаягаа оруулаад баталгаажуулах код аваарай."
                  : "И-мэйлээр ирсэн кодоо оруулаад шинэ нууц үгээ тохируулна уу."}
              </p>
            </div>

            {/* STEP INDICATOR */}
            <div className="mb-6 flex items-center">
              <div className="flex items-center gap-2">
                <div
                  className={`
                    w-7
                    h-7
                    rounded-full
                    flex
                    items-center
                    justify-center
                    text-xs
                    font-bold
                    transition

                    ${
                      step === "email"
                        ? "bg-violet-600 text-white shadow-[0_0_20px_rgba(124,58,237,0.6)]"
                        : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                    }
                  `}
                >
                  {step === "email" ? "1" : "✓"}
                </div>

                <span
                  className={`
                    text-xs
                    font-semibold

                    ${
                      step === "email"
                        ? "text-white"
                        : "text-gray-500"
                    }
                  `}
                >
                  И-мэйл
                </span>
              </div>

              <div className="mx-3 h-px flex-1 bg-white/10" />

              <div
                className={`
                  flex
                  items-center
                  gap-2

                  ${step === "email" ? "opacity-40" : ""}
                `}
              >
                <div
                  className={`
                    w-7
                    h-7
                    rounded-full
                    flex
                    items-center
                    justify-center
                    text-xs
                    font-bold

                    ${
                      step === "reset"
                        ? "bg-violet-600 text-white shadow-[0_0_20px_rgba(124,58,237,0.6)]"
                        : "bg-white/10"
                    }
                  `}
                >
                  2
                </div>

                <span className="text-xs font-semibold">
                  Сэргээх
                </span>
              </div>
            </div>

            {step === "email" ? (
              <>
                {/* EMAIL */}
                <div>
                  <label className="block mb-2 text-[11px] font-semibold text-gray-400">
                    И-мэйл хаяг
                  </label>

                  <input
                    type="email"
                    placeholder="example@gmail.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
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

                <button
                  onClick={sendOtp}
                  disabled={loading}
                  className="
                    mt-5
                    w-full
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
                  {loading ? "..." : "Код авах"}
                </button>
              </>
            ) : (
              <>
                {/* OTP */}
                <div className="mb-3">
                  <label className="block mb-2 text-[11px] font-semibold text-gray-400">
                    Баталгаажуулах код
                  </label>

                  <input
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value);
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
                      text-center
                      text-base
                      font-bold
                      tracking-[8px]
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
                    Шинэ нууц үг
                  </label>

                  <input
                    type="password"
                    placeholder="Шинэ нууц үг"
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

                  {password && (
                    <div className="mt-2 flex items-center gap-2 text-[10px] text-gray-500">
                      <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                      Хамгийн багадаа 8 тэмдэгт
                    </div>
                  )}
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

                <button
                  onClick={resetPassword}
                  disabled={loading}
                  className="
                    mt-5
                    w-full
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
                  {loading ? "..." : "Нууц үг солих"}
                </button>
              </>
            )}

            {/* BACK LOGIN */}
            <div className="mt-5 pt-4 border-t border-white/[0.06] text-center">
              <span className="text-[11px] text-gray-500">
                Нууц үгээ санасан уу?{" "}
              </span>

              <button
                type="button"
                onClick={() => router.push("/login")}
                className="
                  text-[11px]
                  font-bold
                  text-violet-300
                  hover:text-violet-200
                  transition
                "
              >
                Нэвтрэх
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
              Нууц үг солигдлоо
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
