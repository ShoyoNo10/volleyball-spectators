// import { NextResponse } from "next/server";

// import { connectDB } from "@/src/lib/mongodb";
// import Standing from "@/src/models/Standing";
// import { getCorsHeaders } from "@/src/lib/cors";

// type StandingDoc = {
//   _id: string;

//   gender: "men" | "women";

//   teamName: string;
//   teamCode: string;

//   logo: string;

//   played: number;
//   won: number;
//   lost: number;

//   points: number;

//   setText: string;
// };

// /* =========================================================
//    OPTIONS — CORS PREFLIGHT
// ========================================================= */

// export async function OPTIONS(req: Request) {
//   const origin = req.headers.get("origin");

//   return new NextResponse(null, {
//     status: 204,
//     headers: getCorsHeaders(origin),
//   });
// }

// /* =========================================================
//    GET
// ========================================================= */

// export async function GET(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders = getCorsHeaders(origin);

//   try {
//     await connectDB();

//     // 1️⃣ Mongo хадгалсан дарааллаар авна
//     const data: StandingDoc[] = await Standing.find()
//       .sort({
//         _id: 1,
//       })
//       .lean();

//     // 2️⃣ Бүгд 0 эсэх
//     const allZero = data.length > 0 && data.every((t) => (t.points ?? 0) === 0);

//     if (allZero) {
//       return NextResponse.json(data, {
//         status: 200,
//         headers: corsHeaders,
//       });
//     }

//     // 3️⃣ Оноо орсон үед ranking sort
//     const ranked = [...data].sort((a, b) => {
//       if (b.points !== a.points) {
//         return b.points - a.points;
//       }

//       if (b.won !== a.won) {
//         return b.won - a.won;
//       }

//       return a.played - b.played;
//     });

//     return NextResponse.json(ranked, {
//       status: 200,
//       headers: corsHeaders,
//     });
//   } catch (err) {
//     console.error("GET STANDINGS ERROR:", err);

//     return NextResponse.json(
//       {
//         error: "Хүснэгтийн мэдээлэл авахад алдаа гарлаа",
//       },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }

// /* =========================================================
//    POST
// ========================================================= */

// export async function POST(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders = getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const body = await req.json();

//     const created = await Standing.create(body);

//     return NextResponse.json(created, {
//       status: 200,
//       headers: corsHeaders,
//     });
//   } catch (err) {
//     console.error("POST STANDINGS ERROR:", err);

//     return NextResponse.json(
//       {
//         error: "Хүснэгт нэмэхэд алдаа гарлаа",
//       },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }

// /* =========================================================
//    PATCH
// ========================================================= */

// export async function PATCH(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders = getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const { id, update } = await req.json();

//     if (!id) {
//       return NextResponse.json(
//         {
//           error: "id байхгүй байна",
//         },
//         {
//           status: 400,
//           headers: corsHeaders,
//         },
//       );
//     }

//     await Standing.findByIdAndUpdate(id, update);

//     return NextResponse.json(
//       {
//         success: true,
//       },
//       {
//         status: 200,
//         headers: corsHeaders,
//       },
//     );
//   } catch (err) {
//     console.error("PATCH STANDINGS ERROR:", err);

//     return NextResponse.json(
//       {
//         error: "Хүснэгт шинэчлэхэд алдаа гарлаа",
//       },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }

// /* =========================================================
//    DELETE
// ========================================================= */

// export async function DELETE(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders = getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const { id } = await req.json();

//     if (!id) {
//       return NextResponse.json(
//         {
//           error: "id байхгүй байна",
//         },
//         {
//           status: 400,
//           headers: corsHeaders,
//         },
//       );
//     }

//     await Standing.findByIdAndDelete(id);

//     return NextResponse.json(
//       {
//         success: true,
//       },
//       {
//         status: 200,
//         headers: corsHeaders,
//       },
//     );
//   } catch (err) {
//     console.error("DELETE STANDINGS ERROR:", err);

//     return NextResponse.json(
//       {
//         error: "Хүснэгт устгахад алдаа гарлаа",
//       },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }





import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import Standing from "@/src/models/Standing";
import { getCorsHeaders } from "@/src/lib/cors";

type StandingDoc = {
  _id: string;
  leagueId?: string;
  group?: string;
  gender: "men" | "women";
  teamName: string;
  teamCode: string;
  logo: string;
  played: number;
  won: number;
  lost: number;
  points: number;
  setText: string;
};

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

export async function GET(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const data: StandingDoc[] = await Standing.find()
      .sort({ _id: 1 })
      .lean();

    const allZero =
      data.length > 0 &&
      data.every((t) => (t.points ?? 0) === 0);

    if (allZero) {
      return NextResponse.json(data, {
        status: 200,
        headers: corsHeaders,
      });
    }

    const ranked = [...data].sort((a, b) => {
      if (b.points !== a.points) {
        return b.points - a.points;
      }

      if (b.won !== a.won) {
        return b.won - a.won;
      }

      return a.played - b.played;
    });

    return NextResponse.json(ranked, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (err) {
    console.error("GET STANDINGS ERROR:", err);

    return NextResponse.json(
      { error: "Хүснэгтийн мэдээлэл авахад алдаа гарлаа" },
      { status: 500, headers: corsHeaders },
    );
  }
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    const created = await Standing.create({
      ...body,
      group: String(body.group || "").trim().toUpperCase(),
    });

    return NextResponse.json(created, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (err) {
    console.error("POST STANDINGS ERROR:", err);

    return NextResponse.json(
      { error: "Хүснэгт нэмэхэд алдаа гарлаа" },
      { status: 500, headers: corsHeaders },
    );
  }
}

export async function PATCH(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const { id, update } = await req.json();

    if (!id || !update) {
      return NextResponse.json(
        { error: "id эсвэл update байхгүй байна" },
        { status: 400, headers: corsHeaders },
      );
    }

    if (update.group !== undefined) {
      update.group = String(update.group || "")
        .trim()
        .toUpperCase();
    }

    await Standing.findByIdAndUpdate(id, update, {
      runValidators: true,
    });

    return NextResponse.json(
      { success: true },
      { status: 200, headers: corsHeaders },
    );
  } catch (err) {
    console.error("PATCH STANDINGS ERROR:", err);

    return NextResponse.json(
      { error: "Хүснэгт шинэчлэхэд алдаа гарлаа" },
      { status: 500, headers: corsHeaders },
    );
  }
}

export async function DELETE(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const { id } = await req.json();

    if (!id) {
      return NextResponse.json(
        { error: "id байхгүй байна" },
        { status: 400, headers: corsHeaders },
      );
    }

    await Standing.findByIdAndDelete(id);

    return NextResponse.json(
      { success: true },
      { status: 200, headers: corsHeaders },
    );
  } catch (err) {
    console.error("DELETE STANDINGS ERROR:", err);

    return NextResponse.json(
      { error: "Хүснэгт устгахад алдаа гарлаа" },
      { status: 500, headers: corsHeaders },
    );
  }
}