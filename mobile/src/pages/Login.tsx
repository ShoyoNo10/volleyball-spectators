import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

import { getDeviceId } from "../lib/device";
import { apiUrl } from "../lib/api";
import { saveToken } from "../lib/auth";

export default function LoginPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const login = async () => {
    setError("");
    setLoading(true);

    try {
      const deviceId = getDeviceId();

      const res = await fetch(apiUrl("/api/auth/login"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-client": "mobile",
        },
        body: JSON.stringify({
          username,
          password,
          deviceId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Нэвтрэхэд алдаа гарлаа");
        return;
      }

      if (!data.token) {
        setError("App token буцаж ирсэнгүй");
        return;
      }

      saveToken(data.token);

      sessionStorage.removeItem("me_cache");
      sessionStorage.removeItem("me_cache_at");
      sessionStorage.setItem("showGmailProfileOnce", "1");

      window.dispatchEvent(new Event("auth-changed"));

      setSuccess(true);

      setTimeout(() => {
        navigate("/packages", {
          replace: true,
        });
      }, 500);
    } catch (err) {
      console.error("LOGIN ERROR:", err);
      setError("Сүлжээний алдаа гарлаа");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(80vh-120px)] bg-black text-white px-4">
      <div className="relative w-[340px] max-w-full">
        <div className="absolute -inset-10 rounded-[40px] bg-blue-700/20 blur-3xl animate-pulse" />
        <div className="absolute -inset-10 rounded-[40px] bg-blue-700/20 blur-3xl animate-pulse" />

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

              {error && (
                <div className="text-red-500 text-xs mt-2 font-semibold">
                  {error}
                </div>
              )}

              <button
                onClick={login}
                disabled={loading}
                className="w-full py-3 mt-4 rounded-xl bg-blue-700 font-bold active:scale-[0.98] transition disabled:opacity-60"
              >
                {loading ? "..." : "Нэвтрэх"}
              </button>

              <div className="flex items-center justify-between gap-3">
                <button
                  onClick={() => navigate("/signup")}
                  className="mt-4 text-xs text-white"
                >
                  Бүртгэл үүсгэх
                </button>

                <button
                  onClick={() => navigate("/forgot-password")}
                  className="mt-4 text-xs text-gray-400"
                >
                  Нууц үг мартсан?
                </button>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <div className="text-green-400 text-3xl mb-2">✓</div>

              <div className="font-bold text-lg mb-2">
                Амжилттай нэвтэрлээ
              </div>

              <div className="text-xs text-gray-400">
                Pro эрхийн хэсэг рүү орж байна...
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}