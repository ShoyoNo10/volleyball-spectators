
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, LogIn, ShoppingBag } from "lucide-react";

export default function ShopAdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/shop/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Нэвтрэх боломжгүй");
      }

      router.replace("/shop/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Алдаа гарлаа"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#12111d] px-5 pb-28 text-white">
      <form
        onSubmit={login}
        className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#1c1b29] p-7"
      >
        <div className="mb-7 flex items-center gap-3">
          <div className="rounded-2xl bg-violet-600/20 p-4 text-violet-300">
            <ShoppingBag size={27} />
          </div>
          <div>
            <p className="text-[10px] font-black tracking-widest text-violet-400">
              VOLLEYLIVE SHOP
            </p>
            <h1 className="text-2xl font-black">Admin Login</h1>
          </div>
        </div>

        <label className="mb-2 block text-xs font-bold text-white/60">
          Нэвтрэх нэр
        </label>
        <input
          required
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="mb-5 w-full rounded-xl border border-white/10 bg-[#252433] p-3.5 text-sm outline-none focus:border-violet-500"
        />

        <label className="mb-2 block text-xs font-bold text-white/60">
          Нууц үг
        </label>
        <input
          required
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#252433] p-3.5 text-sm outline-none focus:border-violet-500"
        />

        {error && (
          <p className="mt-4 text-xs text-red-400">{error}</p>
        )}

        <button
          disabled={loading}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 text-sm font-black hover:bg-violet-500 disabled:opacity-50"
        >
          {loading ? (
            "Нэвтэрч байна..."
          ) : (
            <>
              <LogIn size={18} /> Нэвтрэх
            </>
          )}
        </button>

        <p className="mt-5 flex items-center justify-center gap-2 text-[11px] text-white/30">
          <LockKeyhole size={13} />
          Зөвхөн админд зориулсан
        </p>
      </form>
    </main>
  );
}
