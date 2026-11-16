"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";



import {
  Gem, Diamond, User2, Globe, Phone, LogOut, X, Dices
} from "lucide-react";

import { useRouter, usePathname } from "next/navigation";
import { getDeviceId } from "@/src/lib/device";
import Image from "next/image";

type MeResponse = {
  user: string | null;

  email?: string | null;

  hasEmail?: boolean;

  isPro: boolean;

  proExpires?: string | null;

  forceLogout?: boolean;
};

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [menuAnimated, setMenuAnimated] = useState(false);

  useEffect(() => {
    if (open) {
      setMenuVisible(true);

      let frame2 = 0;

      const frame1 = requestAnimationFrame(() => {
        frame2 = requestAnimationFrame(() => {
          setMenuAnimated(true);
        });
      });

      return () => {
        cancelAnimationFrame(frame1);
        cancelAnimationFrame(frame2);
      };
    }

    setMenuAnimated(false);

    const timer = setTimeout(() => {
      setMenuVisible(false);
    }, 350);

    return () => clearTimeout(timer);
  }, [open]);

  const [showProfile, setShowProfile] = useState(false);

  const [gmail, setGmail] = useState("");

  const [otp, setOtp] = useState("");

  const [otpSent, setOtpSent] = useState(false);

  const [profileError, setProfileError] = useState("");

  const [loadingOtp, setLoadingOtp] = useState(false);

  const [me, setMe] = useState<MeResponse>({
    user: null,
    isPro: false,
  });

  const [loadingMe, setLoadingMe] = useState(true);

  const router = useRouter();

  const pathname = usePathname();

  const redirectedRef = useRef(false);

  const fetchMe = async (force = false) => {
    try {
      if (!force) {
        const cachedMe = sessionStorage.getItem("me_cache");
        const cachedAt = Number(sessionStorage.getItem("me_cache_at") || 0);

        if (cachedMe && Date.now() - cachedAt < 5 * 60 * 1000) {
          setMe(JSON.parse(cachedMe));
          setLoadingMe(false);
          return;
        }
      }

      const deviceId = getDeviceId();

      const res = await fetch("/api/auth/me", {
        cache: "no-store",
        headers: {
          "x-device-id": deviceId,
        },
      });

      if (res.status === 503) {
        setLoadingMe(false);
        return;
      }

      const data: MeResponse = await res.json();

      const onAuthPage = pathname === "/login" || pathname === "/signup";

      if (data.forceLogout) {
        sessionStorage.removeItem("me_cache");
        sessionStorage.removeItem("me_cache_at");

        setMe({ user: null, isPro: false });

        if (!onAuthPage && !redirectedRef.current) {
          redirectedRef.current = true;
          router.replace("/login");
        }

        return;
      }

      redirectedRef.current = false;

      sessionStorage.setItem("me_cache", JSON.stringify(data));
      sessionStorage.setItem("me_cache_at", String(Date.now()));

      setMe(data);
    } catch {
      setLoadingMe(false);
      return;
    } finally {
      setLoadingMe(false);
    }
  };

  useEffect(() => {
    fetchMe();

    const onFocus = () => fetchMe(true);

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        fetchMe(true);
      }
    };

    const onAuthChanged = () => fetchMe(true);

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("auth-changed", onAuthChanged);

    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("auth-changed", onAuthChanged);
    };
  }, []);

  useEffect(() => {
    if (!loadingMe && me.user && !me.hasEmail) {
      const key = `gmail-popup-${me.user}`;

      const alreadyShown = sessionStorage.getItem(key);

      if (!alreadyShown) {
        setShowProfile(true);
        sessionStorage.setItem(key, "1");
      }
    }
  }, [loadingMe, me]);

  const logout = async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
    });

    setMe({
      user: null,
      isPro: false,
    });

    router.replace("/login");
  };

  const proDaysLeft = me.proExpires
    ? Math.max(
        0,

        Math.ceil(
          (new Date(me.proExpires).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24),
        ),
      )
    : 0;

  return (
    <>
      <nav className="bg-[#05070D] text-white px-4 py-3">
        <div className="flex justify-between items-center gap-2">
          <Link href="/news">
            <Image
              src="/volleylogo2.png"
              alt="VNL Logo"
              width={90}
              height={100}
              className="object-contain"
            />
          </Link>

          <div className="flex items-center gap-2 ml-auto">
            {loadingMe ? (
              <div className="w-20 h-9 rounded-full bg-white/10 animate-pulse" />
            ) : me.user ? (

<button
  onClick={() => setShowProfile(true)}
  className="
    group relative flex max-w-[210px] items-center
    gap-2 overflow-hidden rounded-full
    border border-white/15
    bg-gradient-to-r from-[#222329] via-[#211e2b] to-[#27183c]
    py-1.5 pl-3 pr-2
    shadow-[0_3px_16px_rgba(0,0,0,0.35)]
    transition-all duration-300
    hover:border-purple-400/40
    active:scale-[0.97]
  "
>
  <User2 className="h-4 w-4 shrink-0 text-white/80" />

  <span className="truncate text-[12px] font-bold text-white">
    {me.user}
  </span>

  {me.isPro && (
    <>
      <span className="mx-0.5 h-5 w-px shrink-0 bg-white/20" />

      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center">
        {/* Animated glow */}
        <span
          className="
            absolute inset-0 rounded-full
            bg-gradient-to-r from-purple-500/40 via-fuchsia-400/40 to-cyan-400/40
            blur-md animate-pulse
          "
        />

        {/* Diamond */}
        <Gem
          strokeWidth={1.8}
          className="
            relative z-10 h-6 w-6
            fill-purple-400/15
            text-[#d8b4fe]
            drop-shadow-[0_0_7px_rgba(192,132,252,0.9)]
            animate-[diamondFloat_3s_ease-in-out_infinite]
          "
        />
      </span>
    </>
  )}
</button>

            ) : (
              <Link
                href="/login"
                className="px-3 py-2 rounded-full border border-white/20 hover:bg-white/10 text-xs font-semibold"
              >
                Нэвтрэх
              </Link>
            )}

            <button
              className="md:hidden text-2xl"
              onClick={() => setOpen(!open)}
            >
              ☰
            </button>

            <div className="hidden md:flex items-center gap-3 ml-4">
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2 py-1">
                <Link
                  href="/ranking"
                  className="group flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold text-white/90 hover:text-white hover:bg-white/10 transition"
                >
                  <Globe className="w-4 h-4" />
                  Дэлхийн чансаа
                </Link>

                <Link
                  href="/contact"
                  className="group flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold text-white/90 hover:text-white hover:bg-white/10 transition"
                >
                  <Phone className="w-4 h-4" />
                  Холбогдох
                </Link>
                <Link
                  href="/prediction"
                  className="group flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold text-white/90 hover:text-white hover:bg-white/10 transition"
                >
                  <Dices className="w-4 h-4" />
                  Таамаг
                </Link>
              </div>

              <div className="flex items-center gap-2 pl-2">
                {!me.user ? (
                  <>
                    <Link
                      href="/login"
                      className="px-4 py-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-sm font-semibold transition"
                    >
                      Нэвтрэх
                    </Link>

                    <Link
                      href="/signup"
                      className="px-4 py-2 rounded-full text-sm font-bold text-black bg-white hover:bg-white/90 transition"
                    >
                      Бүртгүүлэх
                    </Link>
                  </>
                ) : (
                  <button
                    onClick={logout}
                    className="group flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/15 border border-red-400/30 hover:bg-red-500/25 transition text-sm font-semibold"
                  >
                    <LogOut className="w-4 h-4" />
                    Гарах
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* MOBILE */}

        {/* MOBILE — BOTTOM SHEET */}
        {menuVisible && (
          <div className="fixed inset-0 z-[150] md:hidden">
            {/* BACKDROP */}
            <div
              className={`absolute inset-0 bg-black/70 backdrop-blur-[5px] transition-opacity duration-300 ease-out ${
                menuAnimated ? "opacity-100" : "opacity-0"
              }`}
              onClick={() => setOpen(false)}
            />

            {/* SHEET */}
            <div
              className={`
    absolute bottom-0 left-0 right-0
    overflow-hidden
    rounded-t-[28px]
    border border-white/10
    bg-[#141416]
    px-5 pt-2
    pb-[calc(env(safe-area-inset-bottom)+24px)]
    text-white
    shadow-[0_-15px_60px_rgba(0,0,0,0.6)]
    transform-gpu
    transition-transform

duration-[350ms]
ease-[cubic-bezier(0.22,1,0.36,1)]
${menuAnimated ? "translate-y-0" : "translate-y-full"}

  `}
            >
              {/* DRAG HANDLE */}
              <div className="mx-auto mb-4 h-[4px] w-10 rounded-full bg-white/20" />

              {/* HEADER */}
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="mb-1 text-[9px] font-black uppercase tracking-[2px] text-[#ff3b85]">
                    VOLLEYLIVE
                  </p>
                  <h2 className="text-[17px] font-black">Бусад хэсгүүд</h2>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10"
                >
                  <X size={17} />
                </button>
              </div>

              {/* MENU GRID */}
              <div className="grid grid-cols-2 gap-2.5">
                {me.user && (
                  <button
                    onClick={() => {
                      setOpen(false);
                      setShowProfile(true);
                    }}
                    className="flex items-center gap-2.5 rounded-[15px] border border-white/10 bg-white/[0.035] p-2.5 text-left transition active:scale-[0.98]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
                      <User2 size={19} />
                    </span>
                    <span className="text-[11px] font-bold">Бүртгэл</span>
                  </button>
                )}

                <Link
                  href="/ranking"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-[15px] border border-white/10 bg-white/[0.035] p-2.5 transition active:scale-[0.98]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                    <Globe size={19} />
                  </span>
                  <span className="text-[11px] font-bold">Дэлхийн чансаа</span>
                </Link>

                <Link
                  href="/contact"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-[15px] border border-white/10 bg-white/[0.035] p-2.5 transition active:scale-[0.98]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                    <Phone size={19} />
                  </span>
                  <span className="text-[11px] font-bold">Холбогдох</span>
                </Link>

                <Link
                  href="/prediction"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-[15px] border border-white/10 bg-white/[0.035] p-2.5 transition active:scale-[0.98]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink-500/15 text-pink-400">
                    <Dices size={19} />
                  </span>
                  <span className="text-[11px] font-bold">Таамаг</span>
                </Link>

                {!me.user ? (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 rounded-[15px] border border-white/10 bg-white/[0.035] p-2.5 transition active:scale-[0.98]"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
                        <User2 size={19} />
                      </span>
                      <span className="text-[11px] font-bold">Нэвтрэх</span>
                    </Link>

                    <Link
                      href="/signup"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 rounded-[15px] border border-white/10 bg-white/[0.035] p-2.5 transition active:scale-[0.98]"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink-500/15 text-pink-400">
                        <User2 size={19} />
                      </span>
                      <span className="text-[11px] font-bold">Бүртгүүлэх</span>
                    </Link>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setOpen(false);
                      logout();
                    }}
                    className="flex items-center gap-2.5 rounded-[15px] border border-red-500/15 bg-red-500/[0.06] p-2.5 text-left transition active:scale-[0.98]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
                      <LogOut size={19} />
                    </span>
                    <span className="text-[11px] font-bold text-red-300">
                      Гарах
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* PROFILE MODAL */}
      {showProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setShowProfile(false)}
          />
          <div className=""></div>
          <div className="relative w-full max-w-[390px] overflow-hidden rounded-[32px] border border-white/10 bg-[#070b18] text-white shadow-[0_0_60px_rgba(124,58,237,0.35)]">
            <div className="absolute -top-24 -left-24 h-56 w-56 rounded-full bg-purple-600/30 blur-3xl" />
            <div className="absolute -bottom-24 -right-24 h-56 w-56 rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="relative p-6">
              <button
                onClick={() => setShowProfile(false)}
                className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 p-2 hover:bg-white/10 transition"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 border border-white/10">
                  <User2 className="h-7 w-7 text-purple-200" />
                </div>

                <div className="min-w-0">
                  <div className="text-xs text-white/50">Бүртгэл</div>
                  <div className="truncate text-xl font-black">{me.user}</div>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-white/50">Pro эрх</div>
                    <div className="mt-1 text-lg font-black text-purple-200">
                      {me.isPro ? `${proDaysLeft} хоног үлдсэн` : "Идэвхигүй"}
                    </div>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/15 border border-purple-300/20">
                    <Gem className="h-6 w-6 text-purple-200 drop-shadow-[0_0_12px_rgba(216,180,254,0.9)]" />
                  </div>
                </div>
              </div>

              <div className="mt-3 rounded-3xl border border-white/10 bg-white/[0.04] p-4">
                <div className="text-xs text-white/50">И-мэйл хаяг</div>

                {me.hasEmail ? (
                  <div className="mt-1 break-all font-bold text-white">
                    {me.email}
                  </div>
                ) : (
                  <div className="mt-3">
                    <div className="mb-3 rounded-2xl border border-yellow-400/20 bg-yellow-400/10 p-3 text-xs text-yellow-100">
                      Gmail холбоогүй байна. Нууц үг сэргээх боломжтой болгохын
                      тулд Gmail холбож баталгаажуулна уу.
                    </div>

                    {!otpSent ? (
                      <>
                        <input
                          placeholder="Gmail"
                          value={gmail}
                          onChange={(e) => {
                            setGmail(e.target.value);
                            setProfileError("");
                          }}
                          className="w-full rounded-2xl border border-white/10 bg-[#121726] p-3 outline-none focus:border-purple-300"
                        />

                        <button
                          onClick={async () => {
                            setProfileError("");
                            setLoadingOtp(true);

                            try {
                              const res = await fetch("/api/auth/link-gmail", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ gmail }),
                              });

                              const data = await res.json();

                              if (!res.ok) {
                                setProfileError(data.error || "Алдаа гарлаа");
                                return;
                              }

                              setOtpSent(true);
                            } finally {
                              setLoadingOtp(false);
                            }
                          }}
                          className="mt-3 w-full rounded-2xl bg-purple-600 py-3 font-black hover:bg-purple-500 transition disabled:opacity-60"
                          disabled={loadingOtp}
                        >
                          {loadingOtp ? "..." : "Код авах"}
                        </button>
                      </>
                    ) : (
                      <>
                        <input
                          placeholder="OTP код"
                          value={otp}
                          onChange={(e) => {
                            setOtp(e.target.value);
                            setProfileError("");
                          }}
                          className="w-full rounded-2xl border border-white/10 bg-[#121726] p-3 text-center tracking-[6px] outline-none focus:border-green-300"
                        />

                        <button
                          onClick={async () => {
                            setProfileError("");

                            const res = await fetch(
                              "/api/auth/verify-link-gmail",
                              {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ gmail, otp }),
                              },
                            );

                            const data = await res.json();

                            if (!res.ok) {
                              setProfileError(data.error || "Алдаа гарлаа");
                              return;
                            }

                            window.location.reload();
                          }}
                          className="mt-3 w-full rounded-2xl bg-green-600 py-3 font-black hover:bg-green-500 transition"
                        >
                          Баталгаажуулах
                        </button>
                      </>
                    )}

                    {profileError && (
                      <div className="mt-3 rounded-2xl border border-red-400/20 bg-red-500/10 p-3 text-xs font-semibold text-red-300">
                        {profileError}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                onClick={() => setShowProfile(false)}
                className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 py-3 text-sm font-bold hover:bg-white/10 transition"
              >
                Хаах
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
