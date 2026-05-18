// "use client";

// import Link from "next/link";
// import { useEffect, useRef, useState } from "react";
// import { Gem, User2, Globe, Phone, LogOut } from "lucide-react";
// import { useRouter, usePathname } from "next/navigation";
// import { getDeviceId } from "@/src/lib/device";
// import Image from "next/image";

// type MeResponse = {
//   user: string | null;
//   isPro: boolean;
//   forceLogout?: boolean;
// };

// export default function Navbar() {
//   const [open, setOpen] = useState(false);
//   const [me, setMe] = useState<MeResponse>({ user: null, isPro: false });
//   const [loadingMe, setLoadingMe] = useState(true);

//   const router = useRouter();
//   const pathname = usePathname();
//   const redirectedRef = useRef(false);

//   const fetchMe = async () => {
//     try {
//       const deviceId = getDeviceId();

//       const res = await fetch("/api/auth/me", {
//         cache: "no-store",
//         headers: {
//           "cache-control": "no-cache",
//           "x-device-id": deviceId,
//         },
//       });

//       const data: MeResponse = await res.json();
//       const onAuthPage = pathname === "/login" || pathname === "/signup";

//       if (data.forceLogout) {
//         setMe({ user: null, isPro: false });

//         if (!onAuthPage && !redirectedRef.current) {
//           redirectedRef.current = true;
//           router.replace("/login");
//         }
//         return;
//       }

//       redirectedRef.current = false;
//       setMe({ user: data.user, isPro: !!data.isPro });
//     } catch {
//       setMe({ user: null, isPro: false });
//     } finally {
//       setLoadingMe(false);
//     }
//   };

//   useEffect(() => {
//     fetchMe();

//     const onFocus = () => fetchMe();
//     const onVisible = () => {
//       if (document.visibilityState === "visible") fetchMe();
//     };

//     window.addEventListener("focus", onFocus);
//     document.addEventListener("visibilitychange", onVisible);

//     return () => {
//       window.removeEventListener("focus", onFocus);
//       document.removeEventListener("visibilitychange", onVisible);
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [pathname]);

//   const logout = async () => {
//     await fetch("/api/auth/logout", { method: "POST" });
//     setMe({ user: null, isPro: false });
//     router.replace("/login");
//   };

//   return (
//     <nav className="bg-vnl text-white px-4 py-3">
//       <div className="flex justify-between items-center gap-2">
//         <Link
//           href="/news"
//         >
//           <Image
//             src="/volleylogo.png"
//             alt="VNL Logo"
//             width={120}
//             height={100}
//             className="object-contain"
//           />
//         </Link>
//         {/* <h1 className="font-bold text-lg md:text-xl shrink-0">VOLLEY LIVE</h1> */}

//         {/* RIGHT AREA */}
//         <div className="flex items-center gap-2 ml-auto">
//           {/* ✅ Username / Login button — GADNA TALD (☰-ийн хажууд) */}
//           {loadingMe ? (
//             <div className="w-20 h-9 rounded-full bg-white/10 animate-pulse" />
//           ) : me.user ? (
//             <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/10 border border-white/10 max-w-40">
//               <User2 className="w-4 h-4 opacity-80 shrink-0" />
//               <span className="text-xs font-semibold truncate">{me.user}</span>
//               {me.isPro && (
//                 <>
//                   {/* gradient defs */}
//                   <svg width="0" height="0" className="absolute">
//                     <defs>
//                       <linearGradient
//                         id="proGem"
//                         x1="0%"
//                         y1="0%"
//                         x2="100%"
//                         y2="100%"
//                       >
//                         <stop offset="0%" stopColor="#e9d5ff" />
//                         <stop offset="40%" stopColor="#e9d5ff" />
//                         <stop offset="70%" stopColor="#e9d5ff" />
//                         <stop offset="100%" stopColor="#e9d5ff" />
//                       </linearGradient>
//                     </defs>
//                   </svg>

//                   <Gem
//                     className="w-4 h-4 shrink-0"
//                     // stroke="url(#proGem)"
//                     style={{
//                       filter: `
//           drop-shadow(0 0 6px rgba(168,85,247,0.9))
//           drop-shadow(0 0 12px rgba(192,132,252,0.9))
//           drop-shadow(0 0 22px rgba(168,85,247,0.8))
//           drop-shadow(0 0 38px rgba(147,51,234,0.7))
//         `,
//                     }}
//                   />
//                 </>
//               )}
//             </div>
//           ) : (
//             <Link
//               href="/login"
//               className="px-3 py-2 rounded-full border border-white/20 hover:bg-white/10 text-xs font-semibold"
//             >
//               Нэвтрэх
//             </Link>
//           )}

//           {/* Mobile button */}
//           <button
//             className="md:hidden text-2xl"
//             onClick={() => setOpen(!open)}
//             aria-label="menu"
//           >
//             ☰
//           </button>

//           {/* ✅ Desktop menu — GOY BOLGOSON (mobile-д огт нөлөөгүй) */}
//           <div className="hidden md:flex items-center gap-3 ml-4">
//             {/* Links group */}
//             <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2 py-1">
//               <Link
//                 href="/ranking"
//                 className="group flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold text-white/90 hover:text-white hover:bg-white/10 transition"
//               >
//                 <Globe className="w-4 h-4 opacity-80 group-hover:opacity-100" />
//                 <span className="relative">
//                   Дэлхийн чансаа
//                   <span className="absolute -bottom-1 left-0 h-[2px] w-0 bg-white/70 group-hover:w-full transition-all" />
//                 </span>
//               </Link>
//               <Link
//                 href="/contact"
//                 className="group flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold text-white/90 hover:text-white hover:bg-white/10 transition"
//               >
//                 <Phone className="w-4 h-4 opacity-80 group-hover:opacity-100" />
//                 <span className="relative">
//                   Холбогдох
//                   <span className="absolute -bottom-1 left-0 h-[2px] w-0 bg-white/70 group-hover:w-full transition-all" />
//                 </span>
//               </Link>
//             </div>

//             {/* Auth group */}
//             <div className="flex items-center gap-2 pl-2">
//               {!me.user ? (
//                 <>
//                   <Link
//                     href="/login"
//                     className="px-4 py-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-sm font-semibold transition"
//                   >
//                     Нэвтрэх
//                   </Link>

//                   <Link
//                     href="/signup"
//                     className="
//                       px-4 py-2 rounded-full text-sm font-bold text-black
//                       bg-white hover:bg-white/90 transition
//                       shadow-[0_0_0_1px_rgba(255,255,255,0.25)]
//                     "
//                   >
//                     Бүртгүүлэх
//                   </Link>
//                 </>
//               ) : (
//                 <button
//                   onClick={logout}
//                   className="
//                     group flex items-center gap-2 px-4 py-2 rounded-full
//                     bg-red-500/15 border border-red-400/30
//                     hover:bg-red-500/25 hover:border-red-300/40 transition
//                     text-sm font-semibold
//                   "
//                 >
//                   <LogOut className="w-4 h-4 opacity-80 group-hover:opacity-100" />
//                   Гарах
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Mobile menu (өөрчлөхгүй) */}
// <div
//   className={`
//     md:hidden overflow-hidden transition-all duration-300 ease-in-out
//     ${open ? "max-h-[500px] opacity-100 mt-3" : "max-h-0 opacity-0"}
//   `}
// >
//   <div className="flex flex-col">
//     <div className="flex flex-col space-y-2">
//       <Link
//         href="/ranking"
//         onClick={() => setOpen(false)}
//         className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2"
//       >
//         <Globe size={18} />
//         Дэлхийн чансаа
//       </Link>

//       <Link
//         href="/contact"
//         onClick={() => setOpen(false)}
//         className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2"
//       >
//         <Phone size={18} />
//         Холбогдох
//       </Link>
//     </div>

//     <div className="border-t border-white/20 my-3" />

//     {!me.user ? (
//       <div className="flex flex-col space-y-2">
//         <Link
//           href="/login"
//           onClick={() => setOpen(false)}
//           className="text-center py-2 rounded-md border border-white/20"
//         >
//           Нэвтрэх
//         </Link>

//         <Link
//           href="/signup"
//           onClick={() => setOpen(false)}
//           className="text-center py-2 rounded-md bg-white text-black font-bold"
//         >
//           Бүртгүүлэх
//         </Link>
//       </div>
//     ) : (
//       <button
//         onClick={logout}
//         className="text-center py-2 rounded-md bg-red-500/20 border border-red-400/40"
//       >
//         Гарах
//       </button>
//     )}
//   </div>
// </div>
//     </nav>
//   );
// }

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Gem, User2, Globe, Phone, LogOut, X } from "lucide-react";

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

  const fetchMe = async () => {
    try {
      const deviceId = getDeviceId();

      const res = await fetch("/api/auth/me", {
        cache: "no-store",
        headers: {
          "cache-control": "no-cache",

          "x-device-id": deviceId,
        },
      });

      const data: MeResponse = await res.json();

      const onAuthPage = pathname === "/login" || pathname === "/signup";

      if (data.forceLogout) {
        setMe({
          user: null,
          isPro: false,
        });

        if (!onAuthPage && !redirectedRef.current) {
          redirectedRef.current = true;

          router.replace("/login");
        }

        return;
      }

      redirectedRef.current = false;

      setMe(data);
    } catch {
      setMe({
        user: null,
        isPro: false,
      });
    } finally {
      setLoadingMe(false);
    }
  };

  useEffect(() => {
    fetchMe();

    const onFocus = () => fetchMe();

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        fetchMe();
      }
    };

    window.addEventListener("focus", onFocus);

    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.removeEventListener("focus", onFocus);

      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [pathname]);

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
      <nav className="bg-vnl text-white px-4 py-3">
        <div className="flex justify-between items-center gap-2">
          <Link href="/news">
            <Image
              src="/volleylogo.png"
              alt="VNL Logo"
              width={120}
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
                className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/10 border border-white/10 max-w-40 hover:bg-white/15 transition"
              >
                <User2 className="w-4 h-4 opacity-80 shrink-0" />

                <span className="text-xs font-semibold truncate">
                  {me.user}
                </span>

                {me.isPro && (
                  <Gem
                    className="w-4 h-4 shrink-0"
                    style={{
                      filter: `
drop-shadow(0 0 6px rgba(168,85,247,0.9))
drop-shadow(0 0 12px rgba(192,132,252,0.9))
drop-shadow(0 0 22px rgba(168,85,247,0.8))
`,
                    }}
                  />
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
        <div
          className={`
md:hidden overflow-hidden transition-all duration-300
${open ? "max-h-[500px] opacity-100 mt-3" : "max-h-0 opacity-0"}
`}
        >
          <div className="flex flex-col">
            <div className="flex flex-col space-y-2">
              {me.user && (
                <button
                  onClick={() => setShowProfile(true)}
                  className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2"
                >
                  <User2 className="w-4 h-4 opacity-80 group-hover:opacity-100" />
                  <span className="relative">
                    Profile
                    <span className="absolute -bottom-1 left-0 h-[2px] w-0 bg-white/70 group-hover:w-full transition-all" />
                  </span>
                </button>
              )}

              <Link
                href="/ranking"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2"
              >
                <Globe size={18} />
                Дэлхийн чансаа
              </Link>

              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2"
              >
                <Phone size={18} />
                Холбогдох
              </Link>
            </div>

            <div className="border-t border-white/20 my-3" />

            {!me.user ? (
              <div className="flex flex-col space-y-2">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="text-center py-2 rounded-md border border-white/20"
                >
                  Нэвтрэх
                </Link>

                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="text-center py-2 rounded-md bg-white text-black font-bold"
                >
                  Бүртгүүлэх
                </Link>
              </div>
            ) : (
              <button
                onClick={logout}
                className="text-center py-2 rounded-md bg-red-500/20 border border-red-400/40"
              >
                Гарах
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* PROFILE MODAL */}
{/* PROFILE MODAL */}
{showProfile && (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div
      className="absolute inset-0 bg-black/80 backdrop-blur-md"
      onClick={() => setShowProfile(false)}
    />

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
            <div className="text-xs text-white/50">Profile</div>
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
                Gmail холбоогүй байна. Нууц үг сэргээх боломжтой болгохын тулд Gmail холбож баталгаажуулна уу.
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

                      const res = await fetch("/api/auth/verify-link-gmail", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ gmail, otp }),
                      });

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
