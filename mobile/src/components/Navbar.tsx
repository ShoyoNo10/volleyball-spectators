import { useEffect, useRef, useState } from "react";

import { Link, useLocation, useNavigate } from "react-router-dom";

import { Gem, User2, Globe, Phone, LogOut, X, Dices } from "lucide-react";

import { getDeviceId } from "../lib/device";
import { apiUrl } from "../lib/api";
import { authHeaders } from "../lib/auth";
import { removeToken } from "../lib/auth";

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

  const navigate = useNavigate();
  const { pathname } = useLocation();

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

const res = await fetch(
  apiUrl("/api/auth/me"),
  {
    cache: "no-store",

    headers: {
      "x-device-id": deviceId,
      "x-client": "mobile",
      ...authHeaders(),
    },
  },
);

      if (res.status === 503) {
        setLoadingMe(false);
        return;
      }

      const data: MeResponse = await res.json();

      const onAuthPage = pathname === "/login" || pathname === "/signup";

      if (data.forceLogout) {
        sessionStorage.removeItem("me_cache");
        sessionStorage.removeItem("me_cache_at");

        setMe({
          user: null,
          isPro: false,
        });

        if (!onAuthPage && !redirectedRef.current) {
          redirectedRef.current = true;
          navigate("/login", {
            replace: true,
          });
        }

        return;
      }

      redirectedRef.current = false;

      sessionStorage.setItem("me_cache", JSON.stringify(data));

      sessionStorage.setItem("me_cache_at", String(Date.now()));

      setMe(data);
    } catch (error) {
      console.error("fetchMe error:", error);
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

  // const logout = async () => {
  //   try {
  //     await fetch(apiUrl("/api/auth/logout"), {
  //       method: "POST",
  //       credentials: "include",
  //     });
  //   } catch (error) {
  //     console.error(error);
  //   }

  //   sessionStorage.removeItem("me_cache");

  //   sessionStorage.removeItem("me_cache_at");

  //   setMe({
  //     user: null,
  //     isPro: false,
  //   });

  //   navigate("/login", {
  //     replace: true,
  //   });
  // };


  const logout = async () => {
  try {
    await fetch(
      apiUrl("/api/auth/logout"),
      {
        method: "POST",
        headers: {
          "x-client": "mobile",
        },
      },
    );
  } catch (error) {
    console.error(error);
  }

  removeToken();

  sessionStorage.removeItem("me_cache");
  sessionStorage.removeItem("me_cache_at");

  setMe({
    user: null,
    isPro: false,
  });

  navigate("/login", {
    replace: true,
  });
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
      <nav className="ios-safe-top bg-[#05070D] text-white px-4 py-3">
        <div className="flex justify-between items-center gap-2">
          <Link to="/news">
            <img
              src="/volleylogo2.png"
              alt="VolleyLive"
              className="w-[90px] h-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-2 ml-auto">
            {loadingMe ? (
              <div className="w-20 h-9 rounded-full bg-white/10 animate-pulse" />
            ) : me.user ? (
              <button
                onClick={() => setShowProfile(true)}
                className="
                  flex
                  items-center
                  gap-2
                  px-3
                  py-2
                  rounded-full
                  bg-white/10
                  border
                  border-white/10
                  max-w-40
                "
              >
                <User2 className="w-4 h-4 opacity-80 shrink-0" />

                <span className="text-xs font-semibold truncate">
                  {me.user}
                </span>

                {me.isPro && (
                  <Gem
                    className="w-4 h-4 shrink-0 text-purple-300"
                    style={{
                      filter: "drop-shadow(0 0 8px rgba(192,132,252,.9))",
                    }}
                  />
                )}
              </button>
            ) : (
              <Link
                to="/login"
                className="
                  px-3
                  py-2
                  rounded-full
                  border
                  border-white/20
                  text-xs
                  font-semibold
                "
              >
                Нэвтрэх
              </Link>
            )}

            <button className="text-2xl" onClick={() => setOpen(!open)}>
              ☰
            </button>
          </div>
        </div>

        <div
          className={`
            overflow-hidden
            transition-all
            duration-300
            ${open ? "max-h-[500px] opacity-100 mt-3" : "max-h-0 opacity-0"}
          `}
        >
          <div className="flex flex-col">
            <div className="flex flex-col space-y-2">
              {me.user && (
                <button
                  onClick={() => setShowProfile(true)}
                  className="
                    flex
                    items-center
                    gap-2
                    rounded-full
                    border
                    border-white/10
                    bg-white/5
                    px-3
                    py-2
                  "
                >
                  <User2 size={18} />
                  Бүртгэл
                </button>
              )}

              <Link
                to="/ranking"
                onClick={() => setOpen(false)}
                className="
                  flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-white/10
                  bg-white/5
                  px-3
                  py-2
                "
              >
                <Globe size={18} />
                Дэлхийн чансаа
              </Link>

              <Link
                to="/contact"
                onClick={() => setOpen(false)}
                className="
                  flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-white/10
                  bg-white/5
                  px-3
                  py-2
                "
              >
                <Phone size={18} />
                Холбогдох
              </Link>
                            <Link
                to="/predictions"
                onClick={() => setOpen(false)}
                className="
                  flex
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-white/10
                  bg-white/5
                  px-3
                  py-2
                "
              >
                <Dices size={18} />
                Таамаг
              </Link>
            </div>

            <div className="border-t border-white/20 my-3" />

            {!me.user ? (
              <div className="flex flex-col space-y-2">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="
                    text-center
                    py-2
                    rounded-md
                    border
                    border-white/20
                  "
                >
                  Нэвтрэх
                </Link>

                <Link
                  to="/signup"
                  onClick={() => setOpen(false)}
                  className="
                    text-center
                    py-2
                    rounded-md
                    bg-white
                    text-black
                    font-bold
                  "
                >
                  Бүртгүүлэх
                </Link>
              </div>
            ) : (
              <button
                onClick={logout}
                className="
                  text-center
                  py-2
                  rounded-md
                  bg-red-500/20
                  border
                  border-red-400/40
                "
              >
                <span className="flex justify-center items-center gap-2">
                  <LogOut size={17} />
                  Гарах
                </span>
              </button>
            )}
          </div>
        </div>
      </nav>

      {showProfile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setShowProfile(false)}
          />

          <div
            className="
              relative
              w-full
              max-w-[390px]
              overflow-hidden
              rounded-[32px]
              border
              border-white/10
              bg-[#070b18]
              text-white
              shadow-[0_0_60px_rgba(124,58,237,0.35)]
            "
          >
            <div className="absolute -top-24 -left-24 h-56 w-56 rounded-full bg-purple-600/30 blur-3xl" />

            <div className="absolute -bottom-24 -right-24 h-56 w-56 rounded-full bg-cyan-500/20 blur-3xl" />

            <div className="relative p-6">
              <button
                onClick={() => setShowProfile(false)}
                className="
                  absolute
                  right-4
                  top-4
                  rounded-full
                  border
                  border-white/10
                  bg-white/5
                  p-2
                "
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
                    <Gem className="h-6 w-6 text-purple-200" />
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
                          className="
                            w-full
                            rounded-2xl
                            border
                            border-white/10
                            bg-[#121726]
                            p-3
                            outline-none
                          "
                        />

                        <button
                          disabled={loadingOtp}
                          onClick={async () => {
                            setProfileError("");
                            setLoadingOtp(true);

                            try {
                              const res = await fetch(
                                apiUrl("/api/auth/link-gmail"),
                                {
                                  method: "POST",

                                  credentials: "include",

                                  headers: {
                                    "Content-Type": "application/json",
                                  },

                                  body: JSON.stringify({
                                    gmail,
                                  }),
                                },
                              );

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
                          className="
                            mt-3
                            w-full
                            rounded-2xl
                            bg-purple-600
                            py-3
                            font-black
                            disabled:opacity-60
                          "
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
                          className="
                            w-full
                            rounded-2xl
                            border
                            border-white/10
                            bg-[#121726]
                            p-3
                            text-center
                            tracking-[6px]
                            outline-none
                          "
                        />

                        <button
                          onClick={async () => {
                            setProfileError("");

                            const res = await fetch(
                              apiUrl("/api/auth/verify-link-gmail"),
                              {
                                method: "POST",

                                credentials: "include",

                                headers: {
                                  "Content-Type": "application/json",
                                },

                                body: JSON.stringify({
                                  gmail,
                                  otp,
                                }),
                              },
                            );

                            const data = await res.json();

                            if (!res.ok) {
                              setProfileError(data.error || "Алдаа гарлаа");

                              return;
                            }

                            setOtpSent(false);

                            await fetchMe(true);
                          }}
                          className="
                            mt-3
                            w-full
                            rounded-2xl
                            bg-green-600
                            py-3
                            font-black
                          "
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
                className="
                  mt-4
                  w-full
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/5
                  py-3
                  text-sm
                  font-bold
                "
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
