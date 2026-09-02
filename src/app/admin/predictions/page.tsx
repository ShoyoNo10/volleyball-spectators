// "use client";

// import { useCallback, useEffect, useState } from "react";

// import { useRouter } from "next/navigation";



// interface PredictionMatch {
//   _id: string;

//   teamA: string;
//   teamB: string;

//   competition: string;

//   date: string;
//   time: string;

//   predictionOpen: boolean;

//   finalScoreA: number | null;
//   finalScoreB: number | null;

//   finished: boolean;
//   settled: boolean;
// }

// export default function AdminPredictions() {
//   const router = useRouter();


//   const [logoAFile, setLogoAFile] = useState<File | null>(null);
// const [logoBFile, setLogoBFile] = useState<File | null>(null);

//   const [matches, setMatches] = useState<PredictionMatch[]>([]);

//   const [form, setForm] = useState({
//     teamA: "",
//     teamB: "",

//     competition: "",

//     date: "",
//     time: "",
//   });

//   const [results, setResults] = useState<
//     Record<
//       string,
//       {
//         a: string;
//         b: string;
//       }
//     >
//   >({});

//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     const auth = localStorage.getItem("adminAuth");

//     if (!auth) {
//       router.push("/admin/login");
//     }
//   }, [router]);

//   const load = useCallback(async () => {
//     const res = await fetch("/api/admin/predictions", {
//       cache: "no-store",
//     });

//     const data = await res.json();

//     setMatches(Array.isArray(data) ? data : []);
//   }, []);

//   useEffect(() => {
//     load();
//   }, [load]);

//   const add = async () => {
//     if (!form.teamA || !form.teamB || !form.date || !form.time) {
//       alert("Бүх шаардлагатай талбарыг бөглөнө үү");

//       return;
//     }

//     setLoading(true);

//     try {
//       const res = await fetch("/api/admin/predictions", {
//         method: "POST",

//         headers: {
//           "Content-Type": "application/json",
//         },

//         body: JSON.stringify({
//           ...form,
//           predictionOpen: true,
//         }),
//       });

//       if (!res.ok) {
//         const data = await res.json();

//         console.error("ADD PREDICTION ERROR:", data);

//         alert(data.message || data.error || "Алдаа гарлаа");

//         return;
//       }

//       setForm({
//         teamA: "",
//         teamB: "",
//         competition: "",
//         date: "",
//         time: "",
//       });

//       await load();
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleOpen = async (match: PredictionMatch) => {
//     await fetch("/api/admin/predictions", {
//       method: "PATCH",

//       headers: {
//         "Content-Type": "application/json",
//       },

//       body: JSON.stringify({
//         id: match._id,

//         predictionOpen: !match.predictionOpen,
//       }),
//     });

//     await load();
//   };

//   const changeResult = (id: string, side: "a" | "b", value: string) => {
//     if (value !== "" && (Number(value) < 0 || Number(value) > 3)) {
//       return;
//     }

//     setResults((prev) => ({
//       ...prev,

//       [id]: {
//         a: prev[id]?.a || "",

//         b: prev[id]?.b || "",

//         [side]: value,
//       },
//     }));
//   };

//   const settle = async (match: PredictionMatch) => {
//     const result = results[match._id];

//     if (!result || result.a === "" || result.b === "") {
//       alert("Эцсийн score оруулна уу.");

//       return;
//     }

//     if (
//       !confirm(
//         `${match.teamA} ${result.a}-${result.b} ${match.teamB}\n\nҮр дүнг батлах уу? Оноо автоматаар бодогдоно.`,
//       )
//     ) {
//       return;
//     }

//     const res = await fetch("/api/admin/predictions/result", {
//       method: "POST",

//       headers: {
//         "Content-Type": "application/json",
//       },

//       body: JSON.stringify({
//         matchId: match._id,

//         finalScoreA: Number(result.a),

//         finalScoreB: Number(result.b),
//       }),
//     });

//     const data = await res.json();

//     if (!res.ok) {
//       alert(data.error || "Алдаа гарлаа");

//       return;
//     }

//     alert(
//       `Амжилттай.\nНийт таамаг: ${data.totalPredictions}\nЯг зөв: ${data.correctCount}`,
//     );

//     await load();
//   };

//   const remove = async (id: string) => {
//     if (!confirm("Энэ тоглолтыг устгах уу?")) {
//       return;
//     }

//     await fetch("/api/admin/predictions", {
//       method: "DELETE",

//       headers: {
//         "Content-Type": "application/json",
//       },

//       body: JSON.stringify({
//         id,
//       }),
//     });

//     await load();
//   };

//   const input =
//     "w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 text-black outline-none focus:ring-2 focus:ring-blue-500/30";

//   return (
//     <div className="min-h-screen bg-gray-100 p-4 text-black sm:p-6">
//       <div className="mx-auto max-w-5xl space-y-6">
//         <div>
//           <h1 className="text-3xl font-black">🏆 Prediction Admin</h1>

//           <p className="mt-1 text-sm text-gray-500">
//             Таамаглах тоглолт нэмэх, хаах, эцсийн үр дүн оруулах.
//           </p>
//         </div>

//         {/* ADD */}

//         <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
//           <div className="mb-4 text-lg font-black">➕ Тоглолт нэмэх</div>

//           <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
//             <input
//               className={input}
//               placeholder="Team A"
//               value={form.teamA}
//               onChange={(e) =>
//                 setForm((p) => ({
//                   ...p,
//                   teamA: e.target.value,
//                 }))
//               }
//             />

//             <input
//               className={input}
//               placeholder="Team B"
//               value={form.teamB}
//               onChange={(e) =>
//                 setForm((p) => ({
//                   ...p,
//                   teamB: e.target.value,
//                 }))
//               }
//             />

//             <input
//               className={input}
//               placeholder="Competition"
//               value={form.competition}
//               onChange={(e) =>
//                 setForm((p) => ({
//                   ...p,
//                   competition: e.target.value,
//                 }))
//               }
//             />

//             <input
//               type="date"
//               className={input}
//               value={form.date}
//               onChange={(e) =>
//                 setForm((p) => ({
//                   ...p,
//                   date: e.target.value,
//                 }))
//               }
//             />

//             <input
//               type="time"
//               className={input}
//               value={form.time}
//               onChange={(e) =>
//                 setForm((p) => ({
//                   ...p,
//                   time: e.target.value,
//                 }))
//               }
//             />
//           </div>

//           <button
//             disabled={loading}
//             onClick={add}
//             className="mt-4 rounded-xl bg-black px-5 py-2.5 font-black text-white disabled:opacity-50"
//           >
//             {loading ? "Нэмж байна..." : "Тоглолт нэмэх"}
//           </button>
//         </div>

//         {/* MATCHES */}

//         <div className="space-y-4">
//           {matches.map((match) => (
//             <div
//               key={match._id}
//               className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm"
//             >
//               <div className="flex flex-wrap items-start justify-between gap-4">
//                 <div>
//                   <div className="text-xs font-bold text-blue-600">
//                     {match.competition || "VolleyLive"}
//                   </div>

//                   <div className="mt-1 text-xl font-black">
//                     {match.teamA} <span className="text-gray-300">vs</span>{" "}
//                     {match.teamB}
//                   </div>

//                   <div className="mt-1 text-xs text-gray-500">
//                     {match.date} • {match.time}
//                   </div>
//                 </div>

//                 {!match.settled && (
//                   <button
//                     onClick={() => toggleOpen(match)}
//                     className={`rounded-xl px-4 py-2 text-xs font-black ${
//                       match.predictionOpen
//                         ? "bg-green-100 text-green-700"
//                         : "bg-red-100 text-red-700"
//                     }`}
//                   >
//                     {match.predictionOpen
//                       ? "🟢 Таамаг авч байна"
//                       : "🔴 Таамаг хаалттай"}
//                   </button>
//                 )}
//               </div>

//               {/* RESULT */}

//               {!match.settled ? (
//                 <div className="mt-5 rounded-2xl bg-gray-50 p-4">
//                   <div className="mb-3 text-sm font-black">Эцсийн үр дүн</div>

//                   <div className="flex flex-wrap items-center gap-3">
//                     <span className="font-bold">{match.teamA}</span>

//                     <input
//                       type="number"
//                       min={0}
//                       max={3}
//                       value={results[match._id]?.a || ""}
//                       onChange={(e) =>
//                         changeResult(match._id, "a", e.target.value)
//                       }
//                       className="h-12 w-16 rounded-xl border border-black/15 text-center text-xl font-black"
//                     />

//                     <span className="font-black">-</span>

//                     <input
//                       type="number"
//                       min={0}
//                       max={3}
//                       value={results[match._id]?.b || ""}
//                       onChange={(e) =>
//                         changeResult(match._id, "b", e.target.value)
//                       }
//                       className="h-12 w-16 rounded-xl border border-black/15 text-center text-xl font-black"
//                     />

//                     <span className="font-bold">{match.teamB}</span>

//                     <button
//                       onClick={() => settle(match)}
//                       className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-black text-white"
//                     >
//                       Үр дүн батлах
//                     </button>
//                   </div>
//                 </div>
//               ) : (
//                 <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 p-4">
//                   <div className="text-xs font-bold text-green-700">
//                     ✓ ОНОО БОДОГДСОН
//                   </div>

//                   <div className="mt-1 text-2xl font-black">
//                     {match.teamA} {match.finalScoreA} - {match.finalScoreB}{" "}
//                     {match.teamB}
//                   </div>
//                 </div>
//               )}

//               {!match.settled && (
//                 <button
//                   onClick={() => remove(match._id)}
//                   className="mt-4 text-xs font-bold text-red-600"
//                 >
//                   🗑 Устгах
//                 </button>
//               )}
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }




"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { useRouter } from "next/navigation";

interface PredictionMatch {
  _id: string;

  teamA: string;
  teamB: string;

  logoA: string;
  logoB: string;

  competition: string;

  date: string;
  time: string;

  predictionOpen: boolean;

  finalScoreA: number | null;
  finalScoreB: number | null;

  finished: boolean;
  settled: boolean;

  hidden: boolean;
}

export default function AdminPredictions() {
  const router = useRouter();

  const [matches, setMatches] =
    useState<PredictionMatch[]>([]);

  const [form, setForm] =
    useState({
      teamA: "",
      teamB: "",

      logoA: "",
      logoB: "",

      competition: "",

      date: "",
      time: "",
    });

  const [results, setResults] =
    useState<
      Record<
        string,
        {
          a: string;
          b: string;
        }
      >
    >({});

  const [loading, setLoading] =
    useState(false);

  const [logoAFile, setLogoAFile] =
    useState<File | null>(null);

  const [logoBFile, setLogoBFile] =
    useState<File | null>(null);

  /* ================= AUTH ================= */

  useEffect(() => {
    const auth =
      localStorage.getItem(
        "adminAuth",
      );

    if (!auth) {
      router.push("/admin/login");
    }
  }, [router]);

  /* ================= LOAD ================= */

  const load = useCallback(
    async () => {
      try {
        const res =
          await fetch(
            "/api/admin/predictions",
            {
              cache: "no-store",
            },
          );

        const data =
          await res.json();

        setMatches(
          Array.isArray(data)
            ? data
            : [],
        );
      } catch {
        setMatches([]);
      }
    },
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  /* ================= UPLOAD ================= */

  const uploadLogo = async (
    file: File,
  ): Promise<string> => {
    const fd =
      new FormData();

    fd.append(
      "file",
      file,
    );

    const res =
      await fetch(
        "/api/upload/logo",
        {
          method: "POST",
          body: fd,
        },
      );

    if (!res.ok) {
      throw new Error(
        "Logo upload failed",
      );
    }

    const data =
      await res.json();

    const url =
      data?.url ??
      data?.secure_url ??
      data?.secureUrl;

    if (!url) {
      throw new Error(
        "Upload URL олдсонгүй",
      );
    }

    return url;
  };

  /* ================= ADD ================= */

  const add = async () => {
    if (
      !form.teamA ||
      !form.teamB ||
      !form.date ||
      !form.time
    ) {
      alert(
        "Шаардлагатай талбаруудаа бөглөнө үү",
      );

      return;
    }

    setLoading(true);

    try {
      let logoA =
        form.logoA;

      let logoB =
        form.logoB;

      if (logoAFile) {
        logoA =
          await uploadLogo(
            logoAFile,
          );
      }

      if (logoBFile) {
        logoB =
          await uploadLogo(
            logoBFile,
          );
      }

      const res =
        await fetch(
          "/api/admin/predictions",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              ...form,

              logoA,
              logoB,

              predictionOpen:
                true,
            }),
          },
        );

      const data =
        await res.json();

      if (!res.ok) {
        alert(
          data.message ||
            data.error ||
            "Алдаа гарлаа",
        );

        return;
      }

      setForm({
        teamA: "",
        teamB: "",

        logoA: "",
        logoB: "",

        competition: "",

        date: "",
        time: "",
      });

      setLogoAFile(null);
      setLogoBFile(null);

      await load();
    } catch (err) {
      console.error(err);

      alert("Алдаа гарлаа");
    } finally {
      setLoading(false);
    }
  };

  /* ================= OPEN CLOSE ================= */

  const toggleOpen = async (
    match: PredictionMatch,
  ) => {
    const res =
      await fetch(
        "/api/admin/predictions",
        {
          method: "PATCH",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            id: match._id,

            predictionOpen:
              !match.predictionOpen,
          }),
        },
      );

    if (!res.ok) {
      alert(
        "Статус сольж чадсангүй",
      );

      return;
    }

    await load();
  };

  /* ================= HIDE ================= */

  const toggleHidden = async (
    match: PredictionMatch,
  ) => {
    const res =
      await fetch(
        "/api/admin/predictions",
        {
          method: "PATCH",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            id: match._id,

            hidden:
              !match.hidden,
          }),
        },
      );

    if (!res.ok) {
      alert(
        "Hide тохиргоо хадгалж чадсангүй",
      );

      return;
    }

    await load();
  };

  /* ================= RESULT INPUT ================= */

  const changeResult = (
    id: string,
    side: "a" | "b",
    value: string,
  ) => {
    if (
      value !== "" &&
      (Number(value) < 0 ||
        Number(value) > 3)
    ) {
      return;
    }

    setResults((prev) => ({
      ...prev,

      [id]: {
        a:
          prev[id]?.a || "",

        b:
          prev[id]?.b || "",

        [side]: value,
      },
    }));
  };

  /* ================= SETTLE ================= */

  const settle = async (
    match: PredictionMatch,
  ) => {
    const result =
      results[match._id];

    if (
      !result ||
      result.a === "" ||
      result.b === ""
    ) {
      alert(
        "Эцсийн score оруулна уу.",
      );

      return;
    }

    if (
      !confirm(
        `${match.teamA} ${result.a}-${result.b} ${match.teamB}\n\nҮр дүнг батлах уу? Оноо автоматаар бодогдоно.`,
      )
    ) {
      return;
    }

    const res =
      await fetch(
        "/api/admin/predictions/result",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            matchId:
              match._id,

            finalScoreA:
              Number(
                result.a,
              ),

            finalScoreB:
              Number(
                result.b,
              ),
          }),
        },
      );

    const data =
      await res.json();

    if (!res.ok) {
      alert(
        data.error ||
          "Алдаа гарлаа",
      );

      return;
    }

    alert(
      `Амжилттай.\nНийт таамаг: ${data.totalPredictions}\nЯг зөв: ${data.correctCount}`,
    );

    await load();
  };

  /* ================= DELETE ================= */

  const remove = async (
    id: string,
  ) => {
    if (
      !confirm(
        "Энэ тоглолтыг устгах уу?",
      )
    ) {
      return;
    }

    await fetch(
      "/api/admin/predictions",
      {
        method: "DELETE",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          id,
        }),
      },
    );

    await load();
  };

  const input =
    "w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 text-black outline-none focus:ring-2 focus:ring-blue-500/30";

  return (
    <div className="min-h-screen bg-gray-100 p-4 text-black sm:p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* HEADER */}

        <div>
          <h1 className="text-3xl font-black">
            🏆 Prediction Admin
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Таамаглах тоглолт нэмэх,
            prediction хаах, эцсийн
            үр дүн оруулах.
          </p>
        </div>

        {/* ADD FORM */}

        <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
          <div className="mb-4 text-lg font-black">
            ➕ Тоглолт нэмэх
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* TEAM A */}

            <div>
              <div className="mb-1 text-sm font-bold">
                Team A
              </div>

              <input
                className={input}
                placeholder="Japan"
                value={
                  form.teamA
                }
                onChange={(e) =>
                  setForm(
                    (p) => ({
                      ...p,

                      teamA:
                        e.target
                          .value,
                    }),
                  )
                }
              />
            </div>

            {/* TEAM B */}

            <div>
              <div className="mb-1 text-sm font-bold">
                Team B
              </div>

              <input
                className={input}
                placeholder="Brazil"
                value={
                  form.teamB
                }
                onChange={(e) =>
                  setForm(
                    (p) => ({
                      ...p,

                      teamB:
                        e.target
                          .value,
                    }),
                  )
                }
              />
            </div>

            {/* LOGO A */}

            <div className="rounded-xl border border-black/10 bg-gray-50 p-3">
              <div className="text-sm font-black">
                Team A Logo
              </div>

              <input
                type="file"
                accept="image/*"
                className="mt-2 block w-full text-sm"
                onChange={(e) =>
                  setLogoAFile(
                    e.target
                      .files?.[0] ||
                      null,
                  )
                }
              />
            </div>

            {/* LOGO B */}

            <div className="rounded-xl border border-black/10 bg-gray-50 p-3">
              <div className="text-sm font-black">
                Team B Logo
              </div>

              <input
                type="file"
                accept="image/*"
                className="mt-2 block w-full text-sm"
                onChange={(e) =>
                  setLogoBFile(
                    e.target
                      .files?.[0] ||
                      null,
                  )
                }
              />
            </div>

            {/* COMPETITION */}

            <div>
              <div className="mb-1 text-sm font-bold">
                Тэмцээн
              </div>

              <input
                className={input}
                placeholder="VNL 2026"
                value={
                  form.competition
                }
                onChange={(e) =>
                  setForm(
                    (p) => ({
                      ...p,

                      competition:
                        e.target
                          .value,
                    }),
                  )
                }
              />
            </div>

            {/* DATE */}

            <div>
              <div className="mb-1 text-sm font-bold">
                Огноо
              </div>

              <input
                type="date"
                className={input}
                value={
                  form.date
                }
                onChange={(e) =>
                  setForm(
                    (p) => ({
                      ...p,

                      date:
                        e.target
                          .value,
                    }),
                  )
                }
              />
            </div>

            {/* TIME */}

            <div>
              <div className="mb-1 text-sm font-bold">
                Цаг
              </div>

              <input
                type="time"
                className={input}
                value={
                  form.time
                }
                onChange={(e) =>
                  setForm(
                    (p) => ({
                      ...p,

                      time:
                        e.target
                          .value,
                    }),
                  )
                }
              />
            </div>
          </div>

          <button
            disabled={loading}
            onClick={add}
            className="mt-5 rounded-xl bg-black px-5 py-3 font-black text-white disabled:opacity-50"
          >
            {loading
              ? "Нэмж байна..."
              : "Тоглолт нэмэх"}
          </button>
        </div>

        {/* LIST */}

        <div className="space-y-4">
          {matches.map(
            (match) => (
              <div
                key={match._id}
                className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm"
              >
                {/* TOP */}

                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-bold text-blue-600">
                      {match.competition ||
                        "VolleyLive"}
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      {/* LOGO A */}

                      <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-gray-100 p-1">
                        {match.logoA ? (
                          <img
                            src={
                              match.logoA
                            }
                            alt={
                              match.teamA
                            }
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="text-xs text-gray-400">
                            A
                          </span>
                        )}
                      </div>

                      <div className="text-xl font-black">
                        {
                          match.teamA
                        }

                        <span className="mx-2 text-gray-300">
                          vs
                        </span>

                        {
                          match.teamB
                        }
                      </div>

                      {/* LOGO B */}

                      <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-gray-100 p-1">
                        {match.logoB ? (
                          <img
                            src={
                              match.logoB
                            }
                            alt={
                              match.teamB
                            }
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="text-xs text-gray-400">
                            B
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 text-xs text-gray-500">
                      {match.date} •{" "}
                      {match.time}
                    </div>
                  </div>

                  {/* STATUS */}

                  {!match.settled && (
                    <button
                      onClick={() =>
                        toggleOpen(
                          match,
                        )
                      }
                      className={`rounded-xl px-4 py-2 text-xs font-black ${
                        match.predictionOpen
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {match.predictionOpen
                        ? "🟢 Таамаг авч байна"
                        : "🔴 Таамаг хаалттай"}
                    </button>
                  )}
                </div>

                {/* RESULT INPUT */}

                {!match.settled ? (
                  <div className="mt-5 rounded-2xl bg-gray-50 p-4">
                    <div className="mb-3 text-sm font-black">
                      Эцсийн үр дүн
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-bold">
                        {
                          match.teamA
                        }
                      </span>

                      <input
                        type="number"
                        min={0}
                        max={3}
                        value={
                          results[
                            match._id
                          ]?.a || ""
                        }
                        onChange={(e) =>
                          changeResult(
                            match._id,
                            "a",
                            e.target
                              .value,
                          )
                        }
                        className="h-12 w-16 rounded-xl border border-black/15 text-center text-xl font-black"
                      />

                      <span className="font-black">
                        -
                      </span>

                      <input
                        type="number"
                        min={0}
                        max={3}
                        value={
                          results[
                            match._id
                          ]?.b || ""
                        }
                        onChange={(e) =>
                          changeResult(
                            match._id,
                            "b",
                            e.target
                              .value,
                          )
                        }
                        className="h-12 w-16 rounded-xl border border-black/15 text-center text-xl font-black"
                      />

                      <span className="font-bold">
                        {
                          match.teamB
                        }
                      </span>

                      <button
                        onClick={() =>
                          settle(match)
                        }
                        className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-black text-white"
                      >
                        Үр дүн батлах
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* SETTLED */}

                    <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 p-4">
                      <div className="text-xs font-bold text-green-700">
                        ✓ ОНОО БОДОГДСОН
                      </div>

                      <div className="mt-1 text-2xl font-black">
                        {match.teamA}{" "}
                        {
                          match.finalScoreA
                        }{" "}
                        -{" "}
                        {
                          match.finalScoreB
                        }{" "}
                        {match.teamB}
                      </div>
                    </div>

                    {/* HIDE */}

                    <button
                      onClick={() =>
                        toggleHidden(
                          match,
                        )
                      }
                      className={`mt-4 rounded-xl px-4 py-2.5 text-sm font-black ${
                        match.hidden
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-900 text-white"
                      }`}
                    >
                      {match.hidden
                        ? "👁 Дахин харуулах"
                        : "🙈 Public-ээс нуух"}
                    </button>
                  </>
                )}

                {/* DELETE */}

                {!match.settled && (
                  <button
                    onClick={() =>
                      remove(
                        match._id,
                      )
                    }
                    className="mt-4 block text-xs font-bold text-red-600"
                  >
                    🗑 Устгах
                  </button>
                )}
              </div>
            ),
          )}

          {matches.length === 0 && (
            <div className="rounded-2xl bg-white py-12 text-center text-gray-400">
              Одоогоор prediction
              тоглолт алга.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}