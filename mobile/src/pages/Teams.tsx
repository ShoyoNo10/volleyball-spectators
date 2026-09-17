import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { apiUrl } from "../lib/api";

interface Team {
  _id: string;
  name: string;
  code: string;
  gender: "men" | "women";
  flagUrl: string;
}

export default function TeamsPage() {
  const navigate = useNavigate();

  const [teams, setTeams] = useState<Team[]>([]);
  const [gender, setGender] =
    useState<"men" | "women">("men");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =========================
     LOAD TEAMS
  ========================= */

  useEffect(() => {
    const loadTeams = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(
          apiUrl("/api/teams"),
          {
            method: "GET",
            cache: "no-store",
          },
        );

        if (!res.ok) {
          throw new Error(
            `Teams fetch failed: ${res.status}`,
          );
        }

        const data = await res.json();

        setTeams(
          Array.isArray(data) ? data : [],
        );
      } catch (err) {
        console.error(
          "TEAMS FETCH ERROR:",
          err,
        );

        setError(
          "Багуудын мэдээлэл авахад алдаа гарлаа",
        );
      } finally {
        setLoading(false);
      }
    };

    loadTeams();
  }, []);

  const filtered = teams.filter(
    (team) => team.gender === gender,
  );

  return (
    <div
      className="
        min-h-screen
        bg-black
        px-4
        pt-5
        pb-28
        text-white
      "
    >
      <div className="mx-auto w-full max-w-6xl">

        {/* =========================
            GENDER TOGGLE
        ========================= */}

        <div className="mb-6 flex justify-center gap-3">

          <button
            type="button"
            onClick={() =>
              setGender("men")
            }
            className={`
              rounded-full
              px-6
              py-2
              text-sm
              font-semibold
              transition-all
              duration-300

              ${
                gender === "men"
                  ? `
                    bg-gradient-to-r
                    from-[#173B7A]
                    via-[#3346A3]
                    to-[#7C3AED]
                    text-white
                    shadow-[0_0_18px_rgba(80,120,255,0.35)]
                  `
                  : `
                    border
                    border-white/10
                    bg-[#0B0F16]
                    text-gray-300
                  `
              }
            `}
          >
            Эрэгтэй
          </button>

          <button
            type="button"
            onClick={() =>
              setGender("women")
            }
            className={`
              rounded-full
              px-6
              py-2
              text-sm
              font-semibold
              transition-all
              duration-300

              ${
                gender === "women"
                  ? `
                    bg-gradient-to-r
                    from-[#173B7A]
                    via-[#3346A3]
                    to-[#7C3AED]
                    text-white
                    shadow-[0_0_18px_rgba(80,120,255,0.35)]
                  `
                  : `
                    border
                    border-white/10
                    bg-[#0B0F16]
                    text-gray-300
                  `
              }
            `}
          >
            Эмэгтэй
          </button>

        </div>

        {/* =========================
            LOADING
        ========================= */}

        {loading && (
          <div className="py-20 text-center">

            <div
              className="
                mx-auto
                h-9
                w-9
                animate-spin
                rounded-full
                border-[3px]
                border-white/10
                border-t-violet-500
              "
            />

            <div className="mt-3 text-xs text-gray-500">
              Багууд ачаалж байна...
            </div>

          </div>
        )}

        {/* =========================
            ERROR
        ========================= */}

        {!loading && error && (
          <div
            className="
              rounded-xl
              border
              border-red-500/20
              bg-red-500/[0.07]
              px-4
              py-3
              text-center
              text-xs
              font-semibold
              text-red-400
            "
          >
            {error}
          </div>
        )}

        {/* =========================
            TEAMS GRID
        ========================= */}

        {!loading && !error && (
          <div
            className="
              grid
              grid-cols-2
              gap-5
              sm:grid-cols-3
              md:grid-cols-4
              lg:grid-cols-6
            "
          >
            {filtered.map((team) => (
              <button
                type="button"
                key={team._id}
                onClick={() =>
                  navigate(
                    `/teams/${team._id}?name=${encodeURIComponent(
                      team.name,
                    )}`,
                  )
                }
                className="
                  group
                  overflow-hidden
                  rounded-2xl
                  bg-gradient-to-b
                  from-gray-900
                  to-black
                  text-left
                  shadow-lg
                  transition
                  active:scale-[0.97]
                "
              >

                {/* LOGO */}

                <div
                  className="
                    relative
                    flex
                    h-20
                    w-full
                    items-center
                    justify-center
                    overflow-hidden
                    bg-black
                    sm:h-20
                    md:h-24
                  "
                >
                  <div
                    className="
                      relative
                      h-16
                      w-16
                      sm:h-[72px]
                      sm:w-[72px]
                      md:h-20
                      md:w-20
                    "
                  >
                    <img
                      src={team.flagUrl}
                      alt={team.name}
                      loading="lazy"
                      draggable={false}
                      className="
                        h-full
                        w-full
                        object-contain
                        transition-transform
                        duration-300
                        group-active:scale-110
                      "
                    />
                  </div>
                </div>

                {/* TEAM CODE */}

                <div
                  className="
                    bg-black/80
                    py-1.5
                    text-center
                  "
                >
                  <div
                    className="
                      text-[12px]
                      font-bold
                      tracking-wide
                      text-white
                    "
                  >
                    {team.code}
                  </div>
                </div>

              </button>
            ))}
          </div>
        )}

        {!loading &&
          !error &&
          filtered.length === 0 && (
            <div className="py-16 text-center text-sm text-gray-500">
              Баг олдсонгүй
            </div>
          )}

      </div>
    </div>
  );
}