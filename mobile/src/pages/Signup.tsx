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

    setLoading(true);

    try {
      const deviceId = getDeviceId();

      const res = await fetch(apiUrl("/api/auth/signup"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-client": "mobile",
        },
        body: JSON.stringify({
          username: u,
          password,
          deviceId,
        }),
      });

      const data = (await res
        .json()
        .catch(() => ({}))) as ApiError;

      if (!res.ok) {
        setError(data.error || "Алдаа гарлаа");
        return;
      }

      setSuccess(true);

      setTimeout(() => {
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

  return (
    <div className="flex items-center justify-center min-h-[calc(80vh-100px)] bg-black text-white px-4">
      <div className="relative w-[340px] max-w-full">
        <div className="absolute -inset-10 rounded-[40px] bg-purple-600/30 blur-3xl animate-pulse" />
        <div className="absolute -inset-10 rounded-[40px] bg-blue-500/20 blur-3xl animate-pulse" />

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

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Нууц үг"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  className="w-full p-3 pr-11 rounded-xl bg-[#121726] border border-white/10 focus:border-cyan-400 outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {password && (
                <div className="text-[11px] mt-2 text-gray-400">
                  Хамгийн багадаа 8 тэмдэгт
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
                className="w-full py-3 mt-4 rounded-xl bg-purple-600 font-bold active:scale-[0.98] transition disabled:opacity-60"
              >
                {loading ? "..." : "Бүртгүүлэх"}
              </button>

              <button
                onClick={() => navigate("/login")}
                className="w-full text-center mt-4 text-xs text-white"
              >
                Нэвтрэх
              </button>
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