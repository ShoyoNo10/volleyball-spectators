// import { NextResponse } from "next/server";
// import mongoose from "mongoose";

// import { connectDB } from "@/src/lib/mongodb";
// import Game from "@/src/models/Game";
// import Team from "@/src/models/Team";

// type Gender = "men" | "women";

// type TeamMini = {
//   name: string;
//   logo: string;
// };

// function isGender(x: unknown): x is Gender {
//   return x === "men" || x === "women";
// }

// function toStr(x: unknown, fallback = "") {
//   return typeof x === "string" ? x.trim() : fallback;
// }

// function toBool(x: unknown, fallback = false) {
//   return typeof x === "boolean" ? x : fallback;
// }

// function toNum(x: unknown, fallback = 0) {
//   return typeof x === "number" && Number.isFinite(x) ? x : fallback;
// }

// function toScore(x: unknown) {
//   if (!x || typeof x !== "object") {
//     return { a: 0, b: 0 };
//   }

//   const o = x as Record<string, unknown>;

//   return {
//     a: toNum(o.a),
//     b: toNum(o.b),
//   };
// }

// function toStringArray(x: unknown): string[] {
//   if (!Array.isArray(x)) return [];

//   return x
//     .filter((v): v is string => typeof v === "string")
//     .map((s) => s.trim())
//     .filter(Boolean);
// }

// function isValidId(x: unknown): x is string {
//   return (
//     typeof x === "string" &&
//     x.length > 0 &&
//     mongoose.Types.ObjectId.isValid(x)
//   );
// }

// function toTeamMini(x: unknown): TeamMini {
//   if (!x || typeof x !== "object") {
//     return {
//       name: "",
//       logo: "",
//     };
//   }

//   const o = x as Record<string, unknown>;

//   return {
//     name: toStr(o.name),
//     logo: toStr(o.logo),
//   };
// }

// type PopulatedTeam = {
//   _id?: {
//     toString(): string;
//   };
//   name?: string;
//   flagUrl?: string;
// };

// type GameLean = {
//   _id: {
//     toString(): string;
//   };

//   week?: string;
//   description?: string;
//   gender?: Gender;

//   date?: string;
//   time?: string;

//   teamAId?: PopulatedTeam | null;
//   teamBId?: PopulatedTeam | null;

//   teamA?: TeamMini;
//   teamB?: TeamMini;

//   finished?: boolean;
//   liveUrl?: string;

//   score?: {
//     a?: number;
//     b?: number;
//   };

//   errors?: {
//     a?: number;
//     b?: number;
//   };

//   sets?: string[];
// };

// function mapGame(g: GameLean) {
//   const populatedA =
//     g.teamAId &&
//     typeof g.teamAId === "object" &&
//     typeof g.teamAId.name === "string";

//   const populatedB =
//     g.teamBId &&
//     typeof g.teamBId === "object" &&
//     typeof g.teamBId.name === "string";

//   const teamA = populatedA
//     ? {
//         name: g.teamAId?.name ?? "",
//         logo: g.teamAId?.flagUrl ?? "",
//       }
//     : {
//         name: g.teamA?.name ?? "",
//         logo: g.teamA?.logo ?? "",
//       };

//   const teamB = populatedB
//     ? {
//         name: g.teamBId?.name ?? "",
//         logo: g.teamBId?.flagUrl ?? "",
//       }
//     : {
//         name: g.teamB?.name ?? "",
//         logo: g.teamB?.logo ?? "",
//       };

//   return {
//     _id: g._id.toString(),

//     week: g.week ?? "",
//     description: g.description ?? "",
//     gender: g.gender ?? "men",

//     date: g.date ?? "",
//     time: g.time ?? "",

//     teamAId: g.teamAId?._id?.toString() ?? "",
//     teamBId: g.teamBId?._id?.toString() ?? "",

//     teamA,
//     teamB,

//     finished: g.finished ?? false,
//     liveUrl: g.liveUrl ?? "",

//     score: {
//       a: Number(g.score?.a ?? 0),
//       b: Number(g.score?.b ?? 0),
//     },

//     errors: {
//       a: Number(g.errors?.a ?? 0),
//       b: Number(g.errors?.b ?? 0),
//     },

//     sets: Array.isArray(g.sets) ? g.sets : [],
//   };
// }

// export async function GET(req: Request) {
//   try {
//     await connectDB();

//     const { searchParams } = new URL(req.url);
//     const genderParam = searchParams.get("gender");

//     const filter: Record<string, unknown> = {};

//     if (isGender(genderParam)) {
//       filter.gender = genderParam;
//     }

//     const games = await Game.find(filter)
//       .populate("teamAId")
//       .populate("teamBId")
//       .sort({ date: 1, time: 1 })
//       .lean<GameLean[]>();

//     return NextResponse.json(games.map(mapGame));
//   } catch (error) {
//     console.error("SCHEDULE GET ERROR:", error);

//     return NextResponse.json(
//       { error: "Schedule авахад алдаа гарлаа" },
//       { status: 500 }
//     );
//   }
// }

// export async function POST(req: Request) {
//   try {
//     await connectDB();

//     const body: unknown = await req.json();

//     if (!body || typeof body !== "object") {
//       return NextResponse.json(
//         { error: "Invalid body" },
//         { status: 400 }
//       );
//     }

//     const o = body as Record<string, unknown>;

//     const date = toStr(o.date);
//     const time = toStr(o.time);

//     if (!date || !time) {
//       return NextResponse.json(
//         { error: "Date / Time required" },
//         { status: 400 }
//       );
//     }

//     let teamAId: mongoose.Types.ObjectId | null = null;
//     let teamBId: mongoose.Types.ObjectId | null = null;

//     let teamA: TeamMini = {
//       name: "",
//       logo: "",
//     };

//     let teamB: TeamMini = {
//       name: "",
//       logo: "",
//     };

//     if (isValidId(o.teamAId)) {
//       const dbTeamA = await Team.findById(o.teamAId).lean();

//       if (!dbTeamA) {
//         return NextResponse.json(
//           { error: "Team A олдсонгүй" },
//           { status: 400 }
//         );
//       }

//       teamAId = new mongoose.Types.ObjectId(o.teamAId);

//       teamA = {
//         name: String(dbTeamA.name ?? ""),
//         logo: String(dbTeamA.flagUrl ?? ""),
//       };
//     } else {
//       teamA = toTeamMini(o.teamA);

//       if (!teamA.name) {
//         return NextResponse.json(
//           { error: "Team A нэр оруулна уу" },
//           { status: 400 }
//         );
//       }
//     }

//     if (isValidId(o.teamBId)) {
//       const dbTeamB = await Team.findById(o.teamBId).lean();

//       if (!dbTeamB) {
//         return NextResponse.json(
//           { error: "Team B олдсонгүй" },
//           { status: 400 }
//         );
//       }

//       teamBId = new mongoose.Types.ObjectId(o.teamBId);

//       teamB = {
//         name: String(dbTeamB.name ?? ""),
//         logo: String(dbTeamB.flagUrl ?? ""),
//       };
//     } else {
//       teamB = toTeamMini(o.teamB);

//       if (!teamB.name) {
//         return NextResponse.json(
//           { error: "Team B нэр оруулна уу" },
//           { status: 400 }
//         );
//       }
//     }

//     if (
//       teamAId &&
//       teamBId &&
//       teamAId.toString() === teamBId.toString()
//     ) {
//       return NextResponse.json(
//         { error: "2 өөр баг сонгоно уу" },
//         { status: 400 }
//       );
//     }

//     const finished = toBool(o.finished, false);

//     const created = await Game.create({
//       week: toStr(o.week),
//       description: toStr(o.description),

//       gender: isGender(o.gender) ? o.gender : "men",

//       date,
//       time,

//       teamAId,
//       teamBId,

//       teamA,
//       teamB,

//       liveUrl: toStr(o.liveUrl),

//       finished,

//       score: finished ? toScore(o.score) : { a: 0, b: 0 },

//       errors: finished ? toScore(o.errors) : { a: 0, b: 0 },

//       sets: finished ? toStringArray(o.sets) : [],
//     });

//     return NextResponse.json(
//       {
//         ok: true,
//         _id: created._id.toString(),
//       },
//       { status: 201 }
//     );
//   } catch (error) {
//     console.error("SCHEDULE POST ERROR:", error);

//     return NextResponse.json(
//       { error: "Тоглолт нэмэхэд алдаа гарлаа" },
//       { status: 500 }
//     );
//   }
// }

// export async function PUT(req: Request) {
//   try {
//     await connectDB();

//     const body: unknown = await req.json();

//     if (!body || typeof body !== "object") {
//       return NextResponse.json(
//         { error: "Invalid body" },
//         { status: 400 }
//       );
//     }

//     const o = body as Record<string, unknown>;

//     const id = o._id;

//     if (!isValidId(id)) {
//       return NextResponse.json(
//         { error: "_id required" },
//         { status: 400 }
//       );
//     }

//     const update: Record<string, unknown> = {};

//     if (typeof o.week === "string") update.week = o.week.trim();

//     if (typeof o.description === "string") {
//       update.description = o.description.trim();
//     }

//     if (isGender(o.gender)) update.gender = o.gender;

//     if (typeof o.date === "string") update.date = o.date.trim();

//     if (typeof o.time === "string") update.time = o.time.trim();

//     if (typeof o.liveUrl === "string") {
//       update.liveUrl = o.liveUrl.trim();
//     }

//     if (typeof o.finished === "boolean") {
//       update.finished = o.finished;
//     }

//     if (isValidId(o.teamAId)) {
//       const dbTeamA = await Team.findById(o.teamAId).lean();

//       if (!dbTeamA) {
//         return NextResponse.json(
//           { error: "Team A олдсонгүй" },
//           { status: 400 }
//         );
//       }

//       update.teamAId = new mongoose.Types.ObjectId(o.teamAId);

//       update.teamA = {
//         name: String(dbTeamA.name ?? ""),
//         logo: String(dbTeamA.flagUrl ?? ""),
//       };
//     } else {
//       const customA = toTeamMini(o.teamA);

//       if (!customA.name) {
//         return NextResponse.json(
//           { error: "Team A нэр оруулна уу" },
//           { status: 400 }
//         );
//       }

//       update.teamAId = null;
//       update.teamA = customA;
//     }

//     if (isValidId(o.teamBId)) {
//       const dbTeamB = await Team.findById(o.teamBId).lean();

//       if (!dbTeamB) {
//         return NextResponse.json(
//           { error: "Team B олдсонгүй" },
//           { status: 400 }
//         );
//       }

//       update.teamBId = new mongoose.Types.ObjectId(o.teamBId);

//       update.teamB = {
//         name: String(dbTeamB.name ?? ""),
//         logo: String(dbTeamB.flagUrl ?? ""),
//       };
//     } else {
//       const customB = toTeamMini(o.teamB);

//       if (!customB.name) {
//         return NextResponse.json(
//           { error: "Team B нэр оруулна уу" },
//           { status: 400 }
//         );
//       }

//       update.teamBId = null;
//       update.teamB = customB;
//     }

//     if (
//       isValidId(o.teamAId) &&
//       isValidId(o.teamBId) &&
//       o.teamAId === o.teamBId
//     ) {
//       return NextResponse.json(
//         { error: "2 өөр баг сонгоно уу" },
//         { status: 400 }
//       );
//     }

//     if (o.finished === true) {
//       update.score = toScore(o.score);
//       update.errors = toScore(o.errors);
//       update.sets = toStringArray(o.sets);
//     }

//     if (o.finished === false) {
//       update.score = { a: 0, b: 0 };
//       update.errors = { a: 0, b: 0 };
//       update.sets = [];
//     }

//     const updated = await Game.findByIdAndUpdate(id, update, {
//       new: true,
//     });

//     if (!updated) {
//       return NextResponse.json(
//         { error: "Not found" },
//         { status: 404 }
//       );
//     }

//     return NextResponse.json({
//       ok: true,
//     });
//   } catch (error) {
//     console.error("SCHEDULE PUT ERROR:", error);

//     return NextResponse.json(
//       { error: "Update хийхэд алдаа гарлаа" },
//       { status: 500 }
//     );
//   }
// }

// export async function DELETE(req: Request) {
//   try {
//     await connectDB();

//     const { searchParams } = new URL(req.url);
//     const id = searchParams.get("id");

//     if (!isValidId(id)) {
//       return NextResponse.json(
//         { error: "id required" },
//         { status: 400 }
//       );
//     }

//     const deleted = await Game.findByIdAndDelete(id);

//     if (!deleted) {
//       return NextResponse.json(
//         { error: "Game not found" },
//         { status: 404 }
//       );
//     }

//     return NextResponse.json({
//       ok: true,
//     });
//   } catch (error) {
//     console.error("SCHEDULE DELETE ERROR:", error);

//     return NextResponse.json(
//       { error: "Delete failed" },
//       { status: 500 }
//     );
//   }
// }








import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";
import Game from "@/src/models/Game";
import Team from "@/src/models/Team";
import { getCorsHeaders } from "@/src/lib/cors";

type Gender = "men" | "women";

type TeamMini = {
  name: string;
  logo: string;
};

/* ================= HELPERS ================= */

function isGender(x: unknown): x is Gender {
  return x === "men" || x === "women";
}

function toStr(x: unknown, fallback = "") {
  return typeof x === "string" ? x.trim() : fallback;
}

function toBool(x: unknown, fallback = false) {
  return typeof x === "boolean" ? x : fallback;
}

function toNum(x: unknown, fallback = 0) {
  return typeof x === "number" && Number.isFinite(x)
    ? x
    : fallback;
}

function toScore(x: unknown) {
  if (!x || typeof x !== "object") {
    return {
      a: 0,
      b: 0,
    };
  }

  const o = x as Record<string, unknown>;

  return {
    a: toNum(o.a),
    b: toNum(o.b),
  };
}

function toStringArray(x: unknown): string[] {
  if (!Array.isArray(x)) {
    return [];
  }

  return x
    .filter(
      (v): v is string =>
        typeof v === "string",
    )
    .map((s) => s.trim())
    .filter(Boolean);
}

function isValidId(x: unknown): x is string {
  return (
    typeof x === "string" &&
    x.length > 0 &&
    mongoose.Types.ObjectId.isValid(x)
  );
}

function toTeamMini(x: unknown): TeamMini {
  if (!x || typeof x !== "object") {
    return {
      name: "",
      logo: "",
    };
  }

  const o = x as Record<string, unknown>;

  return {
    name: toStr(o.name),
    logo: toStr(o.logo),
  };
}

/* ================= TYPES ================= */

type PopulatedTeam = {
  _id?: {
    toString(): string;
  };

  name?: string;
  flagUrl?: string;
};

type GameLean = {
  _id: {
    toString(): string;
  };

  week?: string;
  description?: string;
  gender?: Gender;

  date?: string;
  time?: string;

  teamAId?: PopulatedTeam | null;
  teamBId?: PopulatedTeam | null;

  teamA?: TeamMini;
  teamB?: TeamMini;

  finished?: boolean;
  liveUrl?: string;

  score?: {
    a?: number;
    b?: number;
  };

  errors?: {
    a?: number;
    b?: number;
  };

  sets?: string[];
};

/* ================= MAP GAME ================= */

function mapGame(g: GameLean) {
  const populatedA =
    g.teamAId &&
    typeof g.teamAId === "object" &&
    typeof g.teamAId.name === "string";

  const populatedB =
    g.teamBId &&
    typeof g.teamBId === "object" &&
    typeof g.teamBId.name === "string";

  const teamA = populatedA
    ? {
        name: g.teamAId?.name ?? "",
        logo: g.teamAId?.flagUrl ?? "",
      }
    : {
        name: g.teamA?.name ?? "",
        logo: g.teamA?.logo ?? "",
      };

  const teamB = populatedB
    ? {
        name: g.teamBId?.name ?? "",
        logo: g.teamBId?.flagUrl ?? "",
      }
    : {
        name: g.teamB?.name ?? "",
        logo: g.teamB?.logo ?? "",
      };

  return {
    _id: g._id.toString(),

    week: g.week ?? "",
    description: g.description ?? "",
    gender: g.gender ?? "men",

    date: g.date ?? "",
    time: g.time ?? "",

    teamAId:
      g.teamAId?._id?.toString() ?? "",

    teamBId:
      g.teamBId?._id?.toString() ?? "",

    teamA,
    teamB,

    finished: g.finished ?? false,
    liveUrl: g.liveUrl ?? "",

    score: {
      a: Number(g.score?.a ?? 0),
      b: Number(g.score?.b ?? 0),
    },

    errors: {
      a: Number(g.errors?.a ?? 0),
      b: Number(g.errors?.b ?? 0),
    },

    sets: Array.isArray(g.sets)
      ? g.sets
      : [],
  };
}

/* =========================================================
   OPTIONS — CORS
========================================================= */

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

/* =========================================================
   GET
========================================================= */

export async function GET(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const { searchParams } = new URL(req.url);

    const genderParam =
      searchParams.get("gender");

    const filter: Record<string, unknown> = {};

    if (isGender(genderParam)) {
      filter.gender = genderParam;
    }

    const games = await Game.find(filter)
      .populate("teamAId")
      .populate("teamBId")
      .sort({
        date: 1,
        time: 1,
      })
      .lean<GameLean[]>();

    return NextResponse.json(
      games.map(mapGame),
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "SCHEDULE GET ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          "Schedule авахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   POST
========================================================= */

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body: unknown = await req.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        {
          error: "Invalid body",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const o = body as Record<string, unknown>;

    const date = toStr(o.date);
    const time = toStr(o.time);

    if (!date || !time) {
      return NextResponse.json(
        {
          error: "Date / Time required",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    let teamAId:
      | mongoose.Types.ObjectId
      | null = null;

    let teamBId:
      | mongoose.Types.ObjectId
      | null = null;

    let teamA: TeamMini = {
      name: "",
      logo: "",
    };

    let teamB: TeamMini = {
      name: "",
      logo: "",
    };

    /* ================= TEAM A ================= */

    if (isValidId(o.teamAId)) {
      const dbTeamA =
        await Team.findById(
          o.teamAId,
        ).lean();

      if (!dbTeamA) {
        return NextResponse.json(
          {
            error:
              "Team A олдсонгүй",
          },
          {
            status: 400,
            headers: corsHeaders,
          },
        );
      }

      teamAId =
        new mongoose.Types.ObjectId(
          o.teamAId,
        );

      teamA = {
        name: String(
          dbTeamA.name ?? "",
        ),

        logo: String(
          dbTeamA.flagUrl ?? "",
        ),
      };
    } else {
      teamA = toTeamMini(o.teamA);

      if (!teamA.name) {
        return NextResponse.json(
          {
            error:
              "Team A нэр оруулна уу",
          },
          {
            status: 400,
            headers: corsHeaders,
          },
        );
      }
    }

    /* ================= TEAM B ================= */

    if (isValidId(o.teamBId)) {
      const dbTeamB =
        await Team.findById(
          o.teamBId,
        ).lean();

      if (!dbTeamB) {
        return NextResponse.json(
          {
            error:
              "Team B олдсонгүй",
          },
          {
            status: 400,
            headers: corsHeaders,
          },
        );
      }

      teamBId =
        new mongoose.Types.ObjectId(
          o.teamBId,
        );

      teamB = {
        name: String(
          dbTeamB.name ?? "",
        ),

        logo: String(
          dbTeamB.flagUrl ?? "",
        ),
      };
    } else {
      teamB = toTeamMini(o.teamB);

      if (!teamB.name) {
        return NextResponse.json(
          {
            error:
              "Team B нэр оруулна уу",
          },
          {
            status: 400,
            headers: corsHeaders,
          },
        );
      }
    }

    /* ================= SAME TEAM CHECK ================= */

    if (
      teamAId &&
      teamBId &&
      teamAId.toString() ===
        teamBId.toString()
    ) {
      return NextResponse.json(
        {
          error:
            "2 өөр баг сонгоно уу",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const finished =
      toBool(o.finished, false);

    /* ================= CREATE ================= */

    const created = await Game.create({
      week: toStr(o.week),

      description: toStr(
        o.description,
      ),

      gender: isGender(o.gender)
        ? o.gender
        : "men",

      date,
      time,

      teamAId,
      teamBId,

      teamA,
      teamB,

      liveUrl: toStr(o.liveUrl),

      finished,

      score: finished
        ? toScore(o.score)
        : {
            a: 0,
            b: 0,
          },

      errors: finished
        ? toScore(o.errors)
        : {
            a: 0,
            b: 0,
          },

      sets: finished
        ? toStringArray(o.sets)
        : [],
    });

    return NextResponse.json(
      {
        ok: true,
        _id: created._id.toString(),
      },
      {
        status: 201,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "SCHEDULE POST ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          "Тоглолт нэмэхэд алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   PUT
========================================================= */

export async function PUT(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body: unknown = await req.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        {
          error: "Invalid body",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const o = body as Record<string, unknown>;

    const id = o._id;

    if (!isValidId(id)) {
      return NextResponse.json(
        {
          error: "_id required",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const update: Record<
      string,
      unknown
    > = {};

    /* ================= BASIC ================= */

    if (typeof o.week === "string") {
      update.week = o.week.trim();
    }

    if (
      typeof o.description === "string"
    ) {
      update.description =
        o.description.trim();
    }

    if (isGender(o.gender)) {
      update.gender = o.gender;
    }

    if (typeof o.date === "string") {
      update.date = o.date.trim();
    }

    if (typeof o.time === "string") {
      update.time = o.time.trim();
    }

    if (typeof o.liveUrl === "string") {
      update.liveUrl =
        o.liveUrl.trim();
    }

    if (
      typeof o.finished === "boolean"
    ) {
      update.finished =
        o.finished;
    }

    /* ================= TEAM A ================= */

    if (isValidId(o.teamAId)) {
      const dbTeamA =
        await Team.findById(
          o.teamAId,
        ).lean();

      if (!dbTeamA) {
        return NextResponse.json(
          {
            error:
              "Team A олдсонгүй",
          },
          {
            status: 400,
            headers: corsHeaders,
          },
        );
      }

      update.teamAId =
        new mongoose.Types.ObjectId(
          o.teamAId,
        );

      update.teamA = {
        name: String(
          dbTeamA.name ?? "",
        ),

        logo: String(
          dbTeamA.flagUrl ?? "",
        ),
      };
    } else {
      const customA =
        toTeamMini(o.teamA);

      if (!customA.name) {
        return NextResponse.json(
          {
            error:
              "Team A нэр оруулна уу",
          },
          {
            status: 400,
            headers: corsHeaders,
          },
        );
      }

      update.teamAId = null;
      update.teamA = customA;
    }

    /* ================= TEAM B ================= */

    if (isValidId(o.teamBId)) {
      const dbTeamB =
        await Team.findById(
          o.teamBId,
        ).lean();

      if (!dbTeamB) {
        return NextResponse.json(
          {
            error:
              "Team B олдсонгүй",
          },
          {
            status: 400,
            headers: corsHeaders,
          },
        );
      }

      update.teamBId =
        new mongoose.Types.ObjectId(
          o.teamBId,
        );

      update.teamB = {
        name: String(
          dbTeamB.name ?? "",
        ),

        logo: String(
          dbTeamB.flagUrl ?? "",
        ),
      };
    } else {
      const customB =
        toTeamMini(o.teamB);

      if (!customB.name) {
        return NextResponse.json(
          {
            error:
              "Team B нэр оруулна уу",
          },
          {
            status: 400,
            headers: corsHeaders,
          },
        );
      }

      update.teamBId = null;
      update.teamB = customB;
    }

    /* ================= SAME TEAM CHECK ================= */

    if (
      isValidId(o.teamAId) &&
      isValidId(o.teamBId) &&
      o.teamAId === o.teamBId
    ) {
      return NextResponse.json(
        {
          error:
            "2 өөр баг сонгоно уу",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    /* ================= SCORE ================= */

    if (o.finished === true) {
      update.score =
        toScore(o.score);

      update.errors =
        toScore(o.errors);

      update.sets =
        toStringArray(o.sets);
    }

    if (o.finished === false) {
      update.score = {
        a: 0,
        b: 0,
      };

      update.errors = {
        a: 0,
        b: 0,
      };

      update.sets = [];
    }

    /* ================= UPDATE ================= */

    const updated =
      await Game.findByIdAndUpdate(
        id,
        update,
        {
          new: true,
        },
      );

    if (!updated) {
      return NextResponse.json(
        {
          error: "Not found",
        },
        {
          status: 404,
          headers: corsHeaders,
        },
      );
    }

    return NextResponse.json(
      {
        ok: true,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "SCHEDULE PUT ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          "Update хийхэд алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   DELETE
========================================================= */

export async function DELETE(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const { searchParams } =
      new URL(req.url);

    const id =
      searchParams.get("id");

    if (!isValidId(id)) {
      return NextResponse.json(
        {
          error: "id required",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const deleted =
      await Game.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json(
        {
          error:
            "Game not found",
        },
        {
          status: 404,
          headers: corsHeaders,
        },
      );
    }

    return NextResponse.json(
      {
        ok: true,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "SCHEDULE DELETE ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          "Delete failed",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}