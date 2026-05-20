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
    <div className="flex items-center justify-center min-h-[calc(80vh-120px)] bg-black text-white">
      <div className="relative w-[340px]">
        <div className="absolute -inset-10 rounded-[40px] bg-blue-700/20 blur-3xl animate-[pulse_1.2s_ease-in-out_infinite]" />
        <div className="absolute -inset-10 rounded-[40px] bg-blue-700/20 blur-3xl animate-[pulse_1.6s_ease-in-out_infinite]" />

        <div className="relative bg-black border border-white/10 rounded-3xl p-6">
          {!success ? (
            <>
              <h1 className="text-center text-xl font-extrabold mb-5">
                Нууц үг сэргээх
              </h1>

              {step === "email" ? (
                <>
                  <input
                    placeholder="И-мэйл"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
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
                    onClick={sendOtp}
                    disabled={loading}
                    className="w-full py-3 mt-4 rounded-xl bg-blue-700 font-bold hover:bg-cyan-500 transition disabled:opacity-60"
                  >
                    {loading ? "..." : "Код авах"}
                  </button>
                </>
              ) : (
                <>
                  <input
                    placeholder="OTP код"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value);
                      setError("");
                    }}
                    className="w-full mb-3 p-3 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none text-center tracking-[6px]"
                  />

                  <input
                    type="password"
                    placeholder="Шинэ нууц үг"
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
                    onClick={resetPassword}
                    disabled={loading}
                    className="w-full py-3 mt-4 rounded-xl bg-blue-700 font-bold hover:bg-cyan-500 transition disabled:opacity-60"
                  >
                    {loading ? "..." : "Нууц үг солих"}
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
              <div className="font-bold text-lg mb-2">Нууц үг солигдлоо</div>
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
